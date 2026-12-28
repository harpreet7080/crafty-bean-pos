import re

app_js_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js'

with open(app_js_path, 'r', encoding='utf-8') as f:
    content = f.read()

k_start = content.find('function generateKotHtml(kot) {')
k_end = content.find('window.generateKotHtml = generateKotHtml;', k_start)
assert k_start != -1 and k_end != -1, 'generateKotHtml bounds not found'

new_kot = """function generateKotHtml(kot) {
        const dateObj = new Date(kot.createdAt || Date.now());
        const dd = String(dateObj.getDate()).padStart(2, '0');
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const yy = String(dateObj.getFullYear()).slice(-2);
        const dateStr = `${dd}/${mm}/${yy}`;
        const hours = String(dateObj.getHours()).padStart(2, '0');
        const mins = String(dateObj.getMinutes()).padStart(2, '0');
        const timeStr = `${hours}:${mins}`;

        const rawKot = String(kot.kotNo || kot.id || '1');
        const kotNum = rawKot.replace(/\\D/g, '') || '1';

        let typeText = 'Dine In';
        let tableText = 'Table No: 1';
        if (kot.orderType === 'dine-in' || !kot.orderType) {
            typeText = 'Dine In';
            const tblNum = (kot.table || '1').replace(/\\D/g, '') || (kot.table || '1');
            tableText = `Table No: ${tblNum}`;
        } else if (kot.orderType === 'delivery') {
            typeText = 'Delivery';
            tableText = kot.table || 'Delivery';
        } else {
            typeText = 'Parcel';
            tableText = '';
        }

        const items = kot.items || [];
        const itemsRows = items.map((it) => {
            const qty = parseInt(it.qty, 10) || 1;
            const note = (it.notes && it.notes.trim()) ? it.notes.trim() : '--';
            const itemName = it.name || '';
            const variant = it.variantName ? `<br><span style="font-size:10.5pt; font-weight:500;">(${it.variantName})</span>` : '';
            return `
                <tr>
                    <td style="text-align:left; vertical-align:top; width:115pt; padding:3.5pt 0; font-size:11.5pt; font-weight:700; color:#000000; line-height:1.25; word-break:break-word;">
                        ${itemName}${variant}
                    </td>
                    <td style="text-align:left; vertical-align:top; width:45pt; padding:3.5pt 0; font-size:11.0pt; font-weight:400; color:#000000;">
                        ${note}
                    </td>
                    <td style="text-align:right; vertical-align:top; width:35pt; padding:3.5pt 0; padding-right:8pt; font-size:12.0pt; font-weight:600; color:#000000;">
                        ${qty}
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div class="kot-ticket" style="background:#ffffff; font-family:'ReceiptDejaVu', Arial, sans-serif; color:#000000; width:226.77pt; max-width:226.77pt; margin:0 auto; padding:16pt 0 12pt 0; box-sizing:border-box;">
                <div style="width:195pt; margin-left:12pt;">
                    <!-- Centered Header matching sample KOT slip -->
                    <div style="text-align:center; line-height:1.25; margin-bottom:5pt;">
                        <div style="font-size:11.5pt; font-weight:400; color:#000000; margin-bottom:2pt; letter-spacing:0.3px;">${dateStr} ${timeStr}</div>
                        <div style="font-size:12.0pt; font-weight:500; color:#000000; margin-bottom:2pt; letter-spacing:0.3px;">KOT - ${kotNum}</div>
                        <div style="font-size:13.0pt; font-weight:700; color:#000000; margin-bottom:1.5pt;">${typeText}</div>
                        ${tableText ? `<div style="font-size:13.0pt; font-weight:700; color:#000000;">${tableText}</div>` : ''}
                    </div>

                    <!-- Dashed Divider matching photo -->
                    <div style="border-top:1.2pt dashed #000000; margin:5pt 0 5pt 0;"></div>

                    <!-- Items Table with 1:1 Matched Sizing & Alignment -->
                    <table style="width:100%; border-collapse:collapse; table-layout:fixed; color:#000000;">
                        <thead>
                            <tr>
                                <th style="text-align:left; vertical-align:bottom; width:115pt; font-size:11.0pt; font-weight:400; padding-bottom:4pt; color:#000000;">
                                    Item
                                </th>
                                <th style="text-align:left; vertical-align:bottom; width:45pt; font-size:10.5pt; font-weight:400; line-height:1.15; padding-bottom:4pt; color:#000000;">
                                    Special<br>Note
                                </th>
                                <th style="text-align:right; vertical-align:bottom; width:35pt; font-size:11.0pt; font-weight:400; padding-bottom:4pt; padding-right:4pt; color:#000000;">
                                    Qty.
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsRows}
                        </tbody>
                    </table>

                    <!-- Dashed Divider -->
                    <div style="border-top:1.2pt dashed #000000; margin:8pt 0;"></div>

                    <!-- Bottom cut spacer -->
                    <div style="height:20pt; width:100%; display:block;"></div>
                </div>
            </div>
        `;
    }
    """

content = content[:k_start] + new_kot + content[k_end:]

with open(app_js_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Updated generateKotHtml in app.js')
