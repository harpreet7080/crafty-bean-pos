from PIL import Image

ref_path = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\reference_raster.png'
rend_path = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\rendered_pixel_match.png'
out_path = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\comparison_pixel_by_pixel.png'

img_ref = Image.open(ref_path)
img_rend = Image.open(rend_path)

print("Ref size:", img_ref.size)
print("Rend size:", img_rend.size)

# Combine side-by-side
w_ref, h_ref = img_ref.size
w_rend, h_rend = img_rend.size

max_h = max(h_ref, h_rend)
combo = Image.new('RGB', (w_ref + w_rend + 20, max_h), (220, 220, 220))
combo.paste(img_ref, (0, 0))
combo.paste(img_rend, (w_ref + 20, 0))
combo.save(out_path)
print("Saved side-by-side comparison to:", out_path)
