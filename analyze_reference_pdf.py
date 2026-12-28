import fitz

pdf_path = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\.user_uploaded\media_1794396395343_6c7e1068.pdf'
doc = fitz.open(pdf_path)
page = doc[0]

print(f"Page size: {page.rect.width:.2f} x {page.rect.height:.2f} pt ({page.rect.width/72*25.4:.2f} x {page.rect.height/72*25.4:.2f} mm)")
print()

# Get ALL text with detailed span info
blocks = page.get_text("dict", flags=fitz.TEXT_PRESERVE_WHITESPACE)["blocks"]
for b in blocks:
    if b.get("type") == 0:
        for line in b["lines"]:
            for span in line["spans"]:
                x0, y0, x1, y1 = span["bbox"]
                flags = span["flags"]
                bold = "BOLD" if (flags & 2**4) else "    "
                italic = "ITAL" if (flags & 2**1) else "    "
                print(f"y={y0:6.1f}-{y1:5.1f}  x={x0:6.1f}-{x1:5.1f}  sz={span['size']:5.2f}  {bold} {italic}  font={span['font']:<25}  text={repr(span['text'])}")
