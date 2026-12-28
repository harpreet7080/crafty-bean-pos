import base64
import re

with open('dejavu_embedded.ttf', 'rb') as f:
    font_b64 = base64.b64encode(f.read()).decode('ascii')

with open('app.js', 'r', encoding='utf-8') as f:
    code = f.read()

start_marker = '// 10. Thermal Receipt Printing Format (Pixel-Perfect Thermal Output Matching Physical Receipt)'
end_marker = 'function generateKotHtml('

pos_start = code.find(start_marker)
pos_end = code.find(end_marker)

if pos_start == -1 or pos_end == -1:
    print('Markers not found!')
    exit(1)

new_receipt_section = f'''// 10. Thermal Receipt Printing Format (Pixel-Perfect Thermal Output Matching Physical Receipt)
    const RECEIPT_DEJAVU_B64 = '{font_b64}';

    function generateReceiptHtml(order) {{
        let storeName = state.settings?.billStoreName || state.settings?.restaurantName || 'Crafty Bean';
        if (!storeName || storeName === 'Video' || storeName === 'Spotify') storeName = 'Crafty Bean';
        const city = state.settings.city || 'SHAHKOT';
        const gstin = state.settings.gstin || '03ILYPS9916L1ZU';
        const cityGstin = `${{city}} ${{gstin}}`;

        // Format Customer Name & Mobile according to exact Petpooja standard:
        // When mobile is entered: "Name: (M: 7528836927)" or "Name: Harpreet (M: 7528836927)"
        const rawName = (order.customer?.name || order.customerName || '').trim();
        const rawPhone = (order.customer?.phone || order.customerPhone || order.customer?.mobile || '').trim();

        let customerDisplay = '';
        if (rawName && rawPhone) {{
            if (rawName.includes(rawPhone)) {{
                customerDisplay = rawName;
            }} else {{
                customerDisplay = `${{rawName}} (M: ${{rawPhone}})`;
            }}
        }} else if (rawPhone) {{
            customerDisplay = `(M: ${{rawPhone}})`;
        }} else if (rawName) {{
            const cleanDigits = rawName.replace(/[\\s\\-\\+]/g, '');
            if (/^\\d{{8,15}}$/.test(cleanDigits)) {{
                customerDisplay = `(M: ${{cleanDigits}})`;
            }} else {{
                customerDisplay = rawName;
            }}
        }}

        // Date: DD/MM/YY and Time: HH:mm (24-hour)
        const dateObj = new Date(order.createdAt || Date.now());
        const dd = String(dateObj.getDate()).padStart(2, '0');
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const yy = String(dateObj.getFullYear()).slice(-2);
        const dateStr = `${{dd}}/${{mm}}/${{yy}}`;
        const hours = String(dateObj.getHours()).padStart(2, '0');
        const mins = String(dateObj.getMinutes()).padStart(2, '0');
        const timeStr = `${{hours}}:${{mins}}`;

        // Table / Order Type (e.g. Dine In: 1 or Parcel)
        let orderTypeLabel = 'Dine In: 1';
        if (order.orderType === 'dine-in') {{
            const tblNum = (order.table || '1').replace(/\\D/g, '') || (order.table || '1');
            orderTypeLabel = `Dine In: ${{tblNum}}`;
        }} else if (order.orderType === 'takeaway') {{
            orderTypeLabel = 'Take Away';
        }} else if (order.orderType === 'delivery') {{
            orderTypeLabel = 'Delivery';
        }} else {{
            orderTypeLabel = 'Dine In: 1';
        }}

        const cashierName = order.cashier || state.settings.cashier || 'biller';
        const rawBill = String(order.billNo || order.id || '6606');
        const numOnly = rawBill.replace(/\\D/g, '') || '6606';
        const billNo = parseInt(numOnly, 10) < 6600 ? String(parseInt(numOnly, 10) + 1000) : numOnly;

        // Items and Total Quantity calculation
        const items = order.items || [];
        let totalQty = 0;
        let subtotal = 0;

        const itemsBlock = items.map(it => {{
            const qty = parseInt(it.qty, 10) || 1;
            const price = parseFloat(it.price) || 0;
            const amt = price * qty;
            totalQty += qty;
            subtotal += amt;

            const name = it.name || '';
            const variant = it.variantName || '';
            let nameRendered = name;
            if (variant) {{
                nameRendered = `${{name}}<br>(${{variant}})`;
            }} else if (name.length > 13 && name.includes(' ')) {{
                const lastSpace = name.lastIndexOf(' ');
                nameRendered = name.slice(0, lastSpace) + '<br>' + name.slice(lastSpace + 1);
            }}

            return `
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4.1pt; font-size:9.73pt; line-height:10.59pt;">
                    <div style="width:98pt; word-break:break-word;">${{nameRendered}}</div>
                    <div style="width:20pt; text-align:center;">${{qty}}</div>
                    <div style="width:40pt; text-align:right;">${{price.toFixed(2)}}</div>
                    <div style="flex:1; text-align:right;">${{amt.toFixed(2)}}</div>
                </div>
            `;
        }}).join('');

        if (order.subtotal && Math.abs(order.subtotal - subtotal) < 2) {{
            subtotal = order.subtotal;
        }}

        const cgstRate = state.settings.taxRates?.cgst ?? 2.5;
        const sgstRate = state.settings.taxRates?.sgst ?? 2.5;
        const cgst = order.cgst !== undefined ? order.cgst : (subtotal * (cgstRate / 100));
        const sgst = order.sgst !== undefined ? order.sgst : (subtotal * (sgstRate / 100));

        const exactTotal = subtotal + cgst + sgst;
        const roundedTotal = Math.round(exactTotal);
        const roundOff = roundedTotal - exactTotal;
        const roundOffStr = (roundOff >= 0 ? '+' : '') + roundOff.toFixed(2);
        const grandTotal = order.total !== undefined ? order.total : roundedTotal;

        return `
            <div class="receipt-paper exact-bill-wrap" style="width:226.77pt; max-width:226.77pt; margin:0 auto; padding:29.5pt 9.45pt 15pt 15.87pt; background:#ffffff; color:#000000; font-family:'ReceiptDejaVu', Arial, sans-serif; box-sizing:border-box; -webkit-font-smoothing:antialiased; -webkit-text-stroke:0.28px #000000; text-rendering:geometricPrecision;">
                <!-- Store Title -->
                <div style="text-align:center; font-size:11.06pt; line-height:11.06pt; font-weight:bold; -webkit-text-stroke:0.35px #000000; margin-bottom:3.5pt;">
                    ${{storeName}}
                </div>

                <!-- Store Subtitle (City + GSTIN) -->
                <div style="text-align:center; font-size:10.39pt; line-height:10.39pt; letter-spacing:0.45pt; margin-bottom:7.2pt;">
                    ${{cityGstin}}
                </div>

                <!-- Divider 1 -->
                <div style="border-top:0.34pt solid #000000; margin-bottom:7.2pt;"></div>

                <!-- Customer Name / Mobile -->
                <div style="font-size:9.73pt; line-height:9.73pt; margin-bottom:7.8pt;">
                    Name:${{customerDisplay ? ' ' + customerDisplay : ''}}
                </div>

                <!-- Divider 2 -->
                <div style="border-top:0.28pt solid #000000; margin-bottom:8.8pt;"></div>

                <!-- Metadata Row 1: Date & Order Type -->
                <div style="display:flex; font-size:9.73pt; line-height:9.73pt; margin-bottom:1.61pt;">
                    <div style="width:99.4pt;">Date: ${{dateStr}}</div>
                    <div>${{orderTypeLabel}}</div>
                </div>

                <!-- Metadata Row 2: Time -->
                <div style="font-size:9.73pt; line-height:9.73pt; margin-bottom:1.98pt;">
                    ${{timeStr}}
                </div>

                <!-- Metadata Row 3: Cashier & Bill No -->
                <div style="display:flex; font-size:9.73pt; line-height:9.73pt;">
                    <div style="width:99.4pt;">Cashier: ${{cashierName}}</div>
                    <div>Bill No.: ${{billNo}}</div>
                </div>

                <!-- Divider 3 -->
                <div style="border-top:0.34pt solid #000000; margin-top:7.2pt; margin-bottom:7.5pt;"></div>

                <!-- Items Header -->
                <div style="display:flex; font-size:9.29pt; line-height:9.29pt; margin-bottom:7.5pt;">
                    <div style="width:99pt; font-size:9.73pt;">Item</div>
                    <div style="width:20pt; text-align:center;">Qty.</div>
                    <div style="width:40pt; text-align:right;">Price</div>
                    <div style="flex:1; text-align:right;">Amount</div>
                </div>

                <!-- Divider 4 -->
                <div style="border-top:0.34pt solid #000000; margin-bottom:8.5pt;"></div>

                <!-- Items Block -->
                <div style="margin-bottom:2pt;">
                    ${{itemsBlock}}
                </div>

                <!-- Divider 5 -->
                <div style="border-top:0.41pt solid #000000; margin-top:5.0pt; margin-bottom:8.5pt;"></div>

                <!-- Totals Block: Total Qty, Sub stacked over Total, Subtotal Amount -->
                <div style="display:flex; font-size:9.73pt; line-height:9.73pt; margin-bottom:5.3pt;">
                    <div style="width:63.5pt;"></div>
                    <div style="width:68pt;">Total Qty: ${{totalQty}}</div>
                    <div style="width:25pt; text-align:right; margin-top:-5.5pt; line-height:10.5pt;">
                        <div>Sub</div>
                        <div>Total</div>
                    </div>
                    <div style="flex:1; text-align:right;">${{subtotal.toFixed(2)}}</div>
                </div>

                <!-- CGST Row -->
                <div style="display:flex; font-size:9.73pt; line-height:9.73pt; margin-bottom:3.12pt;">
                    <div style="width:69.5pt;"></div>
                    <div style="width:60pt;">CGST@${{cgstRate}}</div>
                    <div style="width:25pt; text-align:right;">${{cgstRate}}%</div>
                    <div style="flex:1; text-align:right;">${{cgst.toFixed(2)}}</div>
                </div>

                <!-- SGST Row -->
                <div style="display:flex; font-size:9.73pt; line-height:9.73pt; margin-bottom:6.0pt;">
                    <div style="width:69.5pt;"></div>
                    <div style="width:60pt;">SGST@${{sgstRate}}</div>
                    <div style="width:25pt; text-align:right;">${{sgstRate}}%</div>
                    <div style="flex:1; text-align:right;">${{sgst.toFixed(2)}}</div>
                </div>

                <!-- Divider 6 (Wider divider with negative left margin matching reportlab) -->
                <div style="border-top:0.41pt solid #000000; margin-left:-5.29pt; width:calc(100% + 5.29pt); margin-bottom:6.5pt;"></div>

                <!-- Round Off Row -->
                <div style="display:flex; font-size:8.40pt; line-height:8.40pt; margin-bottom:4.5pt;">
                    <div style="width:98.3pt;"></div>
                    <div style="width:55pt;">Round off</div>
                    <div style="flex:1; text-align:right;">${{roundOffStr}}</div>
                </div>

                <!-- Grand Total Row -->
                <div style="display:flex; font-size:11.06pt; line-height:11.06pt; font-weight:bold; -webkit-text-stroke:0.35px #000000; margin-bottom:6.0pt;">
                    <div style="width:63.5pt;"></div>
                    <div style="width:75pt;">Grand Total</div>
                    <div style="flex:1; text-align:right;">&#8377;&nbsp;${{grandTotal.toFixed(2)}}</div>
                </div>

                <!-- Divider 7 (Wider divider matching reportlab) -->
                <div style="border-top:0.41pt solid #000000; margin-left:-5.29pt; width:calc(100% + 5.29pt); margin-bottom:8.0pt;"></div>

                <!-- Thanks -->
                <div style="text-align:center; font-size:11.06pt; line-height:11.06pt; font-weight:bold; -webkit-text-stroke:0.35px #000000;">
                    Thanks
                </div>

                <!-- Clean bottom feed spacer for printer cutter -->
                <div style="height:28pt; width:100%; display:block;"></div>
            </div>
        `;
    }}
    window.generateReceiptHtml = generateReceiptHtml;

    '''

code = code[:pos_start] + new_receipt_section + code[pos_end:]

# Now update wrapPrintHtml and directPrintKotAndBill and processPrintQueue
wrap_start = code.find('function wrapPrintHtml(bodyContent) {')
wrap_end = code.find('async function processPrintQueue() {', wrap_start)

new_wrap_and_queue = '''function wrapPrintHtml(bodyContent) {
        return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Receipt Print</title>
    <style>
        @page {
            margin: 0;
            size: 80mm auto;
        }
        @font-face {
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,${RECEIPT_DEJAVU_B64}') format('truetype');
            font-weight: normal;
            font-style: normal;
        }
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
            font-family: 'ReceiptDejaVu', Arial, sans-serif !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        .print-ticket-container {
            width: 226.77pt;
            max-width: 226.77pt;
            margin: 0 auto;
            padding: 0;
        }
        .print-kot-page,
        .print-bill-page {
            page-break-after: avoid;
            break-after: avoid;
            page-break-inside: avoid;
            break-inside: avoid;
        }
    </style>
</head>
<body>
    <div class="print-ticket-container">
        ${bodyContent}
    </div>
</body>
</html>`;
    }

    async function processPrintQueue() {
        if (isProcessingPrintQueue || printQueue.length === 0) return;
        isProcessingPrintQueue = true;

        while (printQueue.length > 0) {
            const task = printQueue.shift();
            try {
                // If native Electron silent print
                if (window.electronAPI && typeof window.electronAPI.print === 'function') {
                    const fullHtml = wrapPrintHtml(task.html);
                    const isSilent = state.settings?.silentPrint !== false;
                    const targetPrinter = state.settings?.targetPrinter || '';
                    const res = await window.electronAPI.print(fullHtml, {
                        silent: isSilent,
                        deviceName: targetPrinter
                    });
                    // Hardware paper cut buffer
                    await new Promise(r => setTimeout(r, 800));
                    task.resolve(res || { success: true });
                    continue;
                }

                // Chrome Kiosk / Web Iframe printing
                await new Promise((resolveIframe) => {
                    const iframe = document.createElement('iframe');
                    iframe.id = 'pos-print-iframe-' + Date.now();
                    iframe.style.position = 'fixed';
                    iframe.style.top = '-9999px';
                    iframe.style.left = '-9999px';
                    iframe.style.width = '303px';
                    iframe.style.height = '1200px';
                    iframe.style.border = '0';
                    iframe.style.visibility = 'hidden';
                    document.body.appendChild(iframe);

                    const doc = iframe.contentWindow.document;
                    doc.open();
                    doc.write(wrapPrintHtml(task.html));
                    doc.close();

                    let finished = false;
                    const cleanup = () => {
                        if (finished) return;
                        finished = true;
                        // Generous delay for Windows Print Spooler and physical cutter
                        setTimeout(() => {
                            try { iframe.remove(); } catch (_) {}
                            resolveIframe();
                        }, 1200);
                    };

                    try {
                        iframe.contentWindow.addEventListener('afterprint', () => {
                            cleanup();
                        }, { once: true });
                    } catch (_) {}

                    // Safety timeout in case afterprint does not fire
                    setTimeout(() => {
                        cleanup();
                    }, 4000);

                    // Wait 450ms for fonts & styles to settle before print()
                    setTimeout(() => {
                        try {
                            iframe.contentWindow.focus();
                            iframe.contentWindow.print();
                        } catch (_) {
                            try { window.print(); } catch (e) {}
                            cleanup();
                        }
                    }, 450);
                });

                task.resolve({ success: true });
            } catch (err) {
                console.error('Print queue error:', err);
                task.resolve({ success: false, error: err });
            }
        }

        isProcessingPrintQueue = false;
    }
'''

code = code[:wrap_start] + new_wrap_and_queue + code[code.find('function printTicketHtml(ticketHtml) {', wrap_start):]

# Update directPrintKotAndBill to print sequentially with 2200ms delay so Chrome Kiosk NEVER drops the bill!
kot_bill_pattern = r'async function directPrintKotAndBill\(kot, order\) \{[\s\S]*?window\.directPrintKotAndBill = directPrintKotAndBill;'
kot_bill_replacement = '''async function directPrintKotAndBill(kot, order) {
        // 1. Print KOT first and await completion
        await directPrintKot(kot);
        // 2. Delay for physical printer cutter & Chrome kiosk printing spooler reset
        // Crucial: Chromium kiosk drops subsequent prints if triggered within ~1.5s!
        await new Promise(r => setTimeout(r, 2200));
        // 3. Print Customer Bill
        const res = await directPrintReceipt(order);
        return res;
    }
    window.directPrintKotAndBill = directPrintKotAndBill;'''

code = re.sub(kot_bill_pattern, kot_bill_replacement, code, count=1)

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(code)

with open('js/app.js', 'w', encoding='utf-8') as f:
    f.write(code)

print("Updated app.js and js/app.js successfully!")
