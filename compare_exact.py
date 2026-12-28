from PIL import Image, ImageChops

ref_path = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\reference_raster.png'
rend_path = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\rendered_exact_match.png'
combo_path = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\side_by_side_pixel_exact.png'

ref = Image.open(ref_path).convert('RGB')
rend = Image.open(rend_path).convert('RGB')

# Crop to exact 473x851
ref = ref.crop((0, 0, 473, 851))
rend = rend.crop((0, 0, 473, 851))

combo = Image.new('RGB', (473 * 2 + 30, 851), (200, 200, 200))
combo.paste(ref, (0, 0))
combo.paste(rend, (473 + 30, 0))
combo.save(combo_path)
print("Saved side-by-side to:", combo_path)

diff = ImageChops.difference(ref, rend)
diff_path = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\pixel_diff.png'
diff.save(diff_path)
print("Saved diff to:", diff_path)
