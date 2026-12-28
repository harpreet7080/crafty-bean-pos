import fitz

doc = fitz.open(r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\.user_uploaded\media_1794377447311_ea062e3b.pdf')
page = doc[0]

text_page = page.get_text('dict')
for block in text_page['blocks']:
    if 'lines' in block:
        for line in block['lines']:
            for span in line['spans']:
                x, y = span['origin']
                size = span['size']
                text = span['text']
                font = span['font']
                bbox = span['bbox']
                print(f"x={x:6.2f}, y={y:6.2f}, bbox_y0={bbox[1]:6.2f}, size={size:5.2f}, text={text!r}")
