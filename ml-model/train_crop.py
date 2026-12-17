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


def discover_crop_samples(
    split_dir: Path, crop: str, class_to_idx: dict[str, int] | None = None
) -> tuple[list[tuple[Path, int]], list[str]]:
    if not split_dir.is_dir():
        raise FileNotFoundError(f"Split directory not found: {split_dir}")

    crop_dirs = sorted(
        d for d in split_dir.iterdir()
        if d.is_dir() and crop.lower().replace("-", " ") in d.name.lower().replace("-", " ")
    )
    if not crop_dirs:
        raise ValueError(f"No {crop.title()} class folders found in {split_dir}")

    if class_to_idx is None:
        class_names = [d.name for d in crop_dirs]
        class_to_idx = {name: idx for idx, name in enumerate(class_names)}
    else:
        class_names = sorted(class_to_idx, key=class_to_idx.get)
        found_names = {d.name for d in crop_dirs}
        missing = set(class_names) - found_names
        if missing:
            raise ValueError(f"Missing {crop.title()} classes in {split_dir}: {sorted(missing)}")

    samples = []
    for class_dir in crop_dirs:
        if class_dir.name not in class_to_idx:
            continue
        idx = class_to_idx[class_dir.name]
        for file_path in sorted(class_dir.iterdir()):
            if file_path.is_file() and file_path.suffix.lower() in IMAGE_EXTENSIONS:
                samples.append((file_path, idx))
    if not samples:
        raise ValueError(f"No {crop.title()} images found in {split_dir}")
    return samples, class_names


class CropLeafDataset(Dataset):
    def __init__(self, samples, transform=None):
        self.samples = samples
        self.transform = transform

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, index):
        path, label = self.samples[index]
        with Image.open(path) as img:
            rgb = img.convert("RGB")
        if self.transform is not None:
            rgb = self.transform(rgb)
        return rgb, label


def build_mobilenetv3_large(num_classes: int, pretrained: bool = True) -> nn.Module:
    weights = models.MobileNet_V3_Large_Weights.DEFAULT if pretrained else None
    model = models.mobilenet_v3_large(weights=weights)
    model.classifier[3] = nn.Linear(model.classifier[3].in_features, num_classes)
    return model


def build_transforms(img_size: int = 224):
    train_tf = transforms.Compose([
        transforms.RandomResizedCrop(img_size, scale=(0.8, 1.0)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomVerticalFlip(p=0.2),
        transforms.RandomRotation(15),
        transforms.ColorJitter(brightness=0.15, contrast=0.15, saturation=0.15),
        transforms.ToTensor(),
        transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
    ])
    val_tf = transforms.Compose([
        transforms.Resize(int(img_size * 1.14)),
        transforms.CenterCrop(img_size),
        transforms.ToTensor(),
        transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
    ])
    return train_tf, val_tf


def compute_class_weights(samples, num_classes: int) -> torch.Tensor:
    counts = [0] * num_classes
    for _, label in samples:
        counts[label] += 1
    total = sum(counts)
    return torch.tensor([total / (num_classes * max(1, c)) for c in counts], dtype=torch.float32)


def run_epoch(model, loader, criterion, device, optimizer=None, scaler=None):
    is_train = optimizer is not None
    model.train(is_train)
    use_amp = device.type == "cuda"
    total_loss = total_correct = total_samples = 0
    with torch.set_grad_enabled(is_train):
        for images, labels in loader:
            images, labels = images.to(device), labels.to(device)
            if is_train:
                optimizer.zero_grad(set_to_none=True)
            with torch.amp.autocast("cuda", enabled=use_amp):
                logits = model(images)
                loss = criterion(logits, labels)
            if is_train:
                if scaler is not None:
                    scaler.scale(loss).backward()
                    scaler.step(optimizer)
                    scaler.update()
                else:
                    loss.backward()
                    optimizer.step()
            total_loss += loss.item() * labels.size(0)
            total_correct += (logits.argmax(1) == labels).sum().item()
            total_samples += labels.size(0)
    return total_loss / max(1, total_samples), total_correct / max(1, total_samples)


@torch.no_grad()
def evaluate(model, loader, device, class_names):
    model.eval()
    confusion = [[0] * len(class_names) for _ in class_names]
    for images, labels in loader:
        images = images.to(device)
        preds = model(images).argmax(1).cpu().tolist()
        for true_idx, pred_idx in zip(labels.tolist(), preds):
            confusion[true_idx][pred_idx] += 1
    per_class = {}
    total_correct = 0
    for idx, name in enumerate(class_names):
        tp = confusion[idx][idx]
        fn = sum(confusion[idx]) - tp
        fp = sum(row[idx] for row in confusion) - tp
        support = tp + fn
        precision = tp / max(1, tp + fp)
        recall = tp / max(1, support)
        f1 = 2 * precision * recall / max(1e-8, precision + recall)
        per_class[name] = {"support": support, "accuracy": round(recall, 4),
                           "precision": round(precision, 4), "recall": round(recall, 4),
                           "f1": round(f1, 4)}
        total_correct += tp
    return {
        "overall_accuracy": round(total_correct / max(1, sum(map(sum, confusion)),), 4),
        "per_class": per_class,
        "confusion_matrix": confusion,
    }


def parse_args():
    parser = argparse.ArgumentParser(description="Train a MobileNetV3-Large leaf disease classifier.")
    parser.add_argument("--crop", required=True)
    parser.add_argument("--data", type=Path, default=DEFAULT_DATASET)
    parser.add_argument("--imgsz", type=int, default=224)
    parser.add_argument("--batch", type=int, default=32)
    parser.add_argument("--freeze-epochs", type=int, default=3)
    parser.add_argument("--finetune-epochs", type=int, default=12)
    parser.add_argument("--patience", type=int, default=4)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--device", default="auto")
    parser.add_argument("--output-dir", type=Path, default=Path(__file__).resolve().parent / "artifacts")
    parser.add_argument("--reports-dir", type=Path, default=Path(__file__).resolve().parent / "reports")
    return parser.parse_args()


def main():
    args = parse_args()
    crop = args.crop.lower().strip()
    set_seed(args.seed)
    device = torch.device("cuda" if args.device == "auto" and torch.cuda.is_available()
                          else args.device if args.device != "auto" else "cpu")

    train_dir = args.data / "train"
    val_dir = next(
        (args.data / name for name in ("val", "valid", "validation") if (args.data / name).is_dir()),
        None,
    )
    if val_dir is None:
        raise ValueError(f"No validation split found under {args.data}")

    train_samples, class_names = discover_crop_samples(train_dir, crop)
    class_to_idx = {name: i for i, name in enumerate(class_names)}
    val_samples, _ = discover_crop_samples(val_dir, crop, class_to_idx)
    train_tf, val_tf = build_transforms(args.imgsz)
    train_loader = DataLoader(CropLeafDataset(train_samples, train_tf), args.batch, shuffle=True, num_workers=0)
    val_loader = DataLoader(CropLeafDataset(val_samples, val_tf), args.batch, shuffle=False, num_workers=0)

    model = build_mobilenetv3_large(len(class_names), pretrained=True).to(device)
    criterion = nn.CrossEntropyLoss(weight=compute_class_weights(train_samples, len(class_names)).to(device))
    scaler = torch.amp.GradScaler("cuda", enabled=device.type == "cuda")
    best_val_acc = -1.0
    best_weights = copy.deepcopy(model.state_dict())
    history = []

    for param in model.features.parameters():
        param.requires_grad = False
    optimizer = torch.optim.AdamW(model.classifier.parameters(), lr=1e-3, weight_decay=1e-4)
    for epoch in range(1, args.freeze_epochs + 1):
        start = time.time()
        train_loss, train_acc = run_epoch(model, train_loader, criterion, device, optimizer, scaler)
        val_loss, val_acc = run_epoch(model, val_loader, criterion, device)
        history.append({"stage": 1, "epoch": epoch, "train_loss": round(train_loss, 4),
                        "train_acc": round(train_acc, 4), "val_loss": round(val_loss, 4),
                        "val_acc": round(val_acc, 4), "seconds": round(time.time() - start, 1)})
        if val_acc > best_val_acc:
            best_val_acc = val_acc
            best_weights = copy.deepcopy(model.state_dict())
        print(f"[Stage 1 | {epoch}/{args.freeze_epochs}] val_acc={val_acc:.4f}")

    for param in model.features.parameters():
        param.requires_grad = True
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=args.finetune_epochs)
    no_improvement = 0
    for epoch in range(1, args.finetune_epochs + 1):
        start = time.time()
        train_loss, train_acc = run_epoch(model, train_loader, criterion, device, optimizer, scaler)
        val_loss, val_acc = run_epoch(model, val_loader, criterion, device)
        scheduler.step()
        history.append({"stage": 2, "epoch": epoch, "train_loss": round(train_loss, 4),
                        "train_acc": round(train_acc, 4), "val_loss": round(val_loss, 4),
                        "val_acc": round(val_acc, 4), "seconds": round(time.time() - start, 1)})
        if val_acc > best_val_acc:
            best_val_acc = val_acc
            best_weights = copy.deepcopy(model.state_dict())
            no_improvement = 0
        else:
            no_improvement += 1
        print(f"[Stage 2 | {epoch}/{args.finetune_epochs}] val_acc={val_acc:.4f}")
        if no_improvement >= args.patience:
            print("Early stopping triggered.")
            break

    model.load_state_dict(best_weights)
    detailed = evaluate(model, val_loader, device, class_names)
    args.output_dir.mkdir(parents=True, exist_ok=True)
    args.reports_dir.mkdir(parents=True, exist_ok=True)
    checkpoint = args.output_dir / f"{crop}_mobilenetv3_best.pth"
    torch.save({
        "architecture": "mobilenet_v3_large",
        "crop": crop,
        "class_names": class_names,
        "img_size": args.imgsz,
        "mean": IMAGENET_MEAN,
        "std": IMAGENET_STD,
        "best_val_accuracy": best_val_acc,
        "state_dict": best_weights,
    }, checkpoint)
    (args.output_dir / f"{crop}_classes.json").write_text(json.dumps(class_names, indent=2), encoding="utf-8")
    metrics = {
        "architecture": "mobilenet_v3_large",
        "crop": crop,
        "dataset": str(args.data.resolve()),
        "class_names": class_names,
        "train_images": len(train_samples),
        "val_images": len(val_samples),
        "best_val_accuracy": round(best_val_acc, 4),
        "evaluation": detailed,
        "history": history,
    }
    metrics_path = args.reports_dir / f"{crop}_training_metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(f"\nTraining complete! Validation accuracy: {detailed['overall_accuracy']:.4f}")
    print(f"Saved checkpoint: {checkpoint.resolve()}")
    print(f"Saved metrics: {metrics_path.resolve()}")


if __name__ == "__main__":
    main()
