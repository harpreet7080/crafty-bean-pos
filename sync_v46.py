import shutil, os

base = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos'

# 1. Bump index.html to v=4.6
idx_path = os.path.join(base, 'index.html')
with open(idx_path, 'r', encoding='utf-8') as f:
    c = f.read()
c = c.replace('app.js?v=4.5', 'app.js?v=4.6')
c = c.replace('style.css?v=4.5', 'style.css?v=4.6')
if 'style.css?v=' not in c:
    c = c.replace('style.css', 'style.css?v=4.6')
with open(idx_path, 'w', encoding='utf-8') as f:
    f.write(c)
print('Bumped index.html to v=4.6')

# 2. Copy app.js and style.css to js/ and css/
shutil.copy(os.path.join(base, 'app.js'), os.path.join(base, 'js', 'app.js'))
if os.path.exists(os.path.join(base, 'css')):
    shutil.copy(os.path.join(base, 'style.css'), os.path.join(base, 'css', 'style.css'))

# 3. Copy to dist/Video/resources/app
dist_app = os.path.join(base, 'dist', 'Video', 'resources', 'app')
if os.path.exists(dist_app):
    shutil.copy(os.path.join(base, 'app.js'), os.path.join(dist_app, 'app.js'))
    shutil.copy(os.path.join(base, 'style.css'), os.path.join(dist_app, 'style.css'))
    os.makedirs(os.path.join(dist_app, 'js'), exist_ok=True)
    shutil.copy(os.path.join(base, 'app.js'), os.path.join(dist_app, 'js', 'app.js'))
    shutil.copy(os.path.join(base, 'index.html'), os.path.join(dist_app, 'index.html'))
    print('Synchronized all files to dist/Video/resources/app')
