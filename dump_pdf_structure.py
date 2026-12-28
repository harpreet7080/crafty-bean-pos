import pymupdf

doc = pymupdf.open(r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\.user_uploaded\media_1794377447311_ea062e3b.pdf')
page = doc[0]
data = page.get_text('dict')

print("Page rect:", page.rect)
# Extract drawings (lines, rectangles)
drawings = page.get_drawings()
print(f"Total drawings (lines/paths): {len(drawings)}")
for d in drawings:
    rect = [round(x, 2) for x in d['rect']]
    width = d.get('width', 0)
    print(f"Line/Path: rect={rect}, stroke_width={width}")

print("\n--- TEXT SPANS ---")
for b in data['blocks']:
    if 'lines' in b:
        for l in b['lines']:
            for s in l['spans']:
                text = s['text']
                font = s['font']
                size = round(s['size'], 2)
                bbox = [round(x, 2) for x in s['bbox']]
                print(f"Text: {text!r:<28} | font={font:<18} | size={size:<5} | bbox={bbox}")
