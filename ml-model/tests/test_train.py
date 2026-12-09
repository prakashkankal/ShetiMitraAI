import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from train import validate_dataset


class ValidateDatasetTests(unittest.TestCase):
    def setUp(self):
        self.temporary_directory = tempfile.TemporaryDirectory()
        self.data_dir = Path(self.temporary_directory.name)
        for split in ("train", "valid"):
            for class_name in ("healthy", "diseased"):
                class_dir = self.data_dir / split / class_name
                class_dir.mkdir(parents=True)
                (class_dir / "leaf.JPG").write_bytes(b"image")

    def tearDown(self):
        self.temporary_directory.cleanup()

    def test_accepts_matching_train_and_valid_class_directories(self):
        train_dir, validation_dir, train_counts, validation_counts = validate_dataset(
            self.data_dir
        )

        self.assertEqual(train_dir, self.data_dir / "train")
        self.assertEqual(validation_dir, self.data_dir / "valid")
        self.assertEqual(sorted(train_counts), ["diseased", "healthy"])
        self.assertEqual(train_counts, {"healthy": 1, "diseased": 1})
        self.assertEqual(validation_counts, train_counts)

    def test_rejects_mismatched_train_and_validation_classes(self):
        (self.data_dir / "valid" / "healthy" / "leaf.JPG").unlink()
        (self.data_dir / "valid" / "healthy").rmdir()

        with self.assertRaisesRegex(ValueError, "classes must match"):
            validate_dataset(self.data_dir)

    def test_rejects_dataset_without_validation_split(self):
        for split in ("valid",):
            for path in (self.data_dir / split).iterdir():
                for child in path.iterdir():
                    child.unlink()
                path.rmdir()
            (self.data_dir / split).rmdir()

        with self.assertRaisesRegex(ValueError, "Expected 'train'"):
            validate_dataset(self.data_dir)


if __name__ == "__main__":
    unittest.main()
