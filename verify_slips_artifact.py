import os
import fitz
from PIL import Image

# Check the two preview images from test_separate_print.py
im1 = Image.open('page_1_preview.png')
im2 = Image.open('page_2_preview.png')
print(f'Page 1: {im1.size}, Page 2: {im2.size}')

# Combine into a side-by-side image showing Slip 1 (KOT) and Slip 2 (Bill)
h = max(im1.height, im2.height)
w = im1.width + im2.width + 30
combo = Image.new('RGB', (w, h), (240, 240, 240))
combo.paste(im1, (0, 0))
combo.paste(im2, (im1.width + 30, 0))

art_path = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\two_separate_slips_preview.png'
combo.save(art_path)
print('Saved artifact to:', art_path)
