import json

with open('data/db.json', 'r', encoding='utf-8') as f:
    db = json.load(f)

db_items = db['items']

# Map of matches and differences
user_items_list = [
    # Classic Shakes
    ("Very Bery Oreo Shakes", "Classic Shakes", 120, None),
    ("Kitkat Shakes", "Classic Shakes", 115, None),
    ("Vanila Shakes", "Classic Shakes", 90, None),
    ("Strawberry Shakes", "Classic Shakes", 99, None),
    ("Butter Scotch Shakes", "Classic Shakes", 99, None),
    ("Black Current", "Classic Shakes", 99, None),

    # Cold Beverages (Regular / Medium)
    ("Iced Coffee", "Cold Beverages", 120, [("Regular", 120), ("Medium", 169)]),
    ("Iced Mocha", "Cold Beverages", 140, [("Regular", 140), ("Medium", 189)]),
    ("Iced Vanila Latte", "Cold Beverages", 149, [("Regular", 149), ("Medium", 199)]),
    ("Crafty Bean Frappe", "Cold Beverages", 159, [("Regular", 159), ("Medium", 199)]),
    ("Chipchocolate", "Cold Beverages", 160, [("Regular", 160), ("Medium", 199)]),
    ("Very Bery Frappe", "Cold Beverages", 149, [("Regular", 149), ("Medium", 199)]),
    ("Browine Frappe", "Cold Beverages", 170, [("Regular", 170), ("Medium", 210)]),
    ("Twisty Mango Frappe", "Cold Beverages", 170, [("Regular", 170), ("Medium", 210)]),

    # Hot Beverages (Regular / Medium)
    ("Cappucino", "Hot Beverages", 133, [("Regular", 133), ("Medium", 170)]),
    ("Espresso", "Hot Beverages", 70, [("Regular", 70), ("Medium", 99)]),
    ("Americano", "Hot Beverages", 75, [("Regular", 75), ("Medium", 105)]),
    ("Café Latte", "Hot Beverages", 140, [("Regular", 140), ("Medium", 180)]),
    ("Flat White", "Hot Beverages", 140, [("Regular", 140), ("Medium", 180)]),
    ("Café Mocha", "Hot Beverages", 150, [("Regular", 150), ("Medium", 190)]),
    ("Caramel Macchito", "Hot Beverages", 150, [("Regular", 150), ("Medium", 190)]),
    ("Vanila Affogato", "Hot Beverages", 135, [("Regular", 135), ("Medium", 179)]),
    ("Hot Chocolate", "Hot Beverages", 150, [("Regular", 150), ("Medium", 190)]),
    ("Add on Your Choice", "Hot Beverages", 40, [("Regular", 40), ("Medium", 50)]),

    # Mojito's
    ("Spicy Pineapple Mojito", "Mojito", 99, None),
    ("Red Wine Mojito", "Mojito", 90, None),
    ("Mint Mojito", "Mojito", 90, None),
    ("Peach Ice Tea", "Mojito", 90, None),
    ("Berry Mojito", "Mojito", 90, None),
    ("Lemon Ice Tea", "Mojito", 90, None),

    # Simply Veg Pizza's
    ("Double Cheese Margherita Pizza", "Simply Veg", 169, [("Regular", 169), ("Medium", 280)]),
    ("Veggie Treat Pizza", "Simply Veg", 169, [("Regular", 169), ("Medium", 280)]),
    ("Delight Veggie Pizza", "Simply Veg", 169, [("Regular", 169), ("Medium", 280)]),

    # Premium Veg Pizza's
    ("Tandoori Paneer Pizza", "Premium Veg", 175, [("Regular", 175), ("Medium", 320)]),
    ("Faram Fresh Pizza", "Premium Veg", 175, [("Regular", 175), ("Medium", 320)]),
    ("Hot Pepper Passion Pizza", "Premium Veg", 175, [("Regular", 175), ("Medium", 320)]),
    ("Makhni Pizza", "Premium Veg", 175, [("Regular", 175), ("Medium", 320)]),
    ("Achari Pizza", "Premium Veg", 175, [("Regular", 175), ("Medium", 320)]),

    # Crafty Bean Fravourites
    ("Veggie Loaded Pizza", "Crafty Bean Fravourites", 199, [("Regular", 199), ("Medium", 399)]),
    ("Paneer Tikka Pizza", "Crafty Bean Fravourites", 199, [("Regular", 199), ("Medium", 399)]),
    ("Mexican Spicy Pizza", "Crafty Bean Fravourites", 199, [("Regular", 199), ("Medium", 399)]),
    ("Crafty Bean Choice Pizza", "Crafty Bean Fravourites", 199, [("Regular", 199), ("Medium", 399)]),

    # Non Veg Pizza's
    ("Chicken Delite Pizza", "Non Veg Pizza", 190, [("Regular", 190), ("Medium", 380)]),
    ("Tandoori Chicken Pizza", "Non Veg Pizza", 220, [("Regular", 220), ("Medium", 440)]),
    ("Mexican Chicken Pizza", "Non Veg Pizza", 230, [("Regular", 230), ("Medium", 450)]),
    ("Chicken Kabab Pizza", "Non Veg Pizza", 270, [("Regular", 270), ("Medium", 520)]),
    ("All Chicken Pizza", "Non Veg Pizza", 290, [("Regular", 290), ("Medium", 550)]),

    # Extra Add on (for Pizza)
    ("Chesse", "Extra Add on", 30, [("Regular", 30), ("Medium", 50)]),
    ("Dip", "Extra Add on", 20, None),
    ("Topping", "Extra Add on", 20, None),
    ("Cheese Brust", "Extra Add on", 40, [("Regular", 40), ("Medium", 60)]),

    # Dessert
    ("Choco Lawa", "Dessert", 85, None),
    ("Choco Vanila Ice Crea", "Dessert", 60, None),
    ("Choco Brownie", "Dessert", 90, None),

    # Veg Burger
    ("Little Burger", "Veg Burger", 50, None),
    ("Juicy Burger", "Veg Burger", 70, None),
    ("Spicy Veg", "Veg Burger", 80, None),
    ("Crispy Paneer Burger", "Veg Burger", 95, None),
    ("Maxican Paneer Burger", "Veg Burger", 99, None),
    ("Punch Bite Burger", "Veg Burger", 110, None),
    ("Crafty Bean Burger", "Veg Burger", 125, None),

    # Non-Veg Burger
    ("Egg Burger", "Non-Veg Burger", 75, None),
    ("Chk Crusty Burger", "Non-Veg Burger", 75, None),
    ("Crispy Chk Burger", "Non-Veg Burger", 130, None),
    ("Grilled Chk Burger", "Non-Veg Burger", 130, None),
    ("Seekh Kebab Burger", "Non-Veg Burger", 135, None),

    # Veggie Wrap
    ("Egg Wrap (Veg)", "Veggie Wrap", 100, None),
    ("Crispy Paneer Wrap", "Veggie Wrap", 120, None),
    ("Mexican Tortilla Wrap", "Veggie Wrap", 125, None),

    # Non-Veg Wrap
    ("Egg Wrap", "Non-Veg Wrap", 99, None),
    ("Chicken Crust Wrap", "Non-Veg Wrap", 130, None),
    ("Crispy Chicken Wrap", "Non-Veg Wrap", 149, None),
    ("Grill Chk Wrap", "Non-Veg Wrap", 149, None),
    ("Chicken Kebab Wrap", "Non-Veg Wrap", 155, None),

    # Veg Salads
    ("Paneer Protien Dite", "Veg Salads", 149, None),
    ("Paneer Crunch Salad", "Veg Salads", 135, None),
    ("Veg Crunch Salad", "Veg Salads", 120, None),

    # Non Veg Salads
    ("Chicken Pop Corn Salad", "Non Veg Salads", 150, None),
    ("Chicken Kebab Salami Salad", "Non Veg Salads", 160, None),
    ("Chicken Protien Dite", "Non Veg Salads", 149, None),

    # Veg Sandwiches
    ("Veg Sandwich", "Veg Sandwiches", 90, None),
    ("Cheesy Corn Sandwich", "Veg Sandwiches", 99, None),
    ("Paneer Tikka Sandwich", "Veg Sandwiches", 145, None),
    ("Mexican Sandwich", "Veg Sandwiches", 155, None),

    # Non Veg Sandwiches
    ("Gym Protein Sandwich", "Non Veg Sandwiches", 135, None),
    ("Chicken Seekh Salami Sandwich", "Non Veg Sandwiches", 150, None),
    ("Saucy Mexican Sandwich", "Non Veg Sandwiches", 150, None),
    ("Fiery Chicken Sandwich", "Non Veg Sandwiches", 155, None),

    # Crispy Veg
    ("French Fries", "Crispy Veg", 80, None),
    ("Peri-Peri Fries", "Crispy Veg", 90, None),
    ("Cheese Loaded Fries", "Crispy Veg", 110, None),
    ("Chicken Loaded Fries", "Crispy Veg", 140, None),

    # Crispy Saucy Chickens (Regular / Peri Peri)
    ("Steam Gym Chicken", "Crispy Saucy Chickens", 149, None),
    ("Chicken Wings", "Crispy Saucy Chickens", 150, [("Regular", 150), ("Peri Peri", 160)]),
    ("Chicken Pop Corn", "Crispy Saucy Chickens", 190, [("Regular", 190), ("Peri Peri", 199)]),
    ("Crispy Chicken Stripes", "Crispy Saucy Chickens", 195, [("Regular", 195), ("Peri Peri", 205)]),
    ("Honey Chilly Pops", "Crispy Saucy Chickens", 199, None),
    ("Crispy Butter Chicken", "Crispy Saucy Chickens", 199, None),

    # Veg Pasta
    ("White Sauce Pasta", "Veg Pasta", 139, None),
    ("Red Sauce Pasta", "Veg Pasta", 139, None),
    ("Mix Sauce Pasta", "Veg Pasta", 149, None),
    ("Tandoori Pasta", "Veg Pasta", 149, None),
    ("Makhni Pasta", "Veg Pasta", 149, None),

    # Non-Veg Pasta
    ("White Chicken Pasta", "Non-Veg Pasta", 169, None),
    ("Red Chicken Pasta", "Non-Veg Pasta", 169, None),
    ("Tandoori Chicken Pasta", "Non-Veg Pasta", 169, None),
    ("Makhni Chicken Pasta", "Non-Veg Pasta", 169, None),

    # Garlic Breads
    ("Cheesy Garlic", "Garlic Breads", 99, None),
    ("Exotic Garlic", "Garlic Breads", 120, None),
    ("Stuffed Garlic", "Garlic Breads", 139, None),
    ("Chicken Garlic", "Garlic Breads", 149, None)
]

def find_in_db(name, cat_hint):
    name_clean = name.lower().replace("'", "").replace("’", "").replace(" ", "").replace("chk", "chicken").replace("breads", "").replace("pizza", "").replace("burgers", "burger")
    best = None
    for item in db_items:
        it_clean = item['name'].lower().replace("'", "").replace("’", "").replace(" ", "").replace("chk", "chicken").replace("breads", "").replace("pizza", "").replace("burgers", "burger")
        if name_clean == it_clean or name_clean in it_clean or it_clean in name_clean:
            return item
    return None

differences = []
matches = []
not_found = []

for u_name, u_cat, u_price, u_vars in user_items_list:
    db_item = find_in_db(u_name, u_cat)
    if not db_item:
        not_found.append((u_name, u_cat, u_price))
        continue
    
    # Check base price and variants
    diff = False
    details = []
    if db_item['price'] != u_price:
        diff = True
        details.append(f"Base: DB has ₹{db_item['price']}, Menu has ₹{u_price}")
    
    if u_vars and db_item.get('variants'):
        for v_name, v_price in u_vars:
            db_v = next((v for v in db_item['variants'] if v_name.lower() in v['name'].lower()), None)
            if not db_v:
                diff = True
                details.append(f"Variant '{v_name}' missing in DB")
            elif db_v['price'] != v_price:
                diff = True
                details.append(f"Variant '{v_name}': DB has ₹{db_v['price']}, Menu has ₹{v_price}")
    
    if diff:
        differences.append((u_name, db_item['name'], u_cat, details))
    else:
        matches.append((u_name, db_item['name'], u_cat, u_price))

print(f"Total evaluated: {len(user_items_list)}")
print(f"Exact Matches: {len(matches)}")
print(f"Differences found: {len(differences)}")
for u_name, db_name, cat, det in differences:
    print(f"  * [{cat}] '{db_name}': {', '.join(det)}")

if not_found:
    print(f"\nItems from menu not in DB: {len(not_found)}")
    for n, c, p in not_found:
        print(f"  * [{c}] '{n}' @ ₹{p}")
