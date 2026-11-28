"""Place the QR code on slide 6 of the case deck.

Usage: python scripts/insert_qr.py path/to/Provider_Onboarding_Case_Ujjval_Kapoor.pptx https://short.url/shown/under/caption
Saves <name>_with_QR.pptx next to the original. Never overwrites the original.
"""
import sys
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Emu, Pt

SLIDE_INDEX = 5
QR_PNG = Path(__file__).resolve().parent.parent / "qr" / "onboarding-hub-qr.png"


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = Path(sys.argv[1])
    short_url = sys.argv[2] if len(sys.argv) > 2 else None
    dst = src.with_name(src.stem + "_with_QR.pptx")
    if dst.resolve() == src.resolve():
        sys.exit("Refusing to overwrite the original deck.")

    prs = Presentation(str(src))
    slide = prs.slides[SLIDE_INDEX]

    placeholder = next((s for s in slide.shapes if s.name == "qr-placeholder"), None)
    if placeholder is None:
        sys.exit(f"No shape named 'qr-placeholder' on slide {SLIDE_INDEX + 1}. Shapes: {[s.name for s in slide.shapes]}")
    left, top, width, height = placeholder.left, placeholder.top, placeholder.width, placeholder.height
    print(f"Placeholder at x={Emu(left).inches:.2f}in y={Emu(top).inches:.2f}in size={Emu(width).inches:.2f}x{Emu(height).inches:.2f}in")

    label = [s for s in slide.shapes if s.has_text_frame and s.text_frame.text.strip() == "QR: prototype link"]
    caption = next((s for s in slide.shapes if s.has_text_frame and "Scan to try" in s.text_frame.text), None)

    for shape in [placeholder, *label]:
        shape._element.getparent().remove(shape._element)
    print(f"Removed placeholder and {len(label)} label text box(es).")

    slide.shapes.add_picture(str(QR_PNG), left, top, width=width, height=width)

    if short_url and caption is not None:
        # Break after the domain so the URL sits on two tidy lines under the caption.
        host, _, rest = short_url.replace("https://", "").rstrip("/").partition("/")
        lines = [host, "/" + rest] if rest else [host]
        width = max(caption.width, Emu(int(914400 * 2.0)))
        left = caption.left + (caption.width - width) // 2
        box = slide.shapes.add_textbox(left, caption.top + caption.height, width, Pt(28))
        tf = box.text_frame
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
        tf.word_wrap = False
        for i, line in enumerate(lines):
            p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            p.alignment = PP_ALIGN.CENTER
            run = p.add_run()
            run.text = line
            run.font.size = Pt(10)
            run.font.color.rgb = RGBColor(0x64, 0x74, 0x8B)
        print("Added short URL under the caption.")

    prs.save(str(dst))
    print(f"Saved {dst}")


if __name__ == "__main__":
    main()
