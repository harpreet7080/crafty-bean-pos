import fitz

doc = fitz.open(r'C:\Users\PC\Downloads\crafty_bean_receipt_80mm_header_name_adjusted (1).pdf')
page = doc[0]

drawings = page.get_drawings()
print(f'Total drawings (dividers): {len(drawings)}')
for i, d in enumerate(drawings):
    for item in d['items']:
        if item[0] == 'l':
            p1, p2 = item[1], item[2]
            w = d.get('width', 1)
            print(f"Line {i}: from ({p1.x:.1f}, {p1.y:.1f}) to ({p2.x:.1f}, {p2.y:.1f}), length={p2.x - p1.x:.1f}, Y={p1.y:.1f}, stroke_width={w:.2f}")
