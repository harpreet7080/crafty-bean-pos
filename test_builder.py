import subprocess
import os

with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Let's inspect how the analytics section is written
print("index.html loaded, length:", len(html))
