import argparse
import json
from pathlib import Path

import torch
from PIL import Image
from torchvision import transforms

from train_tomato import IMAGENET_MEAN, IMAGENET_STD, build_mobilenetv3_large

DEFAULT_CHECKPOINT = Path(__file__).resolve().parent / "artifacts" / "tomato_mobilenetv3_best.pth"
UNCERTAIN_THRESHOLD_PCT = 65.0


def load_tomato_model(checkpoint_path: Path = DEFAULT_CHECKPOINT, device: str | None = None):
    if not checkpoint_path.is_file():
        raise FileNotFoundError(f"Checkpoint not found: {checkpoint_path}")

    resolved_device = torch.device(
        device if device else ("cuda" if torch.cuda.is_available() else "cpu")
    )
    ckpt = torch.load(checkpoint_path, map_location=resolved_device, weights_only=True)
    class_names = ckpt["class_names"]
    img_size = int(ckpt.get("img_size", 224))
    mean = ckpt.get("mean", IMAGENET_MEAN)
    std = ckpt.get("std", IMAGENET_STD)

    model = build_mobilenetv3_large(num_classes=len(class_names), pretrained=False)
    model.load_state_dict(ckpt["state_dict"])
    model.to(resolved_device)
    model.eval()

    transform = transforms.Compose(
        [
            transforms.Resize(int(img_size * 1.14)),
            transforms.CenterCrop(img_size),
            transforms.ToTensor(),
            transforms.Normalize(mean=mean, std=std),
        ]
    )
    return model, class_names, transform, resolved_device


@torch.no_grad()
def predict_tomato_image(
    image_path: Path,
    checkpoint_path: Path = DEFAULT_CHECKPOINT,
    uncertain_threshold_pct: float = UNCERTAIN_THRESHOLD_PCT,
) -> dict:
    model, class_names, transform, device = load_tomato_model(checkpoint_path)

    with Image.open(image_path) as im:
        rgb = im.convert("RGB")

    tensor = transform(rgb).unsqueeze(0).to(device)
    logits = model(tensor)
    probs = torch.softmax(logits, dim=1)[0]
    top_probs, top_indices = torch.topk(probs, k=min(3, len(class_names)))

    predictions = [
        {
            "name": class_names[idx.item()],
            "score": round(prob.item() * 100, 2),
        }
        for prob, idx in zip(top_probs, top_indices)
    ]

    top = predictions[0]
    if top["score"] < uncertain_threshold_pct:
        status = "uncertain"
    elif "healthy" in top["name"].lower():
        status = "healthy"
    else:
        status = "high"

    return {
        "cropType": "Tomato",
        "diseaseName": top["name"],
        "confidence": top["score"],
        "status": status,
        "predictions": predictions,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Predict tomato leaf disease using trained MobileNetV3-Large.")
    parser.add_argument("image", type=Path, help="Path to tomato leaf image.")
    parser.add_argument("--checkpoint", type=Path, default=DEFAULT_CHECKPOINT)
    parser.add_argument("--uncertain-threshold", type=float, default=UNCERTAIN_THRESHOLD_PCT)
    args = parser.parse_args()

    if not 0 <= args.uncertain_threshold <= 100:
        parser.error("--uncertain-threshold must be between 0 and 100")
    result = predict_tomato_image(args.image, args.checkpoint, args.uncertain_threshold)
    print(json.dumps(result, indent=2))
