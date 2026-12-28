import fitz
from PIL import Image
import os

ref_doc = fitz.open(r'C:\Users\PC\Downloads\crafty_bean_receipt_80mm_header_name_adjusted (1).pdf')
ref_pix = ref_doc[0].get_pixmap(dpi=150)
ref_img_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\ref_150_check.png'
ref_pix.save(ref_img_path)

new_img_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\verify_final_bill_150.png'

im1 = Image.open(ref_img_path)
im2 = Image.open(new_img_path)

h = max(im1.height, im2.height)
w = im1.width + im2.width + 30
combo = Image.new('RGB', (w, h), (245, 245, 245))
combo.paste(im1, (0, 0))
combo.paste(im2, (im1.width + 30, 0))

out_path = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\perfect_centered_bill_comparison.png'
combo.save(out_path)
print('Comparison saved to:', out_path)
