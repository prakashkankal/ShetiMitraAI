import argparse
import json
from pathlib import Path


REPOSITORY_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_DATASET = (
    REPOSITORY_ROOT
    / "Data set"
    / "archive (1)"
    / "New Plant Diseases Dataset(Augmented)"
    / "New Plant Diseases Dataset(Augmented)"
)
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}


def validate_dataset(
    data_dir: Path,
) -> tuple[Path, Path, dict[str, int], dict[str, int]]:
    data_dir = data_dir.expanduser().resolve()
    if not data_dir.is_dir():
        raise ValueError(f"Dataset directory does not exist: {data_dir}")

    train_dir = data_dir / "train"
    validation_dir = next(
        (data_dir / name for name in ("val", "valid", "validation") if (data_dir / name).is_dir()),
        None,
    )
    if not train_dir.is_dir() or validation_dir is None:
        raise ValueError(
            f"Expected 'train' and one of 'val', 'valid', or 'validation' under {data_dir}"
        )

    def class_directories(split_dir: Path) -> dict[str, int]:
        classes = {}
        for class_dir in split_dir.iterdir():
            if not class_dir.is_dir():
                continue
            image_count = sum(
                1
                for path in class_dir.iterdir()
                if path.is_file() and path.suffix.lower() in IMAGE_EXTENSIONS
            )
            if image_count:
                classes[class_dir.name] = image_count
        return classes

    train_classes = class_directories(train_dir)
    validation_classes = class_directories(validation_dir)
    if not train_classes:
        raise ValueError(f"No class image folders found in {train_dir}")
    if train_classes.keys() != validation_classes.keys():
        missing_validation = sorted(train_classes.keys() - validation_classes.keys())
        missing_training = sorted(validation_classes.keys() - train_classes.keys())
        raise ValueError(
            "Training and validation classes must match. "
            f"Missing from validation: {missing_validation}; "
            f"missing from training: {missing_training}"
        )

    return train_dir, validation_dir, train_classes, validation_classes


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Fine-tune a pretrained YOLO26 image classifier on plant disease images."
    )
    parser.add_argument("--data", type=Path, default=DEFAULT_DATASET, help="Dataset root with train/valid folders.")
    parser.add_argument("--model", default="yolo26n-cls.pt", help="Pretrained Ultralytics classification model.")
    parser.add_argument("--epochs", type=int, default=20)
    parser.add_argument("--imgsz", type=int, default=224)
    parser.add_argument("--batch", type=int, default=8, help="Use a small batch for GPUs with 4 GB VRAM.")
    parser.add_argument("--workers", type=int, default=0, help="Data-loader workers; 0 is reliable on Windows.")
    parser.add_argument("--patience", type=int, default=5, help="Early-stopping epochs without validation improvement.")
    parser.add_argument("--device", default="auto", help="auto, cpu, or a CUDA device index such as 0.")
    parser.add_argument("--project", type=Path, default=Path(__file__).resolve().parent / "runs")
    parser.add_argument("--name", default="plant-disease-yolo26n-cls")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    _, validation_dir, train_counts, validation_counts = validate_dataset(args.data)
    class_names = sorted(train_counts)

    import torch
    from ultralytics import YOLO

    if args.device == "auto":
        device = 0 if torch.cuda.is_available() else "cpu"
    else:
        device = args.device

    print(f"Dataset: {args.data.resolve()}")
    print(f"Classes: {len(class_names)}")
    print(f"Training images: {sum(train_counts.values())}")
    print(f"Validation images: {sum(validation_counts.values())}")
    print(f"Device: {device}")
    if device == "cpu" and torch.cuda.is_available():
        print("CUDA is available; pass --device 0 to use the GPU.")

    model = YOLO(args.model)
    model.train(
        data=str(args.data.resolve()),
        epochs=args.epochs,
        imgsz=args.imgsz,
        batch=args.batch,
        workers=args.workers,
        patience=args.patience,
        device=device,
        project=str(args.project.resolve()),
        name=args.name,
        seed=42,
        amp=True,
    )

    trainer = model.trainer
    best_model_path = Path(trainer.best)
    if not best_model_path.is_file():
        raise FileNotFoundError(f"Training completed without a best checkpoint: {best_model_path}")

    best_model = YOLO(str(best_model_path))
    metrics = best_model.val(
        data=str(args.data.resolve()),
        split="val",
        imgsz=args.imgsz,
        batch=args.batch,
        workers=args.workers,
        device=device,
    )

    metadata = {
        "model": args.model,
        "checkpoint": str(best_model_path.resolve()),
        "dataset": str(args.data.resolve()),
        "validation_split": str(validation_dir.resolve()),
        "class_names": class_names,
        "training_images": sum(train_counts.values()),
        "validation_images": sum(validation_counts.values()),
        "image_size": args.imgsz,
        "validation_top1_accuracy": float(metrics.top1),
        "validation_top5_accuracy": float(metrics.top5),
    }
    metadata_path = Path(trainer.save_dir) / "training_metadata.json"
    metadata_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")

    print(f"Best checkpoint: {best_model_path.resolve()}")
    print(f"Validation top-1 accuracy: {metrics.top1:.4f}")
    print(f"Validation top-5 accuracy: {metrics.top5:.4f}")
    print(f"Training metadata: {metadata_path.resolve()}")


if __name__ == "__main__":
    main()
