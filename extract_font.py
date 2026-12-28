import zlib

with open(r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\.user_uploaded\media_1794377447311_ea062e3b.pdf', 'rb') as f:
    data = f.read()

import re
m = re.search(rb'5 0 obj\s*<<(.*?)>>\s*stream\r?\n(.*?)\r?\nendstream', data, re.DOTALL)
if m:
    header = m.group(1)
    stream = m.group(2)
    font_bytes = zlib.decompress(stream)
    print("Font bytes:", len(font_bytes), font_bytes[:16])
    with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\dejavu_embedded.ttf', 'wb') as font_file:
        font_file.write(font_bytes)
    print("Saved dejavu_embedded.ttf!")
