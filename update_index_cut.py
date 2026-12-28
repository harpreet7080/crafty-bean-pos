import os

file_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    s = f.read()

target = '<select id="set-printer-name" class="pos-input" style="font-weight:600;">'
addition = '''
                                    <div class="form-row" style="grid-column: span 2; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; padding:12px 14px; margin-top:8px;">
                                        <label style="font-weight:700; color:#166534; margin-bottom:4px; display:block;">✂️ KOT &amp; Bill Paper Auto-Cut Mode</label>
                                        <select id="set-print-cut-mode" class="pos-input" style="font-weight:600; background:#ffffff;">
                                            <option value="auto-cut">Separate Auto-Cut Slips (Printer cuts KOT, then cuts Bill separately)</option>
                                            <option value="single-job">Single Combined Slip (Continuous roll with tear-off line)</option>
                                        </select>
                                        <p style="margin:4px 0 0 2px; font-size:12px; color:#15803d; line-height:1.3;">
                                            Recommended: "Separate Auto-Cut Slips" guarantees the thermal printer's physical blade cuts after KOT so the kitchen slip is detached from the customer bill.
                                        </p>
                                    </div>'''

idx = s.find(target)
if idx != -1:
    end_div = s.find('</div>', idx) + len('</div>')
    s = s[:end_div] + addition + s[end_div:]

# Also update modal-print-bill tools to have both buttons
old_tools = '<button id="btn-trigger-print" class="btn-primary-punch">🖨️ Print All (Ctrl+P)</button>'
new_tools = '''<button id="btn-trigger-print-cut" class="btn-primary-punch" style="background:#16a34a; font-weight:700;" title="Send as 2 separate jobs so thermal printer auto-cutter cuts both">✂️ Print &amp; Cut Both</button>
                        <button id="btn-trigger-print" class="btn-secondary" style="font-weight:600;" title="Print as 1 single job">🖨️ Print 1-Page</button>'''

if old_tools in s:
    s = s.replace(old_tools, new_tools)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(s)
print('SUCCESS_UPDATED_INDEX')
