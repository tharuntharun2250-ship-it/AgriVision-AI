from pathlib import Path
from collections import defaultdict, Counter
import hashlib
import shutil
import yaml
import sys

root = Path("Multi-Crop Disease Dataset").resolve()
output = Path("datasets/TamilNadu_Clean").resolve()

configs = list(root.rglob("data.yaml"))

if len(configs) != 1:
    sys.exit("Expected exactly one data.yaml")

if output.exists():
    sys.exit("Clean dataset already exists. Inspect it before rebuilding.")

src = configs[0]
cfg = yaml.safe_load(src.read_text(encoding="utf-8-sig"))
names = cfg["names"]

extensions = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}

groups = defaultdict(list)
priority = {"train": 0, "val": 1, "test": 2}

print("Scanning original dataset...", flush=True)

for split, folder in [
    ("train", "train"),
    ("val", "valid"),
    ("test", "test")
]:
    candidates = {
        p.resolve()
        for p in [
            src.parent / cfg[split],
            src.parent / folder / "images"
        ]
        if p.is_dir()
    }

    if len(candidates) != 1:
        sys.exit(f"Invalid directory: {split}")

    images = candidates.pop()
    labels = images.parent / "labels"

    for image in sorted(images.rglob("*")):
        if not image.is_file():
            continue

        if image.suffix.lower() not in extensions:
            continue

        label = labels / image.relative_to(images).with_suffix(".txt")

        if not label.exists():
            sys.exit(f"Missing label: {label}")

        family = image.name.split(".rf.", 1)[0].casefold()

        groups[family].append((split, image, label))

counts = defaultdict(Counter)
totals = Counter()
excluded = 0
hash_splits = defaultdict(set)
selected = []

for family, records in groups.items():

    target = max(
        (r[0] for r in records),
        key=lambda s: priority[s]
    )

    for split, image, label in records:

        if split != target:
            excluded += 1
            continue

        with image.open("rb") as f:
            digest = hashlib.file_digest(f, "sha256").hexdigest()

        hash_splits[digest].add(target)

        for line in label.read_text(encoding="utf-8-sig").splitlines():
            if line.strip():
                counts[target][int(line.split()[0])] += 1

        selected.append((target, image, label, digest))
        totals[target] += 1

duplicates = sum(
    len(splits) > 1 for splits in hash_splits.values()
)

missing = {
    split: [
        names[i] for i in range(len(names))
        if counts[split][i] == 0
    ]
    for split in ("train", "val", "test")
}

print("\nCLEAN DATASET PLAN")

for split in ("train", "val", "test"):
    print(split, "images:", totals[split])
    print("Missing classes:", missing[split])

print("Overlapping images excluded:", excluded)
print("Cross-split exact duplicates:", duplicates)

if duplicates or any(missing.values()):
    sys.exit("Correction blocked: inspect class coverage or duplicates.")

for split in ("train", "val", "test"):
    (output / split / "images").mkdir(parents=True)
    (output / split / "labels").mkdir(parents=True)

for index, (split, image, label, digest) in enumerate(selected):

    filename = f"{index:07d}_{digest[:12]}"

    shutil.copy2(
        image,
        output / split / "images" / (filename + image.suffix.lower())
    )

    shutil.copy2(
        label,
        output / split / "labels" / (filename + ".txt")
    )

    if (index + 1) % 2000 == 0:
        print("Copied:", index + 1, flush=True)

config = {
    "path": output.as_posix(),
    "train": "train/images",
    "val": "val/images",
    "test": "test/images",
    "nc": len(names),
    "names": names
}

(output / "data.yaml").write_text(
    yaml.safe_dump(config, sort_keys=False),
    encoding="utf-8"
)

print("\nDATASET CORRECTION COMPLETED")
print("Original dataset preserved")
print("Images:", sum(totals.values()))
print("Configuration:", output / "data.yaml")
