import fitz

doc = fitz.open(r'C:\Users\PC\Downloads\crafty_bean_receipt_80mm_header_name_adjusted (1).pdf')
page = doc[0]
pix = page.get_pixmap(dpi=150)
pix.save('pdf_reference_view.png')
print('Saved pdf_reference_view.png, size:', pix.width, 'x', pix.height)

for block in page.get_text('dict')['blocks']:
    if 'lines' in block:
        for line in block['lines']:
            for span in line['spans']:
                text = span['text']
                font = span['font']
                size = span['size']
                flags = span['flags']
                bbox = [round(x, 1) for x in span['bbox']]
                print(f"{text:<32} font={font:<20} size={size:<5.1f} flags={flags:<3} bbox={bbox}")
