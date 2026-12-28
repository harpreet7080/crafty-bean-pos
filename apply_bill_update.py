import os

app_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js'
with open(app_path, 'r', encoding='utf-8') as f:
    text = f.read()

start = text.find('function generateReceiptHtml')
end = text.find('window.generateReceiptHtml = generateReceiptHtml;')

if start == -1 or end == -1:
    print('Error: Could not locate generateReceiptHtml boundaries!')
    exit(1)

new_receipt_fn = '''function generateReceiptHtml(order) {
        let storeName = state.settings?.billStoreName || state.settings?.restaurantName || 'Crafty Bean';
        if (!storeName || storeName === 'Video' || storeName === 'Spotify') storeName = 'Crafty Bean';
        const city = state.settings.city || 'SHAHKOT';
        const gstin = state.settings.gstin || '03ILYPS9916L1ZU';
        const cityGstin = `${city} ${gstin}`;

        // Format Customer Name & Mobile according to exact Petpooja standard:
        const rawName = (order.customer?.name || order.customerName || '').trim();
        const rawPhone = (order.customer?.phone || order.customerPhone || order.customer?.mobile || '').trim();

        let customerDisplay = '';
        if (rawName && rawPhone) {
            if (rawName.includes(rawPhone)) {
                customerDisplay = rawName;
            } else {
                customerDisplay = `${rawName} (M: ${rawPhone})`;
            }
        } else if (rawPhone) {
            customerDisplay = `(M: ${rawPhone})`;
        } else if (rawName) {
            const cleanDigits = rawName.replace(/[\\s\\-\\+]/g, '');
            if (/^\\d{8,15}$/.test(cleanDigits)) {
                customerDisplay = `(M: ${cleanDigits})`;
            } else {
                customerDisplay = rawName;
            }
        }

        // Date: DD/MM/YY and Time: HH:mm (24-hour)
        const dateObj = new Date(order.createdAt || Date.now());
        const dd = String(dateObj.getDate()).padStart(2, '0');
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const yy = String(dateObj.getFullYear()).slice(-2);
        const dateStr = `${dd}/${mm}/${yy}`;
        const hours = String(dateObj.getHours()).padStart(2, '0');
        const mins = String(dateObj.getMinutes()).padStart(2, '0');
        const timeStr = `${hours}:${mins}`;

        // Table / Order Type (e.g. Dine In: 1 or Parcel)
        let orderTypeLabel = 'Dine In: 1';
        if (order.orderType === 'dine-in') {
            const tblNum = (order.table || '1').replace(/\\D/g, '') || (order.table || '1');
            orderTypeLabel = `Dine In: ${tblNum}`;
        } else if (order.orderType === 'takeaway') {
            orderTypeLabel = 'Take Away';
        } else if (order.orderType === 'delivery') {
            orderTypeLabel = 'Delivery';
        } else {
            orderTypeLabel = 'Dine In: 1';
        }

        const cashierName = order.cashier || state.settings.cashier || 'biller';
        const rawBill = String(order.billNo || order.id || '6606');
        const numOnly = rawBill.replace(/\\D/g, '') || '6606';
        const billNo = parseInt(numOnly, 10) < 6600 ? String(parseInt(numOnly, 10) + 1000) : numOnly;

        // Items and Total Quantity calculation
        const items = order.items || [];
        let totalQty = 0;
        let subtotal = 0;

        const itemsBlock = items.map(it => {
            const qty = parseInt(it.qty, 10) || 1;
            const price = parseFloat(it.price) || 0;
            const amt = price * qty;
            totalQty += qty;
            subtotal += amt;

            const name = it.name || '';
            const variant = it.variantName || '';
            let nameRendered = name;
            if (variant) {
                nameRendered = `${name}<br>(${variant})`;
            } else if (name.length > 13 && name.includes(' ')) {
                const lastSpace = name.lastIndexOf(' ');
                nameRendered = name.slice(0, lastSpace) + '<br>' + name.slice(lastSpace + 1);
            }

            return `
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4.0pt; font-size:9.7pt; line-height:10.6pt;">
                    <div style="width:98pt; word-break:break-word;">${nameRendered}</div>
                    <div style="width:20pt; text-align:center;">${qty}</div>
                    <div style="width:40pt; text-align:right;">${price.toFixed(2)}</div>
                    <div style="flex:1; text-align:right;">${amt.toFixed(2)}</div>
                </div>
            `;
        }).join('');

        if (order.subtotal && Math.abs(order.subtotal - subtotal) < 2) {
            subtotal = order.subtotal;
        }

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
            <div class="print-ticket-container" style="width:226.77pt; max-width:226.77pt; margin:0 auto; padding:0; display:flex; justify-content:center;">
                <div class="exact-bill-wrap" style="width:201.4pt; max-width:201.4pt; margin:0 auto; padding-top:20pt; padding-bottom:15pt; background:#ffffff; color:#000000; font-family:'ReceiptDejaVu', Arial, sans-serif; box-sizing:border-box; text-rendering:geometricPrecision;">
                    <!-- Store Title: 11.1pt, centered, bold -->
                    <div style="text-align:center; font-size:11.1pt; line-height:11.1pt; font-weight:bold; margin-bottom:3.8pt;">
                        ${storeName}
                    </div>

                    <!-- Store Subtitle (City + GSTIN): 10.4pt, centered, normal -->
                    <div style="text-align:center; font-size:10.4pt; line-height:10.4pt; margin-bottom:7.5pt;">
                        ${cityGstin}
                    </div>

                    <!-- Divider 1 -->
                    <div style="border-top:0.35pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>

                    <!-- Customer Name -->
                    <div style="font-size:9.7pt; line-height:9.7pt; margin-bottom:7.8pt;">
                        Name: ${customerDisplay}
                    </div>

                    <!-- Divider 2 -->
                    <div style="border-top:0.28pt solid #000000; margin-bottom:9.0pt; width:100%;"></div>

                    <!-- Meta Row 1: Date & Dine In -->
                    <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:2.0pt;">
                        <div style="width:99.4pt;">Date: ${dateStr}</div>
                        <div>${orderTypeLabel}</div>
                    </div>

                    <!-- Meta Row 2: Time -->
                    <div style="font-size:9.7pt; line-height:9.7pt; margin-bottom:2.0pt;">
                        ${timeStr}
                    </div>

                    <!-- Meta Row 3: Cashier & Bill No -->
                    <div style="display:flex; font-size:9.7pt; line-height:9.7pt;">
                        <div style="width:99.4pt;">Cashier: ${cashierName}</div>
                        <div>Bill No.: ${billNo}</div>
                    </div>

                    <!-- Divider 3 -->
                    <div style="border-top:0.35pt solid #000000; margin-top:7.5pt; margin-bottom:8.0pt; width:100%;"></div>

                    <!-- Table Header -->
                    <div style="display:flex; font-size:9.3pt; line-height:9.3pt; margin-bottom:8.0pt;">
                        <div style="width:99pt; font-size:9.7pt;">Item</div>
                        <div style="width:20pt; text-align:center;">Qty.</div>
                        <div style="width:40pt; text-align:right;">Price</div>
                        <div style="flex:1; text-align:right;">Amount</div>
                    </div>

                    <!-- Divider 4 -->
                    <div style="border-top:0.35pt solid #000000; margin-bottom:9.0pt; width:100%;"></div>

                    <!-- Items Block -->
                    ${itemsBlock}

                    <!-- Divider 5 (Thick) -->
                    <div style="border-top:0.42pt solid #000000; margin-top:6.0pt; margin-bottom:9.0pt; width:100%;"></div>

                    <!-- Totals Block -->
                    <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:5.5pt;">
                        <div style="width:63.5pt;"></div>
                        <div style="width:68pt;">Total Qty: ${totalQty}</div>
                        <div style="width:25pt; text-align:right; margin-top:-5.5pt; line-height:10.5pt;">
                            <div>Sub</div>
                            <div>Total</div>
                        </div>
                        <div style="flex:1; text-align:right;">${subtotal.toFixed(2)}</div>
                    </div>

                    <!-- CGST Row -->
                    <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:3.2pt;">
                        <div style="width:69.5pt;"></div>
                        <div style="width:60pt;">CGST@${cgstRate}</div>
                        <div style="width:25pt; text-align:right;">${cgstRate}%</div>
                        <div style="flex:1; text-align:right;">${cgst.toFixed(2)}</div>
                    </div>

                    <!-- SGST Row -->
                    <div style="display:flex; font-size:9.7pt; line-height:9.7pt; margin-bottom:6.5pt;">
                        <div style="width:69.5pt;"></div>
                        <div style="width:60pt;">SGST@${sgstRate}</div>
                        <div style="width:25pt; text-align:right;">${sgstRate}%</div>
                        <div style="flex:1; text-align:right;">${sgst.toFixed(2)}</div>
                    </div>

                    <!-- Divider 6 (Thick) -->
                    <div style="border-top:0.42pt solid #000000; margin-bottom:7.0pt; width:100%;"></div>

                    <!-- Round Off Row -->
                    <div style="display:flex; font-size:8.4pt; line-height:8.4pt; margin-bottom:4.8pt;">
                        <div style="width:98.3pt;"></div>
                        <div style="width:55pt;">Round off</div>
                        <div style="flex:1; text-align:right;">${roundOffStr}</div>
                    </div>

                    <!-- Grand Total Row: 11.1pt, bold -->
                    <div style="display:flex; font-size:11.1pt; line-height:11.1pt; font-weight:bold; margin-bottom:6.5pt;">
                        <div style="width:63.5pt;"></div>
                        <div style="width:75pt;">Grand Total</div>
                        <div style="flex:1; text-align:right;">&#8377;&nbsp;${grandTotal.toFixed(2)}</div>
                    </div>

                    <!-- Divider 7 (Thick) -->
                    <div style="border-top:0.42pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>

                    <!-- Thanks: 11.1pt, centered, bold -->
                    <div style="text-align:center; font-size:11.1pt; line-height:11.1pt; font-weight:bold;">
                        Thanks
                    </div>

                    <!-- Clean bottom feed spacer for printer cutter -->
                    <div style="height:25pt; width:100%; display:block;"></div>
                </div>
            </div>
        `;
    }
    '''

text = text[:start] + new_receipt_fn + text[end:]

# In wrapPrintHtml, remove letter-spacing: 0.35pt !important;
text = text.replace('letter-spacing: 0.35pt !important;', '')

# In generateKotHtml, clean up stroke and wide letter-spacing
text = text.replace('-webkit-text-stroke:0.10px #000000;', '')
text = text.replace('letter-spacing:0.35pt;', '')

with open(app_path, 'w', encoding='utf-8') as f:
    f.write(text)

print('app.js successfully updated with centered pixel-exact bill!')
