"""Renumber the four callout badges on slide 6 to 1, 2, 3, 4 (they read 1, 1, 5, 2).

Usage: python scripts/fix_badges.py path/to/deck_with_QR.pptx   (edits that copy in place)
"""
import sys

from pptx import Presentation

SLIDE_INDEX = 5
BADGE_SIZE_IN = 0.32


def main() -> None:
    if len(sys.argv) != 2 or "_with_QR" not in sys.argv[1]:
        sys.exit("Pass the *_with_QR.pptx copy, never the original.")
    path = sys.argv[1]
    prs = Presentation(path)
    slide = prs.slides[SLIDE_INDEX]
    # Badge number text boxes: small square text boxes holding a single digit.
    badges = [
        s for s in slide.shapes
        if s.has_text_frame and s.text_frame.text.strip().isdigit()
        and abs(s.width / 914400 - BADGE_SIZE_IN) < 0.02 and abs(s.height / 914400 - BADGE_SIZE_IN) < 0.02
    ]
    # Reading order: left column top to bottom, then right column.
    badges.sort(key=lambda s: (s.left, s.top))
    if len(badges) != 4:
        sys.exit(f"Expected 4 badges, found {len(badges)}")
    for n, s in enumerate(badges, start=1):
        runs = [r for p in s.text_frame.paragraphs for r in p.runs]
        before = s.text_frame.text.strip()
        runs[0].text = str(n)
        for r in runs[1:]:
            r.text = ""
        print(f"{s.name}: {before} -> {n}")
    prs.save(path)


if __name__ == "__main__":
    main()
