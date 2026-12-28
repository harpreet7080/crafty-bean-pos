import subprocess
import os

# Create a temporary html file that opens view-analytics directly
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Make #view-analytics not hidden, and hide pos-layout for the screenshot test
test_html = html.replace('id="view-analytics" class="view-analytics hidden"', 'id="view-analytics" class="view-analytics"')
test_html = test_html.replace('style="display: flex;"', 'style="display: none;"')

test_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\test_analytics_view.html'
with open(test_path, 'w', encoding='utf-8') as f:
    f.write(test_html)

chrome = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
out_png = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\analytics_view_preview.png'

subprocess.run([
    chrome, '--headless=new',
    '--window-size=1600,900',
    f'--screenshot={out_png}',
    test_path
], check=True)

print("Saved screenshot to", out_png)
