import shutil
import os

base = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos'
src_app = os.path.join(base, 'app.js')
src_style = os.path.join(base, 'style.css')
src_index = os.path.join(base, 'index.html')

with open(src_index, 'r', encoding='utf-8') as f:
    idx = f.read()

idx = idx.replace('app.js?v=5.4', 'app.js?v=6.0')
idx = idx.replace('app.js?v=5.3', 'app.js?v=6.0')
idx = idx.replace('app.js?v=5.2', 'app.js?v=6.0')
idx = idx.replace('app.js?v=5.1', 'app.js?v=6.0')
idx = idx.replace('app.js?v=5.0', 'app.js?v=6.0')
with open(src_index, 'w', encoding='utf-8') as f:
    f.write(idx)

shutil.copy2(src_app, os.path.join(base, 'js', 'app.js'))

dist_res = os.path.join(base, 'dist', 'Video', 'resources', 'app')
if os.path.exists(dist_res):
    shutil.copy2(src_app, os.path.join(dist_res, 'app.js'))
    shutil.copy2(src_style, os.path.join(dist_res, 'style.css'))
    shutil.copy2(src_index, os.path.join(dist_res, 'index.html'))
    if os.path.exists(os.path.join(dist_res, 'js')):
        shutil.copy2(src_app, os.path.join(dist_res, 'js', 'app.js'))

print('Synced files to v6.0')
