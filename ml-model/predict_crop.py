import argparse
import json
from pathlib import Path

import torch
from PIL import Image
from torchvision import transforms

from train_crop import IMAGENET_MEAN, IMAGENET_STD, build_mobilenetv3_large

UNCERTAIN_THRESHOLD_PCT = 65.0


def load_crop_model(crop: str, checkpoint_path: Path, device: str | None = None):
    if not checkpoint_path.is_file():
        raise FileNotFoundError(f"Checkpoint not found: {checkpoint_path}")
    resolved_device = torch.device(device if device else ("cuda" if torch.cuda.is_available() else "cpu"))
    ckpt = torch.load(checkpoint_path, map_location=resolved_device, weights_only=True)
    class_names = ckpt["class_names"]
    img_size = int(ckpt.get("img_size", 224))
    model = build_mobilenetv3_large(len(class_names), pretrained=False)
    model.load_state_dict(ckpt["state_dict"])
    model.to(resolved_device)
    model.eval()
    transform = transforms.Compose([
        transforms.Resize(int(img_size * 1.14)),
        transforms.CenterCrop(img_size),
        transforms.ToTensor(),
        transforms.Normalize(ckpt.get("mean", IMAGENET_MEAN), ckpt.get("std", IMAGENET_STD)),
    ])
    return model, class_names, transform, resolved_device


@torch.no_grad()
def predict_crop_image(
    image_path: Path,
    crop: str,
    checkpoint_path: Path,
    uncertain_threshold_pct: float = UNCERTAIN_THRESHOLD_PCT,
) -> dict:
    model, class_names, transform, device = load_crop_model(crop, checkpoint_path)
    with Image.open(image_path) as im:
        tensor = transform(im.convert("RGB")).unsqueeze(0).to(device)
    probs = torch.softmax(model(tensor), dim=1)[0]
    top_probs, top_indices = torch.topk(probs, k=min(3, len(class_names)))
    predictions = [{"name": class_names[idx.item()], "score": round(prob.item() * 100, 2)}
                   for prob, idx in zip(top_probs, top_indices)]
    top = predictions[0]
    lower_name = top["name"].lower()
    status = "uncertain" if top["score"] < uncertain_threshold_pct else (
        "healthy" if "healthy" in lower_name or "fresh" in lower_name else "high"
    )
    return {"cropType": crop.title(), "diseaseName": top["name"],
            "confidence": top["score"], "status": status, "predictions": predictions}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Predict a crop leaf disease.")
    parser.add_argument("image", type=Path)
    parser.add_argument("--crop", required=True)
    parser.add_argument("--checkpoint", type=Path, required=True)
    parser.add_argument("--uncertain-threshold", type=float, default=UNCERTAIN_THRESHOLD_PCT)
    args = parser.parse_args()
    if not 0 <= args.uncertain_threshold <= 100:
        parser.error("--uncertain-threshold must be between 0 and 100")
    print(json.dumps(predict_crop_image(
        args.image,
        args.crop,
        args.checkpoint,
        args.uncertain_threshold,
    ), indent=2))
