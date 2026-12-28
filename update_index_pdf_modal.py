import re

pos_dir = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos'
index_path = f'{pos_dir}\\index.html'
app_path = f'{pos_dir}\\app.js'

# 1. Update index.html
with open(index_path, 'r', encoding='utf-8') as f:
    index_content = f.read()

# Add button to .analytics-subbar-actions
btn_target = '<div class="analytics-subbar-actions">\n                        <button type="button" id="btn-print-analytics"'
btn_replacement = '''<div class="analytics-subbar-actions">
                        <button type="button" id="btn-export-monthly-pdf" class="btn-analytics-action" title="Export Full Month Day-by-Day PDF Report" style="background: linear-gradient(135deg, #1d4ed8, #2563eb); color: #ffffff; border-color: #1e40af; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;">
                            📄 Get Monthly PDF
                        </button>
                        <button type="button" id="btn-print-analytics"'''

if btn_target in index_content:
    index_content = index_content.replace(btn_target, btn_replacement, 1)
    print("Added btn-export-monthly-pdf to index.html")
else:
    print("WARNING: btn_target not found in index.html")

# Add modal #modal-monthly-pdf-picker
modal_target = '<!-- 4. HELD ORDERS MODAL -->'
modal_html = '''<!-- 3b. MONTHLY SALES PDF EXPORT MODAL -->
        <div id="modal-monthly-pdf-picker" class="pos-modal-overlay hidden">
            <div class="pos-modal-box" style="max-width: 440px; width: 100%; border-radius: 12px; box-shadow: 0 20px 40px rgba(0,0,0,0.35);">
                <div class="pos-modal-header" style="border-bottom: 1px solid #e5e7eb; padding: 16px 20px; display:flex; justify-content:space-between; align-items:flex-start;">
                    <div>
                        <h3 class="modal-title" style="font-size: 1.15rem; font-weight: 700; color: #111827; margin: 0;">📄 Export Monthly Sales PDF</h3>
                        <p class="modal-subtext" style="font-size: 0.82rem; color: #6b7280; margin: 4px 0 0 0;">Select month and year to download full day-by-day sales report (1st to 31st).</p>
                    </div>
                    <button class="modal-close-btn" data-close="modal-monthly-pdf-picker" style="font-size:1.5rem; background:none; border:none; cursor:pointer; color:#6b7280;">&times;</button>
                </div>
                <div class="pos-modal-body" style="padding: 20px;">
                    <div style="display: flex; gap: 14px; margin-bottom: 16px;">
                        <div style="flex: 1.3;">
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: #374151; margin-bottom: 6px;">Select Month</label>
                            <select id="monthly-pdf-month" class="pos-input" style="width: 100%; height: 42px; border-radius: 8px; border: 1.5px solid #d1d5db; padding: 0 10px; font-size: 0.92rem; font-weight: 600; color:#111827; background:#fff;">
                                <option value="1">January</option>
                                <option value="2">February</option>
                                <option value="3">March</option>
                                <option value="4">April</option>
                                <option value="5">May</option>
                                <option value="6">June</option>
                                <option value="7">July</option>
                                <option value="8">August</option>
                                <option value="9">September</option>
                                <option value="10">October</option>
                                <option value="11">November</option>
                                <option value="12">December</option>
                            </select>
                        </div>
                        <div style="flex: 1;">
                            <label style="display: block; font-size: 0.8rem; font-weight: 600; color: #374151; margin-bottom: 6px;">Select Year</label>
                            <select id="monthly-pdf-year" class="pos-input" style="width: 100%; height: 42px; border-radius: 8px; border: 1.5px solid #d1d5db; padding: 0 10px; font-size: 0.92rem; font-weight: 600; color:#111827; background:#fff;">
                                <option value="2024">2024</option>
                                <option value="2025">2025</option>
                                <option value="2026">2026</option>
                                <option value="2027">2027</option>
                                <option value="2028">2028</option>
                            </select>
                        </div>
                    </div>
                    <div id="monthly-pdf-preview-box" style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 12px; font-size: 0.85rem; color: #334155; line-height:1.4;">
                        <span id="monthly-pdf-preview-text">Ready to export.</span>
                    </div>
                </div>
                <div class="pos-modal-footer" style="display: flex; justify-content: flex-end; gap: 10px; border-top: 1px solid #e5e7eb; padding: 14px 20px;">
                    <button type="button" class="btn btn-secondary" data-close="modal-monthly-pdf-picker" style="padding: 8px 16px; border-radius: 8px; font-weight:600; background:#f3f4f6; color:#374151; border:1px solid #d1d5db; cursor:pointer;">Cancel</button>
                    <button type="button" id="btn-confirm-monthly-pdf" class="btn btn-primary" style="background: #2563eb; color: #fff; padding: 8px 20px; border-radius: 8px; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; border:none; cursor:pointer;">
                        ⬇️ Download / Print PDF
                    </button>
                </div>
            </div>
        </div>

        <!-- 4. HELD ORDERS MODAL -->'''

if modal_target in index_content:
    index_content = index_content.replace(modal_target, modal_html, 1)
    print("Added modal-monthly-pdf-picker to index.html")
else:
    print("WARNING: modal_target not found in index.html")

# Bump version
index_content = re.sub(r'style\.css\?v=[0-9.]+', 'style.css?v=7.1', index_content)
index_content = re.sub(r'app\.js\?v=[0-9.]+', 'app.js?v=7.1', index_content)

with open(index_path, 'w', encoding='utf-8') as f:
    f.write(index_content)
print("Updated index.html successfully.")
