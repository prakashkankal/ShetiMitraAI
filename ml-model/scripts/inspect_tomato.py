import hashlib
from collections import Counter, defaultdict
from pathlib import Path
from PIL import Image, UnidentifiedImageError

REPOSITORY_ROOT = Path(__file__).resolve().parents[2]
DATASET_ROOT = (
    REPOSITORY_ROOT
    / "Data set"
    / "archive (1)"
    / "New Plant Diseases Dataset(Augmented)"
    / "New Plant Diseases Dataset(Augmented)"
)
REPORT_PATH = Path(__file__).resolve().parents[1] / "reports" / "tomato_dataset_report.txt"
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}


def md5_file(path: Path) -> str:
    h = hashlib.md5()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def inspect() -> str:
    lines: list[str] = []
    lines.append(f"Dataset root: {DATASET_ROOT}")

    if not DATASET_ROOT.is_dir():
        raise FileNotFoundError(f"Dataset root not found: {DATASET_ROOT}")

    split_counts: dict[str, dict[str, int]] = {}
    formats: Counter[str] = Counter()
    dimensions: Counter[tuple[int, int]] = Counter()
    corrupt_files: list[str] = []
    hash_to_paths: dict[str, list[tuple[str, str]]] = defaultdict(list)

    for split in ("train", "valid"):
        split_dir = DATASET_ROOT / split
        if not split_dir.is_dir():
            lines.append(f"WARNING: Missing split directory: {split_dir}")
            continue

        class_counts: dict[str, int] = {}
        tomato_dirs = sorted(
            d for d in split_dir.iterdir() if d.is_dir() and "tomato" in d.name.lower()
        )
        for class_dir in tomato_dirs:
            files = sorted(
                p for p in class_dir.iterdir() if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS
            )
            class_counts[class_dir.name] = len(files)

            for img_path in files:
                try:
                    with Image.open(img_path) as im:
                        im.verify()
                    with Image.open(img_path) as im:
                        formats[im.format or img_path.suffix.lower()] += 1
                        dimensions[im.size] += 1
                except (UnidentifiedImageError, OSError, ValueError) as exc:
                    corrupt_files.append(f"{img_path} ({exc})")
                    continue

                digest = md5_file(img_path)
                hash_to_paths[digest].append((split, str(img_path.relative_to(DATASET_ROOT))))

        split_counts[split] = class_counts

    for split, counts in split_counts.items():
        total = sum(counts.values())
        lines.append("")
        lines.append(f"=== {split.upper()} ({len(counts)} Tomato classes, {total} images) ===")
        for name, count in counts.items():
            lines.append(f"  {name}: {count}")
        if counts:
            max_cls = max(counts.items(), key=lambda x: x[1])
            min_cls = min(counts.items(), key=lambda x: x[1])
            ratio = max_cls[1] / max(1, min_cls[1])
            lines.append(f"  Largest:  {max_cls[0]} ({max_cls[1]})")
            lines.append(f"  Smallest: {min_cls[0]} ({min_cls[1]})")
            lines.append(f"  Imbalance ratio: {ratio:.2f}x")

    lines.append("")
    lines.append("=== IMAGE FORMATS ===")
    for fmt, cnt in formats.most_common():
        lines.append(f"  {fmt}: {cnt}")

    lines.append("")
    lines.append("=== TOP 5 IMAGE DIMENSIONS (W x H) ===")
    for dim, cnt in dimensions.most_common(5):
        lines.append(f"  {dim[0]}x{dim[1]}: {cnt}")

    lines.append("")
    lines.append(f"=== CORRUPT / UNREADABLE IMAGES ({len(corrupt_files)}) ===")
    for c in corrupt_files[:50]:
        lines.append(f"  {c}")

    dup_groups = [paths for paths in hash_to_paths.values() if len(paths) > 1]
    cross_split_dups = [
        paths for paths in dup_groups if len({split for split, _ in paths}) > 1
    ]
    lines.append("")
    lines.append(f"=== EXACT MD5 DUPLICATE GROUPS: {len(dup_groups)} ===")
    lines.append(f"=== CROSS-SPLIT (train <-> valid) DUPLICATE GROUPS: {len(cross_split_dups)} ===")
    for group in cross_split_dups[:15]:
        lines.append("  Cross-split duplicate:")
        for split, rel in group:
            lines.append(f"    [{split}] {rel}")

    report_text = "\n".join(lines) + "\n"
    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text(report_text, encoding="utf-8")
    return report_text


if __name__ == "__main__":
    print(inspect())
