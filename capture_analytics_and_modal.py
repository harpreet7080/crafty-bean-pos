import subprocess

pos_dir = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos'
index_path = f'{pos_dir}\\index.html'

with open(index_path, 'r', encoding='utf-8') as f:
    html = f.read()

# Make #view-analytics not hidden, hide pos-layout and stealth screen
test_html = html.replace('id="stealth-blank-screen" class="stealth-blank-screen"', 'id="stealth-blank-screen" class="stealth-blank-screen hidden" style="display:none !important;"')
test_html = test_html.replace('id="view-analytics" class="view-analytics hidden"', 'id="view-analytics" class="view-analytics" style="display:block !important;"')
test_html = test_html.replace('style="display: flex;"', 'style="display: none;"')

test_path = f'{pos_dir}\\test_analytics_view.html'
with open(test_path, 'w', encoding='utf-8') as f:
    f.write(test_html)

chrome = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
out_png = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\analytics_with_monthly_pdf_btn.png'

subprocess.run([
    chrome, '--headless=new',
    '--window-size=1600,900',
    f'--screenshot={out_png}',
    test_path
], check=True)
print('Analytics screenshot saved to', out_png)

# Also test modal preview
modal_test_html = test_html.replace('id="modal-monthly-pdf-picker" class="pos-modal-overlay hidden"', 'id="modal-monthly-pdf-picker" class="pos-modal-overlay" style="display:flex !important;"')
modal_test_path = f'{pos_dir}\\test_modal_view.html'
with open(modal_test_path, 'w', encoding='utf-8') as f:
    f.write(modal_test_html)

modal_out_png = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\monthly_pdf_modal_preview.png'
subprocess.run([
    chrome, '--headless=new',
    '--window-size=1600,900',
    f'--screenshot={modal_out_png}',
    modal_test_path
], check=True)
print('Modal screenshot saved to', modal_out_png)
