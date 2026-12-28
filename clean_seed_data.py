import json
import sqlite3
import os

# 1. Clean data/db.json
with open('data/db.json', 'r', encoding='utf-8') as f:
    db = json.load(f)

db['orders'] = []
db['heldBills'] = []
db['kots'] = []
db['expenses'] = []
db['customers'] = []
if 'cashFlow' in db:
    db['cashFlow'] = {'cashSales': 0, 'currentCash': 0}

with open('data/db.json', 'w', encoding='utf-8') as f:
    json.dump(db, f, indent=2)
print("Cleaned data/db.json: orders=0, heldBills=0")

# 2. Clean data/db-default.js
db_default_content = f"window.DEFAULT_POS_DB = {json.dumps(db, indent=2)};\n"
with open('data/db-default.js', 'w', encoding='utf-8') as f:
    f.write(db_default_content)
print("Cleaned data/db-default.js: orders=0, heldBills=0")

# 3. Clean data/video.sqlite
con = sqlite3.connect('data/video.sqlite')
cur = con.cursor()
cur.execute('DELETE FROM orders')
cur.execute('DELETE FROM held_bills')
cur.execute('DELETE FROM kots')
con.commit()
cur.execute('VACUUM')
con.commit()
print("Cleaned data/video.sqlite: orders count=", cur.execute('SELECT count(*) FROM orders').fetchone()[0])
con.close()
