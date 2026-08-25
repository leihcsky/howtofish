"""Rasterize the site mark into favicon.ico and icon.png.

Google Search wants a square favicon that is a multiple of 48px,
and still crawls /favicon.ico at the site root. SVG-only icons often
do not show in SERP.
"""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "app"

TEAL = (31, 138, 122, 255)
CREAM = (244, 238, 227, 255)
SUN = (226, 177, 58, 255)
INK = (22, 48, 51, 255)
FOAM = (238, 246, 242, 255)


def draw_mark(size: int) -> Image.Image:
    scale = size / 32
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle([0, 0, size - 1, size - 1], radius=8 * scale, fill=TEAL)

    def pt(x: float, y: float) -> tuple[float, float]:
        return (x * scale, y * scale)

    draw.polygon([pt(4, 16), pt(11.5, 8.2), pt(11.5, 23.8)], fill=CREAM)
    draw.ellipse(
        [pt(19.4 - 9.4, 16 - 7), pt(19.4 + 9.4, 16 + 7)],
        fill=CREAM,
    )
    draw.polygon([pt(15.2, 9.4), pt(21.8, 9.4), pt(18.6, 4.8)], fill=SUN)

    eye = 1.9 * scale
    ex, ey = pt(24.8, 14.1)
    draw.ellipse([ex - eye, ey - eye, ex + eye, ey + eye], fill=INK)
    spark = 0.55 * scale
    sx, sy = pt(25.4, 13.5)
    draw.ellipse([sx - spark, sy - spark, sx + spark, sy + spark], fill=FOAM)
    return image


def main() -> None:
    source = draw_mark(256)
    ico_path = APP / "favicon.ico"
    png_path = APP / "icon.png"
    source.save(ico_path, format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])
    source.resize((96, 96), Image.Resampling.LANCZOS).save(png_path, format="PNG")
    print(f"wrote {ico_path.relative_to(ROOT)}")
    print(f"wrote {png_path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
