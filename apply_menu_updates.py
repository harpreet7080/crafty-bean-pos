import json

with open('data/db.json', 'r', encoding='utf-8') as f:
    db = json.load(f)

items = db['items']

# 1. Update CHK Crusty Burger to 75
item_ccb = next((i for i in items if i['id'] == 'nvb_2' or 'crusty' in i['name'].lower()), None)
if item_ccb:
    print(f"Updating {item_ccb['name']} ({item_ccb['id']}): {item_ccb['price']} -> 75")
    item_ccb['price'] = 75

# 2. Update Grilled CHK Burger to 130
item_gcb = next((i for i in items if i['id'] == 'nvb_4' or ('grilled' in i['name'].lower() and 'burger' in i['name'].lower())), None)
if item_gcb:
    print(f"Updating {item_gcb['name']} ({item_gcb['id']}): {item_gcb['price']} -> 130")
    item_gcb['price'] = 130

# 3. Update Seekh Kebab Burger to 135
item_skb = next((i for i in items if i['id'] == 'nvb_5' or ('seekh' in i['name'].lower() and 'burger' in i['name'].lower())), None)
if item_skb:
    print(f"Updating {item_skb['name']} ({item_skb['id']}): {item_skb['price']} -> 135")
    item_skb['price'] = 135

# 4. Update Chicken Pop Corn Salad to 150
item_cpcs = next((i for i in items if i['id'] == 'sld_4' or ('pop corn' in i['name'].lower() and 'salad' in i['name'].lower())), None)
if item_cpcs:
    print(f"Updating {item_cpcs['name']} ({item_cpcs['id']}): {item_cpcs['price']} -> 150")
    item_cpcs['price'] = 150

# 5. Update Red Sauce Pasta to 139
item_rsp = next((i for i in items if i['id'] == 'vps_2' or ('red sauce' in i['name'].lower() and 'pasta' in i['name'].lower() and i['isVeg'])), None)
if item_rsp:
    print(f"Updating {item_rsp['name']} ({item_rsp['id']}): {item_rsp['price']} -> 139")
    item_rsp['price'] = 139

# 6. Check / Add 'Add on Your Choice' in Hot Beverages if not present
item_aoyc = next((i for i in items if 'add on your choice' in i['name'].lower()), None)
if not item_aoyc:
    new_item = {
        "id": "hb_add_on",
        "name": "Add on Your Choice",
        "categoryId": "cat_hot_beverages",
        "price": 40,
        "shortCode": "AOYC",
        "isVeg": True,
        "description": "Custom add-on for hot beverages",
        "inStock": True,
        "variants": [
            {"id": "var_aoyc_reg", "name": "Regular", "price": 40},
            {"id": "var_aoyc_med", "name": "Medium", "price": 50}
        ],
        "addons": []
    }
    items.append(new_item)
    print("Added 'Add on Your Choice' to Hot Beverages (₹40 / ₹50)")

# 7. Check / Add Pizza Add-ons to cat_extras if not present
extra_items_to_ensure = [
    {
        "id": "ext_pizza_cheese",
        "name": "Extra Cheese",
        "categoryId": "cat_extras",
        "price": 30,
        "shortCode": "EXCH",
        "isVeg": True,
        "description": "Extra cheese for pizza",
        "inStock": True,
        "variants": [
            {"id": "var_exch_reg", "name": "Regular", "price": 30},
            {"id": "var_exch_med", "name": "Medium", "price": 50}
        ],
        "addons": []
    },
    {
        "id": "ext_pizza_dip",
        "name": "Dip",
        "categoryId": "cat_extras",
        "price": 20,
        "shortCode": "DIP",
        "isVeg": True,
        "description": "Dip for pizza/sides",
        "inStock": True,
        "variants": None,
        "addons": []
    },
    {
        "id": "ext_pizza_topping",
        "name": "Topping",
        "categoryId": "cat_extras",
        "price": 20,
        "shortCode": "TOP",
        "isVeg": True,
        "description": "Extra topping for pizza",
        "inStock": True,
        "variants": None,
        "addons": []
    },
    {
        "id": "ext_pizza_burst",
        "name": "Cheese Burst",
        "categoryId": "cat_extras",
        "price": 40,
        "shortCode": "CBST",
        "isVeg": True,
        "description": "Cheese burst crust upgrade",
        "inStock": True,
        "variants": [
            {"id": "var_cbst_reg", "name": "Regular", "price": 40},
            {"id": "var_cbst_med", "name": "Medium", "price": 60}
        ],
        "addons": []
    }
]

for extra in extra_items_to_ensure:
    exists = next((i for i in items if i['id'] == extra['id'] or i['name'].lower() == extra['name'].lower()), None)
    if not exists:
        items.append(extra)
        print(f"Added extra add-on: {extra['name']}")
    else:
        exists['price'] = extra['price']
        if extra['variants']:
            exists['variants'] = extra['variants']
        print(f"Updated extra add-on: {exists['name']}")

with open('data/db.json', 'w', encoding='utf-8') as f:
    json.dump(db, f, indent=2)

with open('data/db-default.js', 'w', encoding='utf-8') as f:
    f.write(f"window.DEFAULT_POS_DB = {json.dumps(db, indent=2)};\n")

print("\nSaved updated database to data/db.json and data/db-default.js!")
