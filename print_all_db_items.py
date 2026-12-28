import json

with open('data/db.json', 'r', encoding='utf-8') as f:
    db = json.load(f)

# Group DB items by category
cat_map = {c['id']: c['name'] for c in db['categories']}
items = db['items']

# Let's inspect each category and its items
for cat in db['categories']:
    c_items = [i for i in items if i['categoryId'] == cat['id']]
    print(f"=== CATEGORY: {cat['name']} ({cat['id']}) ===")
    for it in c_items:
        vars_str = ""
        if it.get('variants'):
            vars_str = " | Vars: " + ", ".join([f"{v['name']}=₹{v['price']}" for v in it['variants']])
        print(f"  ID: {it['id']:25} | Name: {it['name']:32} | Price: ₹{it['price']}{vars_str}")
