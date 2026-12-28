with open("case_B_ls040_stroke012.html", "r", encoding="utf-8") as f:
    text = f.read()

import re
matches = re.findall(r'<div style="width:98pt; word-break:break-word;">([\s\S]*?)</div>', text)
for m in matches:
    print("Item:", repr(m))
