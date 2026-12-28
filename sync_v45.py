import shutil, os

base = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos'

# 1. Bump index.html to v=4.5
idx_path = os.path.join(base, 'index.html')
with open(idx_path, 'r', encoding='utf-8') as f:
    c = f.read()
c = c.replace('app.js?v=4.4', 'app.js?v=4.5')
with open(idx_path, 'w', encoding='utf-8') as f:
    f.write(c)
print('Bumped index.html to v=4.5')

# 2. Copy app.js to js/app.js
shutil.copy(os.path.join(base, 'app.js'), os.path.join(base, 'js', 'app.js'))
print('Copied app.js to js/app.js')

# 3. Copy to dist/Video/resources/app
dist_app = os.path.join(base, 'dist', 'Video', 'resources', 'app')
if os.path.exists(dist_app):
    shutil.copy(os.path.join(base, 'app.js'), os.path.join(dist_app, 'app.js'))
    os.makedirs(os.path.join(dist_app, 'js'), exist_ok=True)
    shutil.copy(os.path.join(base, 'app.js'), os.path.join(dist_app, 'js', 'app.js'))
    shutil.copy(os.path.join(base, 'main.js'), os.path.join(dist_app, 'main.js'))
    shutil.copy(os.path.join(base, 'server.js'), os.path.join(dist_app, 'server.js'))
    shutil.copy(os.path.join(base, 'index.html'), os.path.join(dist_app, 'index.html'))
    print('Synchronized all files to dist/Video/resources/app')
