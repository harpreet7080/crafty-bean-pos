import fitz

doc_ref = fitz.open(r'C:\Users\PC\Downloads\crafty_bean_receipt_80mm_header_name_adjusted (1).pdf')
doc_rend = fitz.open('perfect_bill.pdf')

def extract_spans(page):
    spans = []
    for b in page.get_text('dict')['blocks']:
        if 'lines' in b:
            for l in b['lines']:
                for s in l['spans']:
                    spans.append((s['text'], s['size'], [round(x, 1) for x in s['bbox']]))
    return spans

spans_ref = extract_spans(doc_ref[0])
spans_rend = extract_spans(doc_rend[0])

print(f"{'TEXT':<26} | {'REF BBOX':<24} | {'REND BBOX':<24} | {'DIFF X':<7} | {'DIFF Y':<7}")
print("-" * 95)
for s_ref in spans_ref:
    match = None
    for s_rnd in spans_rend:
        if s_rnd[0].strip() == s_ref[0].strip():
            match = s_rnd
            break
    if match:
        dx = round(match[2][0] - s_ref[2][0], 1)
        dy = round(match[2][1] - s_ref[2][1], 1)
        print(f"{s_ref[0]:<26} | {str(s_ref[2]):<24} | {str(match[2]):<24} | {dx:<7} | {dy:<7}")
    else:
        print(f"{s_ref[0]:<26} | {str(s_ref[2]):<24} | {'MISSING':<24} | {'--':<7} | {'--':<7}")
