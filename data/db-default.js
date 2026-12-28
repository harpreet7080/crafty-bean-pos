window.DEFAULT_POS_DB = {
  "settings": {
    "restaurantName": "Demo Bill",
    "tagline": "DEMO CITY 00DEMO00000D1Z0",
    "outletCode": "DEMO01",
    "platformTitle": "Restro POS (DEMO01)",
    "address": "123 Demo Street, Demo City",
    "phone": "987-654-3210",
    "supportHelp": "1800-000-0000",
    "gstin": "00DEMO00000D1Z0",
    "fssai": "10000000000000",
    "currency": "₹",
    "taxRates": {
      "cgst": 2.5,
      "sgst": 2.5
    },
    "defaultPackagingCharge": 15,
    "autoPrintKot": true,
    "cashDrawerOpen": 2500,
    "version": "129.0.1",
    "city": "DEMO CITY",
    "cashier": "biller",
    "footerNote": "Thanks",
    "billStoreName": "Demo Bill",
    "silentPrint": true,
    "targetPrinter": "",
    "storeName": "Demo Bill"
  },
  "categories": [
    {
      "id": "cat_garlic_breads",
      "name": "Garlic Breads Fresh Dough",
      "order": 1
    },
    {
      "id": "cat_simply_veg_pizza",
      "name": "Simply Veg- Pan Pizza Fresh Dough",
      "order": 2
    },
    {
      "id": "cat_premium_veg_pizza",
      "name": "Premium Veg- Pan Pizza Fresh Dough",
      "order": 3
    },
    {
      "id": "cat_video_favorites",
      "name": "Chef Favorites- Pan Pizza Fresh Dough",
      "order": 4
    },
    {
      "id": "cat_nonveg_pizza",
      "name": "Non Veg- Pan Pizza Fresh Dough",
      "order": 5
    },
    {
      "id": "cat_crispy_veg",
      "name": "Crispy Veg",
      "order": 6
    },
    {
      "id": "cat_veg_burger",
      "name": "Veg Burger",
      "order": 7
    },
    {
      "id": "cat_nonveg_burger",
      "name": "Non Veg Burger",
      "order": 8
    },
    {
      "id": "cat_veggie_wrap",
      "name": "Veggie Wrap",
      "order": 9
    },
    {
      "id": "cat_nonveg_wrap",
      "name": "Non Veg Wrap",
      "order": 10
    },
    {
      "id": "cat_veg_pasta",
      "name": "Veg Pasta Butter Pan Bake",
      "order": 11
    },
    {
      "id": "cat_nonveg_pasta",
      "name": "Non Veg Pasta Butter Pan Bake",
      "order": 12
    },
    {
      "id": "cat_veg_sandwiches",
      "name": "Veg Gilled Sandwiches",
      "order": 13
    },
    {
      "id": "cat_nonveg_sandwiches",
      "name": "Non Veg Grilled Sandwiches",
      "order": 14
    },
    {
      "id": "cat_crispy_saucy_chickens",
      "name": "Crispy Saucy Chickens",
      "order": 15
    },
    {
      "id": "cat_salads",
      "name": "Salads",
      "order": 16
    },
    {
      "id": "cat_dessert",
      "name": "Dessert",
      "order": 17
    },
    {
      "id": "cat_classic_shakes",
      "name": "Classic Shakes",
      "order": 18
    },
    {
      "id": "cat_cold_beverages",
      "name": "Cold Beverages",
      "order": 19
    },
    {
      "id": "cat_hot_beverages",
      "name": "Hot Beverages",
      "order": 20
    },
    {
      "id": "cat_mojito",
      "name": "Mojito",
      "order": 21
    },
    {
      "id": "cat_extras",
      "name": "Extra's",
      "order": 22
    }
  ],
  "items": [
    {
      "id": "item_cb_special_burger",
      "name": "Demo Special Burger",
      "categoryId": "cat_veg_burger",
      "price": 125,
      "shortCode": "CBSB",
      "isVeg": true,
      "description": "Signature Demo Bill burger with seasoned patty and fresh veggies",
      "inStock": true,
      "variants": null,
      "addons": []
    },
    {
      "id": "gb_1",
      "name": "Cheesy Garlic Breads",
      "categoryId": "cat_garlic_breads",
      "isVeg": true,
      "shortCode": "CGB",
      "price": 99,
      "description": "Fresh dough garlic bread topped with rich melted mozzarella",
      "inStock": true,
      "stripeColor": "blue"
    },
    {
      "id": "gb_2",
      "name": "Chicken Garlic Breads",
      "categoryId": "cat_garlic_breads",
      "isVeg": false,
      "shortCode": "CKGB",
      "price": 149,
      "description": "Steam Chicken, Onion, Capsicum, Jalapeno, Olives, Red Bell Pepper",
      "inStock": true,
      "stripeColor": "pink"
    },
    {
      "id": "gb_3",
      "name": "Exotic Garlic Breads",
      "categoryId": "cat_garlic_breads",
      "isVeg": true,
      "shortCode": "EGB",
      "price": 120,
      "description": "Onion, Capsicum, Jalapeno, Olives, Red Bell Pepper",
      "inStock": true,
      "stripeColor": "green"
    },
    {
      "id": "gb_4",
      "name": "Stuffed Garlic Breads",
      "categoryId": "cat_garlic_breads",
      "isVeg": true,
      "shortCode": "SGB",
      "price": 139,
      "description": "Stuffed with fresh sweet corn, jalapenos & melted cheese",
      "inStock": true,
      "stripeColor": "blue"
    },
    {
      "id": "svp_1",
      "name": "Double Cheese Margherita Pizza",
      "categoryId": "cat_simply_veg_pizza",
      "isVeg": true,
      "shortCode": "DCM",
      "price": 169,
      "variants": [
        {
          "name": "Regular",
          "price": 169
        },
        {
          "name": "Medium",
          "price": 280
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Classic cheese delight with double mozzarella cheese",
      "inStock": true
    },
    {
      "id": "svp_2",
      "name": "Veggie Treat Pizza",
      "categoryId": "cat_simply_veg_pizza",
      "isVeg": true,
      "shortCode": "VTP",
      "price": 169,
      "variants": [
        {
          "name": "Regular",
          "price": 169
        },
        {
          "name": "Medium",
          "price": 280
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Fresh Mushroom, Red Onion, Capsicum",
      "inStock": true
    },
    {
      "id": "svp_3",
      "name": "Delight Veggie Pizza",
      "categoryId": "cat_simply_veg_pizza",
      "isVeg": true,
      "shortCode": "DVP",
      "price": 169,
      "variants": [
        {
          "name": "Regular",
          "price": 169
        },
        {
          "name": "Medium",
          "price": 280
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Fresh Mushroom, Red Onion, Golden Corn",
      "inStock": true
    },
    {
      "id": "pvp_1",
      "name": "Tandoori Paneer Pizza",
      "categoryId": "cat_premium_veg_pizza",
      "isVeg": true,
      "shortCode": "TPP",
      "price": 175,
      "variants": [
        {
          "name": "Regular",
          "price": 175
        },
        {
          "name": "Medium",
          "price": 320
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Fresh Paneer, Tandoori Dip, Capsicum, Red Onion, Red Paprika",
      "inStock": true
    },
    {
      "id": "pvp_2",
      "name": "Farm Fresh Pizza",
      "categoryId": "cat_premium_veg_pizza",
      "isVeg": true,
      "shortCode": "FFP",
      "price": 175,
      "variants": [
        {
          "name": "Regular",
          "price": 175
        },
        {
          "name": "Medium",
          "price": 320
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Fresh Mushroom, Golden Corn, Red Paprika, Jalapeno",
      "inStock": true
    },
    {
      "id": "pvp_3",
      "name": "Hot Pepper Passion Pizza",
      "categoryId": "cat_premium_veg_pizza",
      "isVeg": true,
      "shortCode": "HPP",
      "price": 175,
      "variants": [
        {
          "name": "Regular",
          "price": 175
        },
        {
          "name": "Medium",
          "price": 320
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Yellow Bell Pepper, Red Paprika, Red Onion, Capsicum, Jalapeno, Chipotle Dip",
      "inStock": true
    },
    {
      "id": "pvp_4",
      "name": "Makhni Pizza",
      "categoryId": "cat_premium_veg_pizza",
      "isVeg": true,
      "shortCode": "MKP",
      "price": 175,
      "variants": [
        {
          "name": "Regular",
          "price": 175
        },
        {
          "name": "Medium",
          "price": 320
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Makhni Dip, Red Onion, Capsicum, Fresh Paneer, Golden Corn",
      "inStock": true
    },
    {
      "id": "pvp_5",
      "name": "Achari Pizza",
      "categoryId": "cat_premium_veg_pizza",
      "isVeg": true,
      "shortCode": "ACP",
      "price": 175,
      "variants": [
        {
          "name": "Regular",
          "price": 175
        },
        {
          "name": "Medium",
          "price": 320
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Zesty Dip, Capsicum, Jalapeno, Fresh Paneer, Onion",
      "inStock": true
    },
    {
      "id": "cbf_1",
      "name": "Veggie Loaded Pizza",
      "categoryId": "cat_video_favorites",
      "isVeg": true,
      "shortCode": "VLP",
      "price": 199,
      "variants": [
        {
          "name": "Regular",
          "price": 199
        },
        {
          "name": "Medium",
          "price": 399
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Black Olives, Onion, Capsicum, Fresh Mushroom, Tomato, Golden Corn, Fresh Paneer, Extra Cheese",
      "inStock": true
    },
    {
      "id": "cbf_2",
      "name": "Paneer Tikka Pizza",
      "categoryId": "cat_video_favorites",
      "isVeg": true,
      "shortCode": "PTP",
      "price": 199,
      "variants": [
        {
          "name": "Regular",
          "price": 199
        },
        {
          "name": "Medium",
          "price": 399
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Peri Peri Paneer, Tandoori Dip, Capsicum, Red Paprika, Onion, Yellow Bell Pepper, Extra Cheese",
      "inStock": true
    },
    {
      "id": "cbf_3",
      "name": "Mexican Spicy Pizza",
      "categoryId": "cat_video_favorites",
      "isVeg": true,
      "shortCode": "MSP",
      "price": 199,
      "variants": [
        {
          "name": "Regular",
          "price": 199
        },
        {
          "name": "Medium",
          "price": 399
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Jalapeno, Red Paprika, Capsicum, Chipotle Dip, Black Olives, Red Bell Pepper, Extra Cheese",
      "inStock": true
    },
    {
      "id": "cbf_4",
      "name": "Demo Choice Pizza",
      "categoryId": "cat_video_favorites",
      "isVeg": true,
      "shortCode": "CBCP",
      "price": 199,
      "variants": [
        {
          "name": "Regular",
          "price": 199
        },
        {
          "name": "Medium",
          "price": 399
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "DBL Paneer, Red Bell Pepper, Yellow Bell Pepper, Onion, Golden Corn, Jalapeno, Black Olives, Extra Cheese!",
      "inStock": true
    },
    {
      "id": "nvp_1",
      "name": "Chicken Delite Pizza",
      "categoryId": "cat_nonveg_pizza",
      "isVeg": false,
      "shortCode": "CDP",
      "price": 190,
      "variants": [
        {
          "name": "Regular",
          "price": 190
        },
        {
          "name": "Medium",
          "price": 380
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Steam Chicken, Onion, Capsicum, Jalapeno",
      "inStock": true
    },
    {
      "id": "nvp_2",
      "name": "Tandoori Chicken Pizza",
      "categoryId": "cat_nonveg_pizza",
      "isVeg": false,
      "shortCode": "TCP",
      "price": 220,
      "variants": [
        {
          "name": "Regular",
          "price": 220
        },
        {
          "name": "Medium",
          "price": 440
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Tandoori Dip, Hot Dip, Red Paprika, Butter Chicken, Capsicum, Onion",
      "inStock": true
    },
    {
      "id": "nvp_3",
      "name": "Mexican Chicken Pizza",
      "categoryId": "cat_nonveg_pizza",
      "isVeg": false,
      "shortCode": "MCP",
      "price": 230,
      "variants": [
        {
          "name": "Regular",
          "price": 230
        },
        {
          "name": "Medium",
          "price": 450
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Hot Chicken, Red Paprika, Jalapeno, Capsicum, Onion, Mushroom",
      "inStock": true
    },
    {
      "id": "nvp_4",
      "name": "Chicken Kabab Pizza",
      "categoryId": "cat_nonveg_pizza",
      "isVeg": false,
      "shortCode": "CKP",
      "price": 270,
      "variants": [
        {
          "name": "Regular",
          "price": 270
        },
        {
          "name": "Medium",
          "price": 520
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Chik Kabab, Onion, Capsicum, Olives, Mushroom, Red Paprika",
      "inStock": true
    },
    {
      "id": "nvp_5",
      "name": "All Chicken Pizza",
      "categoryId": "cat_nonveg_pizza",
      "isVeg": false,
      "shortCode": "ACPZ",
      "price": 290,
      "variants": [
        {
          "name": "Regular",
          "price": 290
        },
        {
          "name": "Medium",
          "price": 550
        }
      ],
      "addons": [
        {
          "id": "add_cheese",
          "name": "Extra Cheese",
          "price": 30,
          "mediumPrice": 50
        },
        {
          "id": "add_cheese_burst",
          "name": "Cheese Burst",
          "price": 40,
          "mediumPrice": 60
        },
        {
          "id": "add_dip",
          "name": "Special Dip",
          "price": 20,
          "mediumPrice": 20
        },
        {
          "id": "add_topping",
          "name": "Extra Topping",
          "price": 20,
          "mediumPrice": 20
        }
      ],
      "description": "Chik Salami, Seekh Kabab, Hot Chik, Steam Chik, Onion, Capsicum, Jalapeno",
      "inStock": true
    },
    {
      "id": "cv_1",
      "name": "French Fries",
      "categoryId": "cat_crispy_veg",
      "isVeg": true,
      "shortCode": "FF",
      "price": 80,
      "description": "Golden salted crisp french fries",
      "inStock": true
    },
    {
      "id": "cv_2",
      "name": "Peri-Peri Fries",
      "categoryId": "cat_crispy_veg",
      "isVeg": true,
      "shortCode": "PPF",
      "price": 90,
      "description": "Crispy fries tossed with spicy African peri-peri seasoning",
      "inStock": true
    },
    {
      "id": "cv_3",
      "name": "Cheese Loaded Fries",
      "categoryId": "cat_crispy_veg",
      "isVeg": true,
      "shortCode": "CLF",
      "price": 110,
      "description": "Hot fries smothered in creamy cheese sauce and herbs",
      "inStock": true
    },
    {
      "id": "cv_4",
      "name": "Chicken Loaded Fries",
      "categoryId": "cat_crispy_veg",
      "isVeg": false,
      "shortCode": "CKLF",
      "price": 140,
      "description": "Loaded with seasoned minced chicken, jalapenos & melted cheese",
      "inStock": true
    },
    {
      "id": "vb_1",
      "name": "Little Burger",
      "categoryId": "cat_veg_burger",
      "isVeg": true,
      "shortCode": "LB",
      "price": 50,
      "description": "Crisp vegetable patty with creamy mayo and lettuce",
      "inStock": true
    },
    {
      "id": "vb_2",
      "name": "Juicy Burger",
      "categoryId": "cat_veg_burger",
      "isVeg": true,
      "shortCode": "JB",
      "price": 70,
      "description": "Juicy spiced vegetable patty with cheese sauce",
      "inStock": true
    },
    {
      "id": "vb_3",
      "name": "Spicy Veg Burger",
      "categoryId": "cat_veg_burger",
      "isVeg": true,
      "shortCode": "SVB",
      "price": 80,
      "description": "Zesty patty topped with spicy sauce and jalapenos",
      "inStock": true
    },
    {
      "id": "vb_4",
      "name": "Crispy Paneer Burger",
      "categoryId": "cat_veg_burger",
      "isVeg": true,
      "shortCode": "CPB",
      "price": 95,
      "description": "Golden fried fresh paneer patty with signature dressing",
      "inStock": true
    },
    {
      "id": "vb_5",
      "name": "Maxican Paneer Burger",
      "categoryId": "cat_veg_burger",
      "isVeg": true,
      "shortCode": "MPB",
      "price": 99,
      "description": "Mexican spiced paneer with chipotle mayo and salsa",
      "inStock": true
    },
    {
      "id": "vb_6",
      "name": "Punch Bite Burger",
      "categoryId": "cat_veg_burger",
      "isVeg": true,
      "shortCode": "PBB",
      "price": 110,
      "description": "Double crunchy patty loaded with cheese and house relish",
      "inStock": true
    },
    {
      "id": "vb_7",
      "name": "Demo Classic Burger",
      "categoryId": "cat_veg_burger",
      "isVeg": true,
      "shortCode": "CBB",
      "price": 125,
      "description": "Chef's special double paneer supreme burger with signature sauce",
      "inStock": true
    },
    {
      "id": "nvb_1",
      "name": "Egg Burger",
      "categoryId": "cat_nonveg_burger",
      "isVeg": false,
      "shortCode": "EB",
      "price": 75,
      "description": "Double egg patty with fresh greens and herb dressing",
      "inStock": true
    },
    {
      "id": "nvb_2",
      "name": "CHK Crusty Burger",
      "categoryId": "cat_nonveg_burger",
      "isVeg": false,
      "shortCode": "CCB",
      "price": 130,
      "description": "Crusty golden chicken fillet burger with creamy sauce",
      "inStock": true
    },
    {
      "id": "nvb_3",
      "name": "Crispy CHK Burger",
      "categoryId": "cat_nonveg_burger",
      "isVeg": false,
      "shortCode": "CRCB",
      "price": 130,
      "description": "Extra crispy chicken patty burger with coleslaw and pickles",
      "inStock": true
    },
    {
      "id": "nvb_4",
      "name": "Grilled CHK Burger",
      "categoryId": "cat_nonveg_burger",
      "isVeg": false,
      "shortCode": "GCB",
      "price": 135,
      "description": "Juicy flame grilled chicken breast burger with herb mayo",
      "inStock": true
    },
    {
      "id": "nvb_5",
      "name": "Seekh Kebab Burger",
      "categoryId": "cat_nonveg_burger",
      "isVeg": false,
      "shortCode": "SKB",
      "price": 125,
      "description": "Tender chicken seekh kebab patty with mint mayo and onions",
      "inStock": true
    },
    {
      "id": "vw_1",
      "name": "Veg Wrap",
      "categoryId": "cat_veggie_wrap",
      "isVeg": true,
      "shortCode": "VW",
      "price": 100,
      "description": "Fresh vegetables with house dressing rolled in soft tortilla",
      "inStock": true
    },
    {
      "id": "vw_2",
      "name": "Crispy Paneer Wrap",
      "categoryId": "cat_veggie_wrap",
      "isVeg": true,
      "shortCode": "CPW",
      "price": 120,
      "description": "Crispy paneer strips with crisp lettuce and tandoori dip",
      "inStock": true
    },
    {
      "id": "vw_3",
      "name": "Mexican Tortilla Wrap",
      "categoryId": "cat_veggie_wrap",
      "isVeg": true,
      "shortCode": "MTW",
      "price": 125,
      "description": "Spiced beans, corn, peppers and spicy cheese wrapped warm",
      "inStock": true
    },
    {
      "id": "nvw_1",
      "name": "Egg Wrap",
      "categoryId": "cat_nonveg_wrap",
      "isVeg": false,
      "shortCode": "EW",
      "price": 99,
      "description": "Spiced egg omelette wrap with onions and pepper relish",
      "inStock": true
    },
    {
      "id": "nvw_2",
      "name": "Chicken Crust Wrap",
      "categoryId": "cat_nonveg_wrap",
      "isVeg": false,
      "shortCode": "CKCW",
      "price": 130,
      "description": "Crusty chicken strips with garlic dip in toasted roll",
      "inStock": true
    },
    {
      "id": "nvw_3",
      "name": "Crispy Chicken Wrap",
      "categoryId": "cat_nonveg_wrap",
      "isVeg": false,
      "shortCode": "CCW",
      "price": 149,
      "description": "Crispy fried chicken breast, chipotle dip and crunchy greens",
      "inStock": true
    },
    {
      "id": "nvw_4",
      "name": "Grilled CHK Wrap",
      "categoryId": "cat_nonveg_wrap",
      "isVeg": false,
      "shortCode": "GCW",
      "price": 149,
      "description": "Herb grilled chicken strips, capsicum and mayo wrapped tight",
      "inStock": true
    },
    {
      "id": "nvw_5",
      "name": "Chicken Kebab Wrap",
      "categoryId": "cat_nonveg_wrap",
      "isVeg": false,
      "shortCode": "CKW",
      "price": 155,
      "description": "Smoky chicken kebab with mint chutney and pickled onions",
      "inStock": true
    },
    {
      "id": "vp_1",
      "name": "White Sauce Pasta",
      "categoryId": "cat_veg_pasta",
      "isVeg": true,
      "shortCode": "WSP",
      "price": 139,
      "description": "Creamy Alfredo sauce with sweet corn, broccoli and herbs",
      "inStock": true
    },
    {
      "id": "vp_2",
      "name": "Red Sauce Pasta",
      "categoryId": "cat_veg_pasta",
      "isVeg": true,
      "shortCode": "RSP",
      "price": 149,
      "description": "Tangy Italian arrabbiata tomato sauce with bell peppers",
      "inStock": true
    },
    {
      "id": "vp_3",
      "name": "Mix Sauce Pasta",
      "categoryId": "cat_veg_pasta",
      "isVeg": true,
      "shortCode": "MSP_P",
      "price": 149,
      "description": "Pink sauce pasta — blend of rich cream and tangy tomato sauce",
      "inStock": true
    },
    {
      "id": "vp_4",
      "name": "Tandoori Pasta",
      "categoryId": "cat_veg_pasta",
      "isVeg": true,
      "shortCode": "TDP",
      "price": 149,
      "description": "Indian style tandoori spiced creamy pan bake pasta",
      "inStock": true
    },
    {
      "id": "vp_5",
      "name": "Makhni Pasta",
      "categoryId": "cat_veg_pasta",
      "isVeg": true,
      "shortCode": "MKP_P",
      "price": 149,
      "description": "Rich buttery makhni sauce penne with paneer cubes",
      "inStock": true
    },
    {
      "id": "nvp_p1",
      "name": "White Chicken Pasta",
      "categoryId": "cat_nonveg_pasta",
      "isVeg": false,
      "shortCode": "WCP",
      "price": 169,
      "description": "Creamy Alfredo pasta loaded with tender shredded chicken",
      "inStock": true
    },
    {
      "id": "nvp_p2",
      "name": "Red Chicken Pasta",
      "categoryId": "cat_nonveg_pasta",
      "isVeg": false,
      "shortCode": "RCP",
      "price": 169,
      "description": "Spicy arrabbiata sauce with roasted chicken chunks and olives",
      "inStock": true
    },
    {
      "id": "nvp_p3",
      "name": "Tandoori Chicken Pasta",
      "categoryId": "cat_nonveg_pasta",
      "isVeg": false,
      "shortCode": "TCP_P",
      "price": 169,
      "description": "Tandoori chicken pieces in creamy spiced fusion sauce",
      "inStock": true
    },
    {
      "id": "nvp_p4",
      "name": "Makhni Chicken Pasta",
      "categoryId": "cat_nonveg_pasta",
      "isVeg": false,
      "shortCode": "MCP_P",
      "price": 169,
      "description": "Butter chicken makhni reduction with penne and herbs",
      "inStock": true
    },
    {
      "id": "vs_1",
      "name": "Veg Sandwich",
      "categoryId": "cat_veg_sandwiches",
      "isVeg": true,
      "shortCode": "VS",
      "price": 90,
      "description": "Fresh cucumber, tomato, onion and green chutney grilled golden",
      "inStock": true
    },
    {
      "id": "vs_2",
      "name": "Cheesy Corn Sandwich",
      "categoryId": "cat_veg_sandwiches",
      "isVeg": true,
      "shortCode": "CCS",
      "price": 99,
      "description": "Sweet golden corn and melted mozzarella grilled in butter",
      "inStock": true
    },
    {
      "id": "vs_3",
      "name": "Paneer Tikka Sandwich",
      "categoryId": "cat_veg_sandwiches",
      "isVeg": true,
      "shortCode": "PTS",
      "price": 145,
      "description": "Marinated paneer cubes, capsicum and spicy tandoori spread",
      "inStock": true
    },
    {
      "id": "vs_4",
      "name": "Mexican Sandwich",
      "categoryId": "cat_veg_sandwiches",
      "isVeg": true,
      "shortCode": "MS",
      "price": 155,
      "description": "Mexican corn, jalapeno, chipotle dip and cheese grilled crisp",
      "inStock": true
    },
    {
      "id": "nvs_1",
      "name": "Gym Protein Sandwich",
      "categoryId": "cat_nonveg_sandwiches",
      "isVeg": false,
      "shortCode": "GPS",
      "price": 135,
      "description": "High protein boiled egg whites & steamed chicken sandwich",
      "inStock": true
    },
    {
      "id": "nvs_2",
      "name": "Chicken Seekh Salami Sandwich",
      "categoryId": "cat_nonveg_sandwiches",
      "isVeg": false,
      "shortCode": "CSSS",
      "price": 150,
      "description": "Sliced chicken seekh kebab, chicken salami and spiced mayo",
      "inStock": true
    },
    {
      "id": "nvs_3",
      "name": "Saucy Mexican Sandwich",
      "categoryId": "cat_nonveg_sandwiches",
      "isVeg": false,
      "shortCode": "SMS",
      "price": 150,
      "description": "Mexican shredded chicken, jalapenos and hot cheese sauce",
      "inStock": true
    },
    {
      "id": "nvs_4",
      "name": "Fiery Chicken Sandwich",
      "categoryId": "cat_nonveg_sandwiches",
      "isVeg": false,
      "shortCode": "FCS",
      "price": 155,
      "description": "Hot fiery chicken chunks with red paprika and chili dressing",
      "inStock": true
    },
    {
      "id": "csc_1",
      "name": "Steam Gym Chicken",
      "categoryId": "cat_crispy_saucy_chickens",
      "isVeg": false,
      "shortCode": "SGC",
      "price": 149,
      "description": "Healthy steamed herb chicken breast, salt & pepper",
      "inStock": true
    },
    {
      "id": "csc_2",
      "name": "Chicken Wings",
      "categoryId": "cat_crispy_saucy_chickens",
      "isVeg": false,
      "shortCode": "CW",
      "price": 150,
      "variants": [
        {
          "name": "Regular",
          "price": 150
        },
        {
          "name": "Peri Peri",
          "price": 160
        }
      ],
      "description": "Crispy fried chicken wings with dip",
      "inStock": true
    },
    {
      "id": "csc_3",
      "name": "Chicken Pop Corn",
      "categoryId": "cat_crispy_saucy_chickens",
      "isVeg": false,
      "shortCode": "CPC",
      "price": 190,
      "variants": [
        {
          "name": "Regular",
          "price": 190
        },
        {
          "name": "Peri Peri",
          "price": 199
        }
      ],
      "description": "Bite-sized crunchy chicken nuggets",
      "inStock": true
    },
    {
      "id": "csc_4",
      "name": "Crispy Chicken Stripes",
      "categoryId": "cat_crispy_saucy_chickens",
      "isVeg": false,
      "shortCode": "CCS_STR",
      "price": 195,
      "variants": [
        {
          "name": "Regular",
          "price": 195
        },
        {
          "name": "Peri Peri",
          "price": 205
        }
      ],
      "description": "Boneless tender chicken strips, crumb fried golden",
      "inStock": true
    },
    {
      "id": "csc_5",
      "name": "Honey Chilly Pops",
      "categoryId": "cat_crispy_saucy_chickens",
      "isVeg": false,
      "shortCode": "HCP",
      "price": 199,
      "description": "Crispy chicken pops tossed in honey chili glaze & sesame",
      "inStock": true
    },
    {
      "id": "csc_6",
      "name": "Crispy Butter Chicken",
      "categoryId": "cat_crispy_saucy_chickens",
      "isVeg": false,
      "shortCode": "CBC_CH",
      "price": 199,
      "description": "Crispy chicken pops tossed in aromatic buttery makhni gravy",
      "inStock": true
    },
    {
      "id": "sld_1",
      "name": "Paneer Protien Dite",
      "categoryId": "cat_salads",
      "isVeg": true,
      "shortCode": "PPD",
      "price": 149,
      "description": "Fresh paneer cubes with steamed corn, cucumber and lime mint dressing",
      "inStock": true
    },
    {
      "id": "sld_2",
      "name": "Paneer Crunch Salad",
      "categoryId": "cat_salads",
      "isVeg": true,
      "shortCode": "PCS",
      "price": 135,
      "description": "Crispy pan seared paneer, lettuce, bell peppers and herb vinaigrette",
      "inStock": true
    },
    {
      "id": "sld_3",
      "name": "Veg Crunch Salad",
      "categoryId": "cat_salads",
      "isVeg": true,
      "shortCode": "VCS",
      "price": 120,
      "description": "Garden fresh crunchy salad with lemon olive oil dressing",
      "inStock": true
    },
    {
      "id": "sld_4",
      "name": "Chicken Pop Corn Salad",
      "categoryId": "cat_salads",
      "isVeg": false,
      "shortCode": "CPCS",
      "price": 190,
      "description": "Crispy popcorn chicken over garden salad greens with ranch dressing",
      "inStock": true
    },
    {
      "id": "sld_5",
      "name": "Chicken Kebab Salami Salad",
      "categoryId": "cat_salads",
      "isVeg": false,
      "shortCode": "CKSS",
      "price": 160,
      "description": "Chicken seekh kebab, chicken salami and crisp vegetables",
      "inStock": true
    },
    {
      "id": "sld_6",
      "name": "Chicken Protien Dite",
      "categoryId": "cat_salads",
      "isVeg": false,
      "shortCode": "CPD",
      "price": 149,
      "description": "Steamed chicken breast with boiled eggs, cucumber and green dressing",
      "inStock": true
    },
    {
      "id": "dst_1",
      "name": "Choco Lawa",
      "categoryId": "cat_dessert",
      "isVeg": true,
      "shortCode": "CL",
      "price": 85,
      "description": "Warm chocolate lava cake with gooey molten molten chocolate center",
      "inStock": true
    },
    {
      "id": "dst_2",
      "name": "Choco Vanilla Ice Cream",
      "categoryId": "cat_dessert",
      "isVeg": true,
      "shortCode": "CVIC",
      "price": 60,
      "description": "Rich vanilla ice cream scoop drizzled with hot fudge chocolate sauce",
      "inStock": true
    },
    {
      "id": "dst_3",
      "name": "Choco Brownie",
      "categoryId": "cat_dessert",
      "isVeg": true,
      "shortCode": "CB_DST",
      "price": 90,
      "description": "Gooey rich walnut chocolate brownie served warm",
      "inStock": true
    },
    {
      "id": "csh_1",
      "name": "Very Bery Oreo Shakes",
      "categoryId": "cat_classic_shakes",
      "isVeg": true,
      "shortCode": "VBOS",
      "price": 120,
      "description": "Crushed Oreo cookies blended with berry compote and ice cream",
      "inStock": true
    },
    {
      "id": "csh_2",
      "name": "Kitkat Shakes",
      "categoryId": "cat_classic_shakes",
      "isVeg": true,
      "shortCode": "KKS",
      "price": 115,
      "description": "Crisp KitKat chocolate wafer thick shake with whipped cream",
      "inStock": true
    },
    {
      "id": "csh_3",
      "name": "Vanilla Shakes",
      "categoryId": "cat_classic_shakes",
      "isVeg": true,
      "shortCode": "VSK",
      "price": 90,
      "description": "Classic creamy Madagascar vanilla thick shake",
      "inStock": true
    },
    {
      "id": "csh_4",
      "name": "Strawberry Shakes",
      "categoryId": "cat_classic_shakes",
      "isVeg": true,
      "shortCode": "SSK",
      "price": 99,
      "description": "Luscious strawberry thick shake made with strawberry coulis",
      "inStock": true
    },
    {
      "id": "csh_5",
      "name": "Butter Scotch Shakes",
      "categoryId": "cat_classic_shakes",
      "isVeg": true,
      "shortCode": "BSS",
      "price": 99,
      "description": "Caramel butterscotch shake with crunchy praline bits",
      "inStock": true
    },
    {
      "id": "csh_6",
      "name": "Black Current",
      "categoryId": "cat_classic_shakes",
      "isVeg": true,
      "shortCode": "BCS",
      "price": 99,
      "description": "Tangy sweet blackcurrant milkshake",
      "inStock": true
    },
    {
      "id": "cb_bev1",
      "name": "Iced Coffee",
      "categoryId": "cat_cold_beverages",
      "isVeg": true,
      "shortCode": "IC",
      "price": 120,
      "variants": [
        {
          "name": "Regular",
          "price": 120
        },
        {
          "name": "Medium",
          "price": 169
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Chilled freshly brewed espresso with milk over ice",
      "inStock": true
    },
    {
      "id": "cb_bev2",
      "name": "Iced Mocha",
      "categoryId": "cat_cold_beverages",
      "isVeg": true,
      "shortCode": "IM",
      "price": 140,
      "variants": [
        {
          "name": "Regular",
          "price": 140
        },
        {
          "name": "Medium",
          "price": 189
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Espresso, dark chocolate syrup and cold milk over ice",
      "inStock": true
    },
    {
      "id": "cb_bev3",
      "name": "Iced Vanilla Latte",
      "categoryId": "cat_cold_beverages",
      "isVeg": true,
      "shortCode": "IVL",
      "price": 149,
      "variants": [
        {
          "name": "Regular",
          "price": 149
        },
        {
          "name": "Medium",
          "price": 199
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Espresso, sweet vanilla bean syrup and chilled milk",
      "inStock": true
    },
    {
      "id": "cb_bev4",
      "name": "Demo Cold Frappe",
      "categoryId": "cat_cold_beverages",
      "isVeg": true,
      "shortCode": "CBF",
      "price": 159,
      "variants": [
        {
          "name": "Regular",
          "price": 159
        },
        {
          "name": "Medium",
          "price": 199
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Signature blended coffee frappe topped with whipped foam",
      "inStock": true
    },
    {
      "id": "cb_bev5",
      "name": "Chipchocolate",
      "categoryId": "cat_cold_beverages",
      "isVeg": true,
      "shortCode": "CCF",
      "price": 160,
      "variants": [
        {
          "name": "Regular",
          "price": 160
        },
        {
          "name": "Medium",
          "price": 199
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Rich chocolate frappe blended with chocolate chips",
      "inStock": true
    },
    {
      "id": "cb_bev6",
      "name": "Very Bery Frappe",
      "categoryId": "cat_cold_beverages",
      "isVeg": true,
      "shortCode": "VBF",
      "price": 149,
      "variants": [
        {
          "name": "Regular",
          "price": 149
        },
        {
          "name": "Medium",
          "price": 199
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Blended forest berries with creamy frappe base",
      "inStock": true
    },
    {
      "id": "cb_bev7",
      "name": "Browine Frappe",
      "categoryId": "cat_cold_beverages",
      "isVeg": true,
      "shortCode": "BRF",
      "price": 170,
      "variants": [
        {
          "name": "Regular",
          "price": 170
        },
        {
          "name": "Medium",
          "price": 210
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Blended chocolate brownie chunk frappe with cocoa drizzle",
      "inStock": true
    },
    {
      "id": "cb_bev8",
      "name": "Twisty Mango Frappe",
      "categoryId": "cat_cold_beverages",
      "isVeg": true,
      "shortCode": "TMF",
      "price": 170,
      "variants": [
        {
          "name": "Regular",
          "price": 170
        },
        {
          "name": "Medium",
          "price": 210
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Alphonso mango pulp blended with vanilla ice cream",
      "inStock": true
    },
    {
      "id": "hb_1",
      "name": "Cappucino",
      "categoryId": "cat_hot_beverages",
      "isVeg": true,
      "shortCode": "CAP",
      "price": 133,
      "variants": [
        {
          "name": "Regular",
          "price": 133
        },
        {
          "name": "Medium",
          "price": 170
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Equal parts dark espresso, steamed milk and velvety foam",
      "inStock": true
    },
    {
      "id": "hb_2",
      "name": "Espresso",
      "categoryId": "cat_hot_beverages",
      "isVeg": true,
      "shortCode": "ESP",
      "price": 70,
      "variants": [
        {
          "name": "Regular",
          "price": 70
        },
        {
          "name": "Medium",
          "price": 99
        }
      ],
      "description": "Intense aromatic shot of single origin Arabica coffee",
      "inStock": true
    },
    {
      "id": "hb_3",
      "name": "Americano",
      "categoryId": "cat_hot_beverages",
      "isVeg": true,
      "shortCode": "AME",
      "price": 75,
      "variants": [
        {
          "name": "Regular",
          "price": 75
        },
        {
          "name": "Medium",
          "price": 105
        }
      ],
      "description": "Hot water poured over a double shot of dark espresso",
      "inStock": true
    },
    {
      "id": "hb_4",
      "name": "Café Latte",
      "categoryId": "cat_hot_beverages",
      "isVeg": true,
      "shortCode": "LAT",
      "price": 140,
      "variants": [
        {
          "name": "Regular",
          "price": 140
        },
        {
          "name": "Medium",
          "price": 180
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Smooth rich espresso with silky steamed milk and thin foam",
      "inStock": true
    },
    {
      "id": "hb_5",
      "name": "Flat White",
      "categoryId": "cat_hot_beverages",
      "isVeg": true,
      "shortCode": "FLW",
      "price": 140,
      "variants": [
        {
          "name": "Regular",
          "price": 140
        },
        {
          "name": "Medium",
          "price": 180
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Double ristretto with micro-foamed hot whole milk",
      "inStock": true
    },
    {
      "id": "hb_6",
      "name": "Café Mocha",
      "categoryId": "cat_hot_beverages",
      "isVeg": true,
      "shortCode": "MOC",
      "price": 150,
      "variants": [
        {
          "name": "Regular",
          "price": 150
        },
        {
          "name": "Medium",
          "price": 190
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Rich espresso, gourmet cocoa and steamed milk with dark dusting",
      "inStock": true
    },
    {
      "id": "hb_7",
      "name": "Caramel Macchito",
      "categoryId": "cat_hot_beverages",
      "isVeg": true,
      "shortCode": "CMM",
      "price": 150,
      "variants": [
        {
          "name": "Regular",
          "price": 150
        },
        {
          "name": "Medium",
          "price": 190
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Vanilla flavored steamed milk marked with espresso & caramel sauce",
      "inStock": true
    },
    {
      "id": "hb_8",
      "name": "Vanila Affogato",
      "categoryId": "cat_hot_beverages",
      "isVeg": true,
      "shortCode": "VAF",
      "price": 135,
      "variants": [
        {
          "name": "Regular",
          "price": 135
        },
        {
          "name": "Medium",
          "price": 179
        }
      ],
      "description": "Scoop of premium vanilla ice cream drowned in hot espresso",
      "inStock": true
    },
    {
      "id": "hb_9",
      "name": "Hot Chocolate",
      "categoryId": "cat_hot_beverages",
      "isVeg": true,
      "shortCode": "HCH",
      "price": 150,
      "variants": [
        {
          "name": "Regular",
          "price": 150
        },
        {
          "name": "Medium",
          "price": 190
        }
      ],
      "addons": [
        {
          "id": "add_flavor_shot",
          "name": "Flavor Shot / Add-on",
          "price": 40,
          "mediumPrice": 50
        },
        {
          "id": "add_whipped_cream",
          "name": "Whipped Cream",
          "price": 30,
          "mediumPrice": 30
        }
      ],
      "description": "Pure melted chocolate whisked with warm creamy milk",
      "inStock": true
    },
    {
      "id": "moj_1",
      "name": "Spicy Pineapple Mojito",
      "categoryId": "cat_mojito",
      "isVeg": true,
      "shortCode": "SPM",
      "price": 99,
      "description": "Pineapple juice muddled with mint, jalapenos, lime and soda",
      "inStock": true
    },
    {
      "id": "moj_2",
      "name": "Red Wine Mojito",
      "categoryId": "cat_mojito",
      "isVeg": true,
      "shortCode": "RWM",
      "price": 90,
      "description": "Non-alcoholic red grape shrub muddled with mint & fresh lime",
      "inStock": true
    },
    {
      "id": "moj_3",
      "name": "Mint Mojito",
      "categoryId": "cat_mojito",
      "isVeg": true,
      "shortCode": "MMJ",
      "price": 90,
      "description": "Classic virgin mojito with fresh garden mint, lime & bubbly soda",
      "inStock": true
    },
    {
      "id": "moj_4",
      "name": "Peach Ice Tea",
      "categoryId": "cat_mojito",
      "isVeg": true,
      "shortCode": "PIT",
      "price": 90,
      "description": "Chilled Assam black tea infused with sweet peach essence",
      "inStock": true
    },
    {
      "id": "moj_5",
      "name": "Berry Mojito",
      "categoryId": "cat_mojito",
      "isVeg": true,
      "shortCode": "BMJ",
      "price": 90,
      "description": "Muddled fresh strawberries, blueberries, mint and crushed ice",
      "inStock": true
    },
    {
      "id": "moj_6",
      "name": "Lemon Ice Tea",
      "categoryId": "cat_mojito",
      "isVeg": true,
      "shortCode": "LIT",
      "price": 90,
      "description": "Refreshing iced black tea with fresh lemon slices and mint",
      "inStock": true
    },
    {
      "id": "ext_1",
      "name": "Coke Can",
      "categoryId": "cat_extras",
      "isVeg": true,
      "shortCode": "CC",
      "price": 38,
      "description": "Chilled 300ml Coca-Cola Can",
      "inStock": true
    },
    {
      "id": "ext_2",
      "name": "Water Bottle",
      "categoryId": "cat_extras",
      "isVeg": true,
      "shortCode": "WB",
      "price": 20,
      "description": "Packaged mineral drinking water 500ml",
      "inStock": true
    },
    {
      "id": "ext_3",
      "name": "Packing Charge",
      "categoryId": "cat_extras",
      "isVeg": true,
      "shortCode": "PC",
      "price": 15,
      "description": "Eco-friendly food packaging container",
      "inStock": true
    },
    {
      "id": "ext_4",
      "name": "Packing Charge Coffee",
      "categoryId": "cat_extras",
      "isVeg": true,
      "shortCode": "PCC",
      "price": 10,
      "description": "Insulated leakproof hot/cold coffee cup with lid & sleeve",
      "inStock": true
    },
    {
      "id": "ext_5",
      "name": "Packing Charge Pizza",
      "categoryId": "cat_extras",
      "isVeg": true,
      "shortCode": "PCP",
      "price": 20,
      "description": "Corrugated thermal pizza delivery box",
      "inStock": true
    },
    {
      "id": "ext_6",
      "name": "Open Item",
      "categoryId": "cat_extras",
      "isVeg": true,
      "shortCode": "OPEN",
      "price": 1,
      "description": "Custom special request item (Default ₹1)",
      "inStock": true
    },
    {
      "id": "item_hot_paper_pession",
      "name": "HOT PAPER PESSION",
      "categoryId": "cat_extra",
      "price": 1,
      "shortCode": "HPP",
      "isVeg": true,
      "description": "Hot Paper Pack",
      "inStock": true,
      "variants": null,
      "addons": []
    }
  ],
  "tables": [
    {
      "id": "T-1",
      "name": "Table 1",
      "floor": "Ground Floor",
      "capacity": 2,
      "status": "vacant",
      "currentOrder": null
    },
    {
      "id": "T-2",
      "name": "Table 2",
      "floor": "Ground Floor",
      "capacity": 4,
      "status": "occupied",
      "currentOrder": {
        "billNo": "CB-1042",
        "amount": 318,
        "pax": 2,
        "time": "20 mins ago"
      }
    },
    {
      "id": "T-3",
      "name": "Table 3",
      "floor": "Ground Floor",
      "capacity": 4,
      "status": "vacant",
      "currentOrder": null
    },
    {
      "id": "T-4",
      "name": "Table 4",
      "floor": "Ground Floor",
      "capacity": 6,
      "status": "billed",
      "currentOrder": {
        "billNo": "CB-1041",
        "amount": 569,
        "pax": 4,
        "time": "5 mins ago"
      }
    },
    {
      "id": "T-5",
      "name": "Table 5",
      "floor": "Ground Floor",
      "capacity": 2,
      "status": "vacant",
      "currentOrder": null
    },
    {
      "id": "T-6",
      "name": "Table 6",
      "floor": "Ground Floor",
      "capacity": 4,
      "status": "vacant",
      "currentOrder": null
    },
    {
      "id": "T-7",
      "name": "Table 7",
      "floor": "1st Floor",
      "capacity": 4,
      "status": "vacant",
      "currentOrder": null
    },
    {
      "id": "T-8",
      "name": "Table 8",
      "floor": "1st Floor",
      "capacity": 6,
      "status": "occupied",
      "currentOrder": {
        "billNo": "CB-1040",
        "amount": 840,
        "pax": 5,
        "time": "35 mins ago"
      }
    },
    {
      "id": "T-9",
      "name": "Table 9",
      "floor": "1st Floor",
      "capacity": 2,
      "status": "vacant",
      "currentOrder": null
    },
    {
      "id": "T-10",
      "name": "Table 10",
      "floor": "1st Floor",
      "capacity": 8,
      "status": "vacant",
      "currentOrder": null
    }
  ],
  "heldBills": [],
  "orders": [
    {
      "id": "DB-1001",
      "billNo": "1001",
      "kotNo": "101",
      "orderType": "dine-in",
      "table": "2",
      "createdAt": "2026-12-28T06:55:00.000Z",
      "cashier": "biller",
      "paymentMode": "Cash",
      "isPaid": true,
      "status": "completed",
      "customer": {
        "name": "Demo Guest 1",
        "phone": "9000000001"
      },
      "items": [
        {
          "id": "item_demo_1",
          "name": "Demo Special Burger",
          "categoryId": "cat_4",
          "price": 125,
          "qty": 2,
          "isVeg": true
        },
        {
          "id": "item_demo_2",
          "name": "Peri-Peri Fries",
          "categoryId": "cat_8",
          "price": 90,
          "qty": 1,
          "isVeg": true
        }
      ],
      "subtotal": 340,
      "cgst": 8.5,
      "sgst": 8.5,
      "total": 357
    },
    {
      "id": "DB-1002",
      "billNo": "1002",
      "kotNo": "102",
      "orderType": "delivery",
      "table": "",
      "createdAt": "2026-12-28T08:55:00.000Z",
      "cashier": "biller",
      "paymentMode": "UPI",
      "isPaid": true,
      "status": "completed",
      "customer": {
        "name": "Demo Guest 2",
        "phone": "9000000002"
      },
      "items": [
        {
          "id": "item_demo_3",
          "name": "Demo Choice Pizza",
          "categoryId": "cat_3",
          "price": 320,
          "qty": 1,
          "isVeg": true
        },
        {
          "id": "item_demo_4",
          "name": "Demo Cold Frappe",
          "categoryId": "cat_11",
          "price": 140,
          "qty": 1,
          "isVeg": true
        }
      ],
      "subtotal": 460,
      "cgst": 11.5,
      "sgst": 11.5,
      "total": 498
    },
    {
      "id": "DB-1003",
      "billNo": "1003",
      "kotNo": "103",
      "orderType": "pick-up",
      "table": "",
      "createdAt": "2026-12-27T12:55:00.000Z",
      "cashier": "biller",
      "paymentMode": "Card",
      "isPaid": true,
      "status": "completed",
      "customer": {
        "name": "Demo Guest 3",
        "phone": "9000000003"
      },
      "items": [
        {
          "id": "item_demo_5",
          "name": "Demo Classic Burger",
          "categoryId": "cat_4",
          "price": 110,
          "qty": 2,
          "isVeg": true
        }
      ],
      "subtotal": 220,
      "cgst": 5.5,
      "sgst": 5.5,
      "total": 246
    },
    {
      "id": "DB-1004",
      "billNo": "1004",
      "kotNo": "104",
      "orderType": "dine-in",
      "table": "4",
      "createdAt": "2026-12-25T14:55:00.000Z",
      "cashier": "biller",
      "paymentMode": "UPI",
      "isPaid": true,
      "status": "completed",
      "customer": {
        "name": "Demo Guest 4",
        "phone": "9000000004"
      },
      "items": [
        {
          "id": "item_demo_6",
          "name": "Veggie Loaded Pizza",
          "categoryId": "cat_3",
          "price": 290,
          "qty": 1,
          "isVeg": true
        },
        {
          "id": "item_demo_7",
          "name": "Cheesy Garlic Breads",
          "categoryId": "cat_1",
          "price": 99,
          "qty": 1,
          "isVeg": true
        }
      ],
      "subtotal": 389,
      "cgst": 9.73,
      "sgst": 9.73,
      "total": 408
    }
  ],
  "kots": [
    {
      "id": "KOT-1",
      "kotNo": "1",
      "table": "Table 1",
      "orderType": "dine-in",
      "pax": 1,
      "items": [
        {
          "name": "Veggie Loaded Pizza (Medium)",
          "qty": 2,
          "isVeg": true,
          "notes": ""
        }
      ],
      "notes": "",
      "status": "cooking",
      "createdAt": "2026-12-21T06:29:32.580Z"
    },
    {
      "id": "KOT-2",
      "kotNo": "2",
      "table": "Table 1",
      "orderType": "dine-in",
      "pax": 1,
      "items": [
        {
          "name": "Stuffed Garlic Breads",
          "qty": 1,
          "isVeg": true,
          "notes": ""
        },
        {
          "name": "Exotic Garlic Breads",
          "qty": 1,
          "isVeg": true,
          "notes": ""
        }
      ],
      "notes": "",
      "status": "cooking",
      "createdAt": "2026-11-11T08:32:50.463Z"
    },
    {
      "id": "KOT-1",
      "kotNo": "1",
      "table": "Table 1",
      "orderType": "dine-in",
      "pax": 1,
      "items": [
        {
          "name": "Cheesy Garlic Breads",
          "qty": 1,
          "isVeg": true,
          "notes": ""
        },
        {
          "name": "Chicken Garlic Breads",
          "qty": 1,
          "isVeg": false,
          "notes": ""
        },
        {
          "name": "Exotic Garlic Breads",
          "qty": 1,
          "isVeg": true,
          "notes": ""
        }
      ],
      "notes": "",
      "status": "cooking",
      "createdAt": "2026-11-11T08:23:17.544Z"
    }
  ],
  "onlineOrders": [
    {
      "id": "SWIG-8841",
      "platform": "Swiggy",
      "customerName": "Rahul Verma",
      "phone": "9888123456",
      "items": [
        {
          "name": "Double Cheese Margherita (Regular)",
          "qty": 1,
          "price": 169
        },
        {
          "name": "Very Bery Oreo Shakes",
          "qty": 1,
          "price": 120
        }
      ],
      "total": 289,
      "status": "Preparing",
      "orderTime": "8 mins ago",
      "rider": "Ramesh Kumar (Assigned)"
    },
    {
      "id": "ZOM-4912",
      "platform": "Zomato",
      "customerName": "Priya Mehra",
      "phone": "9779988112",
      "items": [
        {
          "name": "Crispy Paneer Burger",
          "qty": 2,
          "price": 190
        },
        {
          "name": "Peri-Peri Fries",
          "qty": 1,
          "price": 90
        }
      ],
      "total": 280,
      "status": "Ready for Pickup",
      "orderTime": "15 mins ago",
      "rider": "Harpreet Singh (Arrived)"
    }
  ],
  "expenses": [],
  "customers": [
    {
      "name": "Demo Guest 1",
      "phone": "9000000001",
      "address": "101 Demo Avenue",
      "visits": 3,
      "totalSpend": 1050,
      "points": 45
    },
    {
      "name": "Demo Guest 2",
      "phone": "9000000002",
      "address": "202 Demo Park",
      "visits": 2,
      "totalSpend": 890,
      "points": 32
    }
  ],
  "inventory": [
    {
      "id": "INV-1",
      "name": "Arabica Coffee Beans",
      "unit": "kg",
      "stock": 12.5,
      "minThreshold": 3,
      "costPerUnit": 850
    },
    {
      "id": "INV-2",
      "name": "Fresh Whole Milk",
      "unit": "liters",
      "stock": 24,
      "minThreshold": 8,
      "costPerUnit": 60
    },
    {
      "id": "INV-3",
      "name": "Mozzarella Diced Cheese",
      "unit": "kg",
      "stock": 18,
      "minThreshold": 5,
      "costPerUnit": 420
    },
    {
      "id": "INV-4",
      "name": "Fresh Paneer",
      "unit": "kg",
      "stock": 9.5,
      "minThreshold": 4,
      "costPerUnit": 340
    },
    {
      "id": "INV-5",
      "name": "Chicken Boneless / Fillet",
      "unit": "kg",
      "stock": 14,
      "minThreshold": 5,
      "costPerUnit": 260
    },
    {
      "id": "INV-6",
      "name": "Burger Buns Gourmet",
      "unit": "pcs",
      "stock": 65,
      "minThreshold": 20,
      "costPerUnit": 12
    },
    {
      "id": "INV-7",
      "name": "Frozen French Fries",
      "unit": "kg",
      "stock": 25,
      "minThreshold": 10,
      "costPerUnit": 140
    },
    {
      "id": "INV-8",
      "name": "Pizza Dough Balls (Fresh)",
      "unit": "pcs",
      "stock": 48,
      "minThreshold": 15,
      "costPerUnit": 22
    }
  ],
  "cashFlow": {
    "cashSales": 2613,
    "currentCash": 2613
  },
  "analyticsLedger": [],
  "cashMovements": []
};
