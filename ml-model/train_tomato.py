import argparse
import copy
import json
import random
import time
from pathlib import Path

import torch
import torch.nn as nn
from PIL import Image
from torch.utils.data import DataLoader, Dataset
from torchvision import models, transforms

REPOSITORY_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_DATASET = (
    REPOSITORY_ROOT
    / "Data set"
    / "archive (1)"
    / "New Plant Diseases Dataset(Augmented)"
    / "New Plant Diseases Dataset(Augmented)"
)
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]


def set_seed(seed: int = 42) -> None:
    random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


def discover_tomato_samples(
    split_dir: Path, class_to_idx: dict[str, int] | None = None
) -> tuple[list[tuple[Path, int]], list[str]]:
    if not split_dir.is_dir():
        raise FileNotFoundError(f"Split directory not found: {split_dir}")

    tomato_dirs = sorted(
        d for d in split_dir.iterdir() if d.is_dir() and "tomato" in d.name.lower()
    )
    if not tomato_dirs:
        raise ValueError(f"No Tomato class folders found in {split_dir}")

    if class_to_idx is None:
        class_names = [d.name for d in tomato_dirs]
        class_to_idx = {name: idx for idx, name in enumerate(class_names)}
    else:
        class_names = sorted(class_to_idx, key=class_to_idx.get)
        found_names = {d.name for d in tomato_dirs}
        missing = set(class_names) - found_names
        if missing:
            raise ValueError(f"Missing Tomato classes in {split_dir}: {sorted(missing)}")

    samples: list[tuple[Path, int]] = []
    for class_dir in tomato_dirs:
        if class_dir.name not in class_to_idx:
            continue
        idx = class_to_idx[class_dir.name]
        for file_path in sorted(class_dir.iterdir()):
            if file_path.is_file() and file_path.suffix.lower() in IMAGE_EXTENSIONS:
                samples.append((file_path, idx))

    if not samples:
        raise ValueError(f"No Tomato images found in {split_dir}")

    return samples, class_names


class TomatoLeafDataset(Dataset):
    def __init__(self, samples: list[tuple[Path, int]], transform=None):
        self.samples = samples
        self.transform = transform

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, index: int):
        path, label = self.samples[index]
        with Image.open(path) as img:
            rgb = img.convert("RGB")
        if self.transform is not None:
            rgb = self.transform(rgb)
        return rgb, label


def build_transforms(img_size: int = 224):
    train_tf = transforms.Compose(
        [
            transforms.RandomResizedCrop(img_size, scale=(0.8, 1.0)),
            transforms.RandomHorizontalFlip(),
            transforms.RandomVerticalFlip(p=0.2),
            transforms.RandomRotation(15),
            transforms.ColorJitter(brightness=0.15, contrast=0.15, saturation=0.15),
            transforms.ToTensor(),
            transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
        ]
    )
    val_tf = transforms.Compose(
        [
            transforms.Resize(int(img_size * 1.14)),
            transforms.CenterCrop(img_size),
            transforms.ToTensor(),
            transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
        ]
    )
    return train_tf, val_tf


def build_mobilenetv3_large(num_classes: int, pretrained: bool = True) -> nn.Module:
    weights = models.MobileNet_V3_Large_Weights.DEFAULT if pretrained else None
    model = models.mobilenet_v3_large(weights=weights)
    in_features = model.classifier[3].in_features
    model.classifier[3] = nn.Linear(in_features, num_classes)
    return model


def compute_class_weights(samples: list[tuple[Path, int]], num_classes: int) -> torch.Tensor:
    counts = [0] * num_classes
    for _, label in samples:
        counts[label] += 1
    total = sum(counts)
    weights = [total / (num_classes * max(1, c)) for c in counts]
    return torch.tensor(weights, dtype=torch.float32)


def run_epoch(
    model: nn.Module,
    loader: DataLoader,
    criterion: nn.Module,
    device: torch.device,
    optimizer: torch.optim.Optimizer | None = None,
    scaler: torch.amp.GradScaler | None = None,
) -> tuple[float, float]:
    is_train = optimizer is not None
    model.train(is_train)
    use_amp = device.type == "cuda"

    total_loss = 0.0
    total_correct = 0
    total_samples = 0

    with torch.set_grad_enabled(is_train):
        for images, labels in loader:
            images = images.to(device, non_blocking=True)
            labels = labels.to(device, non_blocking=True)

            if is_train:
                optimizer.zero_grad(set_to_none=True)

            with torch.amp.autocast("cuda", enabled=use_amp):
                logits = model(images)
                loss = criterion(logits, labels)

            if is_train:
                if scaler is not None and use_amp:
                    scaler.scale(loss).backward()
                    scaler.step(optimizer)
                    scaler.update()
                else:
                    loss.backward()
                    optimizer.step()

            preds = logits.argmax(dim=1)
            batch_size = labels.size(0)
            total_loss += loss.item() * batch_size
            total_correct += (preds == labels).sum().item()
            total_samples += batch_size

    return total_loss / max(1, total_samples), total_correct / max(1, total_samples)


@torch.no_grad()
def evaluate_detailed(
    model: nn.Module,
    loader: DataLoader,
    device: torch.device,
    class_names: list[str],
) -> dict:
    model.eval()
    num_classes = len(class_names)
    confusion = [[0 for _ in range(num_classes)] for _ in range(num_classes)]
    use_amp = device.type == "cuda"

    for images, labels in loader:
        images = images.to(device, non_blocking=True)
        with torch.amp.autocast("cuda", enabled=use_amp):
            logits = model(images)
        preds = logits.argmax(dim=1).cpu().tolist()
        for t, p in zip(labels.tolist(), preds):
            confusion[t][p] += 1

    per_class = {}
    total_correct = 0
    total_samples = 0
    for idx, name in enumerate(class_names):
        tp = confusion[idx][idx]
        fn = sum(confusion[idx]) - tp
        fp = sum(confusion[r][idx] for r in range(num_classes)) - tp
        support = tp + fn
        precision = tp / max(1, tp + fp)
        recall = tp / max(1, tp + fn)
        f1 = (2 * precision * recall) / max(1e-8, precision + recall)
        per_class[name] = {
            "support": support,
            "accuracy": round(recall, 4),
            "precision": round(precision, 4),
            "recall": round(recall, 4),
            "f1": round(f1, 4),
        }
        total_correct += tp
        total_samples += support

    return {
        "overall_accuracy": round(total_correct / max(1, total_samples), 4),
        "total_validation_images": total_samples,
        "per_class": per_class,
        "confusion_matrix": confusion,
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Train PyTorch MobileNetV3-Large on Tomato leaf disease classes."
    )
    parser.add_argument("--data", type=Path, default=DEFAULT_DATASET)
    parser.add_argument("--imgsz", type=int, default=224)
    parser.add_argument("--batch", type=int, default=32)
    parser.add_argument("--freeze-epochs", type=int, default=3)
    parser.add_argument("--finetune-epochs", type=int, default=12)
    parser.add_argument("--patience", type=int, default=4)
    parser.add_argument("--workers", type=int, default=0)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--device", default="auto")
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path(__file__).resolve().parent / "artifacts",
    )
    parser.add_argument(
        "--reports-dir",
        type=Path,
        default=Path(__file__).resolve().parent / "reports",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    set_seed(args.seed)

    if args.device == "auto":
        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    else:
        device = torch.device(args.device)

    train_samples, class_names = discover_tomato_samples(args.data / "train")
    class_to_idx = {name: i for i, name in enumerate(class_names)}
    val_samples, _ = discover_tomato_samples(args.data / "valid", class_to_idx=class_to_idx)

    train_tf, val_tf = build_transforms(args.imgsz)
    train_ds = TomatoLeafDataset(train_samples, transform=train_tf)
    val_ds = TomatoLeafDataset(val_samples, transform=val_tf)

    train_loader = DataLoader(
        train_ds,
        batch_size=args.batch,
        shuffle=True,
        num_workers=args.workers,
        pin_memory=(device.type == "cuda"),
    )
    val_loader = DataLoader(
        val_ds,
        batch_size=args.batch,
        shuffle=False,
        num_workers=args.workers,
        pin_memory=(device.type == "cuda"),
    )

    print(f"Device: {device}")
    if device.type == "cuda":
        print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"Tomato classes ({len(class_names)}): {class_names}")
    print(f"Train images: {len(train_ds)} | Valid images: {len(val_ds)}")

    model = build_mobilenetv3_large(num_classes=len(class_names), pretrained=True).to(device)
    class_weights = compute_class_weights(train_samples, len(class_names)).to(device)
    criterion = nn.CrossEntropyLoss(weight=class_weights)
    scaler = torch.amp.GradScaler("cuda", enabled=(device.type == "cuda"))

    history: list[dict] = []
    best_val_acc = -1.0
    best_weights = copy.deepcopy(model.state_dict())

    # Stage 1: Train classifier head with frozen feature extractor
    for param in model.features.parameters():
        param.requires_grad = False

    head_optimizer = torch.optim.AdamW(model.classifier.parameters(), lr=1e-3, weight_decay=1e-4)
    print("\n--- Stage 1: Training classifier head ---")
    for epoch in range(1, args.freeze_epochs + 1):
        t0 = time.time()
        tr_loss, tr_acc = run_epoch(model, train_loader, criterion, device, head_optimizer, scaler)
        va_loss, va_acc = run_epoch(model, val_loader, criterion, device)
        dt = time.time() - t0
        history.append(
            {
                "stage": 1,
                "epoch": epoch,
                "train_loss": round(tr_loss, 4),
                "train_acc": round(tr_acc, 4),
                "val_loss": round(va_loss, 4),
                "val_acc": round(va_acc, 4),
                "seconds": round(dt, 1),
            }
        )
        print(
            f"[Stage 1 | Epoch {epoch}/{args.freeze_epochs}] "
            f"train_loss={tr_loss:.4f} train_acc={tr_acc:.4f} "
            f"val_loss={va_loss:.4f} val_acc={va_acc:.4f} ({dt:.1f}s)",
            flush=True,
        )
        if va_acc > best_val_acc:
            best_val_acc = va_acc
            best_weights = copy.deepcopy(model.state_dict())
            args.output_dir.mkdir(parents=True, exist_ok=True)
            torch.save(
                {
                    "architecture": "mobilenet_v3_large",
                    "class_names": class_names,
                    "img_size": args.imgsz,
                    "mean": IMAGENET_MEAN,
                    "std": IMAGENET_STD,
                    "best_val_accuracy": best_val_acc,
                    "state_dict": best_weights,
                },
                args.output_dir / "tomato_mobilenetv3_best.pth",
            )

    # Stage 2: Fine-tune full network
    for param in model.features.parameters():
        param.requires_grad = True

    ft_optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
        ft_optimizer, T_max=max(1, args.finetune_epochs)
    )
    epochs_without_improvement = 0

    print("\n--- Stage 2: Fine-tuning full MobileNetV3-Large ---")
    for epoch in range(1, args.finetune_epochs + 1):
        t0 = time.time()
        tr_loss, tr_acc = run_epoch(model, train_loader, criterion, device, ft_optimizer, scaler)
        va_loss, va_acc = run_epoch(model, val_loader, criterion, device)
        scheduler.step()
        dt = time.time() - t0
        history.append(
            {
                "stage": 2,
                "epoch": epoch,
                "train_loss": round(tr_loss, 4),
                "train_acc": round(tr_acc, 4),
                "val_loss": round(va_loss, 4),
                "val_acc": round(va_acc, 4),
                "seconds": round(dt, 1),
            }
        )
        print(
            f"[Stage 2 | Epoch {epoch}/{args.finetune_epochs}] "
            f"train_loss={tr_loss:.4f} train_acc={tr_acc:.4f} "
            f"val_loss={va_loss:.4f} val_acc={va_acc:.4f} ({dt:.1f}s)",
            flush=True,
        )
        if va_acc > best_val_acc:
            best_val_acc = va_acc
            best_weights = copy.deepcopy(model.state_dict())
            epochs_without_improvement = 0
            args.output_dir.mkdir(parents=True, exist_ok=True)
            torch.save(
                {
                    "architecture": "mobilenet_v3_large",
                    "class_names": class_names,
                    "img_size": args.imgsz,
                    "mean": IMAGENET_MEAN,
                    "std": IMAGENET_STD,
                    "best_val_accuracy": best_val_acc,
                    "state_dict": best_weights,
                },
                args.output_dir / "tomato_mobilenetv3_best.pth",
            )
        else:
            epochs_without_improvement += 1
            if epochs_without_improvement >= args.patience:
                print(f"Early stopping triggered after {epoch} fine-tuning epochs.")
                break

    model.load_state_dict(best_weights)
    detailed = evaluate_detailed(model, val_loader, device, class_names)

    args.output_dir.mkdir(parents=True, exist_ok=True)
    args.reports_dir.mkdir(parents=True, exist_ok=True)

    checkpoint_path = args.output_dir / "tomato_mobilenetv3_best.pth"
    torch.save(
        {
            "architecture": "mobilenet_v3_large",
            "class_names": class_names,
            "img_size": args.imgsz,
            "mean": IMAGENET_MEAN,
            "std": IMAGENET_STD,
            "best_val_accuracy": best_val_acc,
            "state_dict": best_weights,
        },
        checkpoint_path,
    )

    classes_path = args.output_dir / "tomato_classes.json"
    classes_path.write_text(json.dumps(class_names, indent=2), encoding="utf-8")

    metrics_payload = {
        "architecture": "mobilenet_v3_large",
        "dataset": str(args.data.resolve()),
        "class_names": class_names,
        "train_images": len(train_ds),
        "val_images": len(val_ds),
        "best_val_accuracy": round(best_val_acc, 4),
        "evaluation": detailed,
        "history": history,
    }
    metrics_path = args.reports_dir / "training_metrics.json"
    metrics_path.write_text(json.dumps(metrics_payload, indent=2), encoding="utf-8")

    print("\nTraining complete!")
    print(f"Best validation accuracy: {detailed['overall_accuracy']:.4f}")
    print(f"Saved checkpoint: {checkpoint_path.resolve()}")
    print(f"Saved metrics:    {metrics_path.resolve()}")


if __name__ == "__main__":
    main()
