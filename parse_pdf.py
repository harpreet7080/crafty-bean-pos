import zlib
import re
import base64

with open(r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\.user_uploaded\media_1794377447311_ea062e3b.pdf', 'rb') as f:
    data = f.read()

obj_pattern = re.compile(rb'(\d+)\s+(\d+)\s+obj\s*(.*?)\s*endobj', re.DOTALL)
for m in obj_pattern.finditer(data):
    obj_num, gen_num, body = m.group(1), m.group(2), m.group(3)
    if b'stream' in body:
        header = body[:body.find(b'stream')]
        h_str = header.decode('latin1', errors='ignore').strip()
        print(f'Obj {obj_num.decode()}: {h_str}')
        len_match = re.search(rb'/Length\s+(\d+)', header)
        if len_match:
            length = int(len_match.group(1))
            stream_start = body.find(b'stream') + 6
            if body[stream_start:stream_start+2] == b'\r\n':
                stream_start += 2
            elif body[stream_start:stream_start+1] in (b'\r', b'\n'):
                stream_start += 1
            stream_data = body[stream_start:stream_start+length]
            
            raw = stream_data
            if b'ASCII85Decode' in header:
                raw = base64.a85decode(raw, adobe=True)
            if b'FlateDecode' in header:
                raw = zlib.decompress(raw)
            print(f'   Decoded len: {len(raw)}')
            if b'BT' in raw or b'Crafty' in raw or b'SHAHKOT' in raw or len(raw) < 5000:
                print('   CONTENT:')
                print(raw.decode('latin1', errors='ignore'))
