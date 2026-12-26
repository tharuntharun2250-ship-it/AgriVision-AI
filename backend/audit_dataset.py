from pathlib import Path
from collections import Counter, defaultdict
import hashlib
import math
import sys
import yaml

root = Path("Multi-Crop Disease Dataset").resolve()

configs = list(root.rglob("data.yaml"))

if len(configs) != 1:
    sys.exit("Expected exactly one data.yaml")

src = configs[0]
cfg = yaml.safe_load(src.read_text(encoding="utf-8-sig"))

names = cfg["names"]

if len(names) != 30 or cfg.get("nc") != 30:
    sys.exit("Unexpected class count")

exts = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}

counts = {}
issues = []
hash_splits = defaultdict(set)
family_splits = defaultdict(set)
paths = {}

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
        sys.exit(f"Missing or ambiguous directory: {split}")

    images = candidates.pop()
    labels = images.parent / "labels"

    if not images.is_relative_to(root):
        sys.exit("Dataset path outside source directory")

    files = sorted(
        p for p in images.rglob("*")
        if p.is_file() and p.suffix.lower() in exts
    )

    if not files or not labels.is_dir():
        sys.exit(f"Missing images or labels: {split}")

    paths[split] = images.as_posix()
    c = Counter()

    for image in files:
        label = labels / image.relative_to(images).with_suffix(".txt")

        if not label.exists():
            issues.append(f"Missing label: {image}")
            continue

        try:
            for line in label.read_text(encoding="utf-8-sig").splitlines():
                if not line.strip():
                    continue

                p = line.split()

                if len(p) != 5:
                    raise ValueError("Invalid YOLO annotation")

                k = int(p[0])
                x, y, w, h = map(float, p[1:])

                if not (
                    0 <= k < len(names)
                    and all(math.isfinite(v) for v in (x,y,w,h))
                    and 0 <= x <= 1
                    and 0 <= y <= 1
                    and 0 < w <= 1
                    and 0 < h <= 1
                ):
                    raise ValueError("Invalid bounding box")

                c[k] += 1

        except (ValueError, UnicodeError, OSError) as e:
            issues.append(f"{label}: {e}")

        with image.open("rb") as f:
            h = hashlib.file_digest(f, "sha256").hexdigest()

        hash_splits[h].add(split)

        if ".rf." in image.name:
            family = image.name.split(".rf.", 1)[0].casefold()
            family_splits[family].add(split)

    counts[split] = c

    print(
        f"{split}: {len(files):,} images, "
        f"{sum(c.values()):,} bounding boxes",
        flush=True
    )

print("\nCLASS DISTRIBUTION")

for i, name in enumerate(names):
    print(
        name,
        "Train:", counts["train"][i],
        "Validation:", counts["val"][i],
        "Test:", counts["test"][i]
    )

dupes = sum(len(v) > 1 for v in hash_splits.values())

families = sum(len(v) > 1 for v in family_splits.values())

missing = [
    names[i] for i in range(len(names))
    if not counts["train"][i]
]

print("\nDuplicate images across splits:", dupes)
print("Potential original-image overlap:", families)
print("Annotation errors:", len(issues))
print("Missing training classes:", missing)

for issue in issues[:10]:
    print(issue)

if issues or dupes or families or missing:
    sys.exit("AUDIT BLOCKED: Dataset requires correction")

out = Path("backend/dataset_verified.yaml")

out.write_text(
    yaml.safe_dump({
        "path": root.as_posix(),
        **paths,
        "nc": len(names),
        "names": names
    }, sort_keys=False),
    encoding="utf-8"
)

print("\nDATASET STRUCTURE CHECK PASSED")
print("Configuration:", out.resolve())
