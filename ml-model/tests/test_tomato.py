import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from train_tomato import build_mobilenetv3_large, compute_class_weights, discover_tomato_samples
from train_crop import discover_crop_samples


class TomatoTrainingPipelineTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        for split in ("train", "valid"):
            for folder in ("Tomato___Early_blight", "Tomato___healthy", "Apple___Apple_scab"):
                d = self.root / split / folder
                d.mkdir(parents=True)
                (d / "sample.jpg").write_bytes(b"fake")

    def tearDown(self):
        self.tmp.cleanup()

    def test_discover_tomato_samples_filters_non_tomato_classes(self):
        samples, class_names = discover_tomato_samples(self.root / "train")
        self.assertEqual(class_names, ["Tomato___Early_blight", "Tomato___healthy"])
        self.assertEqual(len(samples), 2)

    def test_build_mobilenetv3_large_output_features(self):
        model = build_mobilenetv3_large(num_classes=10, pretrained=False)
        self.assertEqual(model.classifier[3].out_features, 10)

    def test_compute_class_weights_balances_counts(self):
        samples = [(Path("a.jpg"), 0), (Path("b.jpg"), 0), (Path("c.jpg"), 1)]
        weights = compute_class_weights(samples, num_classes=2)
        self.assertAlmostEqual(weights[1].item(), weights[0].item() * 2, places=4)

    def test_discover_potato_samples_filters_non_potato_classes(self):
        for split in ("train", "valid"):
            potato = self.root / split / "Potato___healthy"
            potato.mkdir(parents=True)
            (potato / "potato.jpg").write_bytes(b"fake")
        samples, class_names = discover_crop_samples(self.root / "train", "potato")
        self.assertEqual(class_names, ["Potato___healthy"])
        self.assertEqual(len(samples), 1)

    def test_discover_cotton_samples_supports_plain_class_names(self):
        for split in ("train", "val"):
            cotton_leaf = self.root / split / "fresh cotton leaf"
            cotton_leaf.mkdir(parents=True)
            (cotton_leaf / "leaf.jpg").write_bytes(b"fake")
        samples, class_names = discover_crop_samples(self.root / "train", "cotton")
        self.assertEqual(class_names, ["fresh cotton leaf"])
        self.assertEqual(len(samples), 1)


if __name__ == "__main__":
    unittest.main()
