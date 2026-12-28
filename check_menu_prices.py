import json

with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\data\db-default.js', 'r', encoding='utf-8') as f:
    text = f.read()

prefix = 'window.DEFAULT_POS_DB = '
data = json.loads(text[len(prefix):].rstrip(';\n '))
for it in data.get('items', []):
    name = it.get('name', '').upper()
    if any(k in name for k in ['PIZZA', 'BURGER', 'GARLIC', 'SANDWICH', 'BOGO', 'FREE']):
        print(f"{it.get('name')}: base={it.get('price')}, variants={it.get('variants')}")
