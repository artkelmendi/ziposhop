"""Generate the category banner WebPs. Requires Pillow; not used at build time.

Each banner is a wide crop of the original manufacturer photo, in full colour, with
the product on the right and the photo's own empty background extended to the left
for the category title. Nothing inside the product is altered.
"""
from pathlib import Path
from PIL import Image

assets = Path(__file__).resolve().parents[1] / "public" / "assets"
ASPECT = 4.6  # Desktop shows the whole frame; phones crop to its right-hand side.

# crop: the part of the source to keep (left, top, right, bottom).
# right: empty space kept to the right of it, as a share of the banner width.
# fade: width of the blend between the photo's left edge and the extended background.
banners = {
    "telefona": dict(source="category-telefona-18-pro.webp", crop=(250, 170, 1960, 1250), right=0.045, fade=40),
    "motore": dict(source="category-motore.webp", crop=(0, 40, 3000, 1420), right=0.0, fade=900),
    "trotineta": dict(source="category-trotineta.webp", crop=(0, 0, 2106, 723), right=0.0, fade=420),
    "tableta": dict(source="category-tableta.webp", crop=(0, 60, 3200, 1800), right=0.0, fade=0),
    "aksesore": dict(source="category-aksesore.webp", crop=(380, 130, 1800, 1180), right=0.07, fade=0),
}


def extend(photo, height, right):
    """Place the crop on a wide canvas filled with the photo's own edge columns."""
    width = round(height * ASPECT)
    canvas = photo.crop((0, 0, 1, height)).resize((width, height))
    gap = round(width * right)
    if gap:
        edge = photo.crop((photo.width - 1, 0, photo.width, height)).resize((gap, height))
        canvas.paste(edge, (width - gap, 0))
    return canvas, width - gap - photo.width


for category, options in banners.items():
    photo = Image.open(assets / options["source"]).convert("RGB").crop(options["crop"])
    canvas, left = extend(photo, photo.height, options["right"])
    mask = Image.new("L", photo.size, 255)
    if options["fade"]:
        ramp = Image.linear_gradient("L").rotate(90).resize((options["fade"], photo.height))
        mask.paste(ramp, (0, 0))
    canvas.paste(photo, (left, 0), mask)
    for width in (640, 1280, 1920):
        image = canvas.resize((width, round(width / ASPECT)), Image.Resampling.LANCZOS)
        target = assets / f"banner-{category}-{width}.webp"
        image.save(target, "WEBP", quality=82, method=6)
        print(f"{target.name}: {image.size} {target.stat().st_size:,} bytes")
