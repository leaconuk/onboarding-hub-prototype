"""Make the Onboarding Hub QR code.

Usage: python scripts/make_qr.py https://<user>.github.io/onboarding-hub-prototype/
Writes qr/onboarding-hub-qr.png (1200x1200) and qr/onboarding-hub-qr.svg, then decodes
the PNG to confirm it reads back the exact URL.
"""
import sys
from pathlib import Path

import qrcode
import qrcode.image.svg
from PIL import Image

DARK = "#0F2A4A"
OUT = Path(__file__).resolve().parent.parent / "qr"


def build(url: str) -> qrcode.QRCode:
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=4, box_size=10)
    qr.add_data(url)
    qr.make(fit=True)
    return qr


def decode(path: Path) -> str:
    import cv2  # opencv-python(-headless)

    img = cv2.imread(str(path))
    text, _, _ = cv2.QRCodeDetector().detectAndDecode(img)
    return text


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    url = sys.argv[1].strip()
    OUT.mkdir(exist_ok=True)

    qr = build(url)
    img = qr.make_image(fill_color=DARK, back_color="white").convert("RGB")
    # Nearest-neighbour keeps module edges crisp.
    img = img.resize((1200, 1200), Image.NEAREST)
    png = OUT / "onboarding-hub-qr.png"
    img.save(png, dpi=(600, 600))

    svg_img = build(url).make_image(image_factory=qrcode.image.svg.SvgPathFillImage)
    svg = svg_img.to_string(encoding="unicode").replace("#000000", DARK).replace('fill="black"', f'fill="{DARK}"')
    (OUT / "onboarding-hub-qr.svg").write_text(svg)

    got = decode(png)
    if got != url:
        sys.exit(f"Decode check FAILED: got {got!r}, expected {url!r}")
    print(f"QR written to {png} and .svg (version {qr.version}, level M, quiet zone 4).")
    print(f"Decode check passed. URL: {url}")


if __name__ == "__main__":
    main()
