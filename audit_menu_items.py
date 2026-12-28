import json

with open('data/db.json', 'r', encoding='utf-8') as f:
    db = json.load(f)

items = db.get('items', [])
print(f"Total items in db.json: {len(items)}")

# Check items by category
for cat in db.get('categories', []):
    cat_items = [i for i in items if i.get('categoryId') == cat['id']]
    print(f"\n[{cat['id']}] {cat['name']} ({len(cat_items)} items):")
    for it in cat_items:
        variants = it.get('variants')
        if variants:
            var_str = ", ".join([f"{v['name']}: ₹{v['price']}" for v in variants])
            print(f"  - {it['name']} (Code: {it.get('shortCode')}): Base=₹{it.get('price')} | Variants: [{var_str}]")
        else:
            print(f"  - {it['name']} (Code: {it.get('shortCode')}): ₹{it.get('price')}")
