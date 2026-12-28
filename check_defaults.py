import json

with open('data/db-default.js', 'r', encoding='utf-8') as f:
    text = f.read()

prefix = 'window.DEFAULT_POS_DB = '
if text.startswith(prefix):
    json_str = text[len(prefix):].rstrip(';\n ')
    data = json.loads(json_str)
    print("Default orders count:", len(data.get('orders', [])))
    print("Default heldBills count:", len(data.get('heldBills', [])))
    for hb in data.get('heldBills', []):
        print("  Held bill:", hb.get('id'), hb.get('label'))
    for ord in data.get('orders', [])[:3]:
        print("  Order:", ord.get('billNo'), ord.get('id'), ord.get('total'))
