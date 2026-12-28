import os

app_js_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js'

with open(app_js_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace generateReceiptHtml implementation with the calibrated version
old_marker = 'function generateReceiptHtml(order) {'
start_pos = content.find(old_marker)
end_marker = 'function generateKotHtml(kot) {'
end_pos = content.find(end_marker, start_pos)

new_func = """function generateReceiptHtml(order) {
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
                nameRendered = `${name}<br><span style="font-size:11.5pt;">(${variant})</span>`;
            }

            // Clean 80mm column layout: item width 96pt, Qty 25pt, Price 38pt, Amount right-aligned
            return `
                <div style="display:flex; align-items:flex-start; margin-bottom:6.5pt; font-size:12.65pt; line-height:15.0pt; font-weight:500;">
                    <div style="width:96pt; word-break:break-word; text-align:left;">${nameRendered}</div>
                    <div style="width:25pt; text-align:center;">${qty}</div>
                    <div style="width:38pt; text-align:right;">${price.toFixed(2)}</div>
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

        // ── Crafty Bean Typography & Formatting Specification ──
        // 80mm roll (226.77pt). Clean rounded sans-serif.
        // Header text (Restaurant Name & GSTIN): reduced weight by 20% (Medium 500, stroke 0.04px).
        // All other text (items, order details, taxes): increased weight by +10% (stroke 0.20px, Medium 500).
        // Grand Total & Thanks: Medium-bold 600, stroke 0.08px.
        return `
            <div class="exact-bill-wrap" style="width:226.77pt; max-width:226.77pt; margin:0 auto; padding-top:24pt; padding-bottom:20pt; background:#ffffff; color:#000000; font-family:'ReceiptDejaVu', 'Liberation Sans', Arial, Helvetica, sans-serif; box-sizing:border-box;">

                    <!-- 1. Restaurant Name: Reduced weight by 20% (Medium 500), centred, 14.4pt -->
                    <div style="text-align:center; font-size:14.4pt; line-height:1.2; font-weight:500; -webkit-text-stroke:0.04px #000000; margin-bottom:8.5pt; width:100%;">
                        ${storeName}
                    </div>

                    <!-- 2. GSTIN: Reduced weight by 20% (Medium 500), centred, 13.5pt, slightly extended horizontally -->
                    <div style="text-align:center; font-size:13.5pt; line-height:1.2; font-weight:500; -webkit-text-stroke:0.04px #000000; letter-spacing:0.5px; margin-bottom:9.0pt; width:100%;">
                        ${cityGstin}
                    </div>

                    <!-- All Other Text Container: Weight increased more by +10% (stroke 0.20px, font-weight 500) -->
                    <div style="width:206.77pt; margin-left:10.0pt; margin-right:10.0pt; -webkit-text-stroke:0.20px #000000;">
                        <!-- Divider 1 -->
                        <div style="border-top:0.40pt solid #000000; margin-bottom:8.0pt; width:100%;"></div>

                        <!-- 3. Name label -->
                        <div style="font-size:12.65pt; line-height:15.0pt; font-weight:500; padding:1.0pt 0 8.0pt 0;">
                            Name: ${customerDisplay}
                        </div>

                        <!-- Divider 2 -->
                        <div style="border-top:0.40pt solid #000000; margin-bottom:9.0pt; width:100%;"></div>

                        <!-- 4. Order Details -->
                        <div style="display:flex; justify-content:space-between; font-size:12.65pt; line-height:15.0pt; font-weight:500; margin-bottom:2.0pt;">
                            <div>Date: ${dateStr}</div>
                            <div style="width:95pt; text-align:left;">${orderTypeLabel}</div>
                        </div>

                        <div style="font-size:12.65pt; line-height:15.0pt; font-weight:500; margin-bottom:2.0pt;">
                            ${timeStr}
                        </div>

                        <div style="display:flex; justify-content:space-between; font-size:12.65pt; line-height:15.0pt; font-weight:500;">
                            <div>Cashier: ${cashierName}</div>
                            <div style="width:95pt; text-align:left;">Bill No.: ${billNo}</div>
                        </div>

                        <!-- Divider 3 -->
                        <div style="border-top:0.40pt solid #000000; margin-top:8.0pt; margin-bottom:7.5pt; width:100%;"></div>

                        <!-- 5. Table Header -->
                        <div style="display:flex; font-size:12.0pt; line-height:12.0pt; font-weight:500; margin-bottom:8.0pt;">
                            <div style="width:96pt; font-size:12.65pt; text-align:left;">Item</div>
                            <div style="width:25pt; text-align:center;">Qty.</div>
                            <div style="width:38pt; text-align:right;">Price</div>
                            <div style="flex:1; text-align:right;">Amount</div>
                        </div>

                        <!-- Divider 4 -->
                        <div style="border-top:0.40pt solid #000000; margin-bottom:9.0pt; width:100%;"></div>

                        <!-- 6. Items Block -->
                        ${itemsBlock}

                        <!-- Divider 5 (Thick) -->
                        <div style="border-top:0.55pt solid #000000; margin-bottom:7.0pt; width:100%;"></div>

                        <!-- 7. Sub / Total Row -->
                        <div style="display:flex; align-items:center; font-size:12.65pt; line-height:15.0pt; font-weight:500; margin-bottom:4.0pt;">
                            <div style="flex:1;"></div>
                            <div style="width:78pt;">Total Qty: ${totalQty}</div>
                            <div style="width:34pt; text-align:right; line-height:1.1; margin-top:-3pt;">
                                <div style="font-size:11.0pt;">Sub</div>
                                <div style="font-size:11.0pt;">Total</div>
                            </div>
                            <div style="width:52pt; text-align:right;">${subtotal.toFixed(2)}</div>
                        </div>

                        <!-- CGST -->
                        <div style="display:flex; align-items:center; font-size:12.65pt; line-height:15.0pt; font-weight:500; margin-bottom:3.5pt;">
                            <div style="flex:1;"></div>
                            <div style="width:68pt;">CGST@${cgstRate}</div>
                            <div style="width:34pt; text-align:right;">${cgstRate}%</div>
                            <div style="width:52pt; text-align:right;">${cgst.toFixed(2)}</div>
                        </div>

                        <!-- SGST -->
                        <div style="display:flex; align-items:center; font-size:12.65pt; line-height:15.0pt; font-weight:500; margin-bottom:8.0pt;">
                            <div style="flex:1;"></div>
                            <div style="width:68pt;">SGST@${sgstRate}</div>
                            <div style="width:34pt; text-align:right;">${sgstRate}%</div>
                            <div style="width:52pt; text-align:right;">${sgst.toFixed(2)}</div>
                        </div>

                        <!-- Divider 6 (Thick) -->
                        <div style="border-top:0.55pt solid #000000; margin-bottom:8.0pt; width:100%;"></div>

                        <!-- Round Off -->
                        <div style="display:flex; justify-content:space-between; font-size:11.0pt; line-height:11.0pt; font-weight:500; margin-bottom:4.0pt;">
                            <div style="flex:1;"></div>
                            <div style="width:70pt; text-align:right; padding-right:12pt;">Round off</div>
                            <div style="width:42pt; text-align:right;">${roundOffStr}</div>
                        </div>

                        <!-- 8. Grand Total: Medium-bold 600, stroke 0.08px -->
                        <div style="display:flex; justify-content:space-between; align-items:center; font-size:14.4pt; line-height:14.4pt; font-weight:600; -webkit-text-stroke:0.08px #000000; margin-bottom:8.0pt;">
                            <div style="flex:1;"></div>
                            <div style="width:90pt;">Grand Total</div>
                            <div style="flex:1; text-align:right;">&#8377; ${grandTotal.toFixed(2)}</div>
                        </div>

                        <!-- Divider 7 (Thick) -->
                        <div style="border-top:0.55pt solid #000000; margin-bottom:9.0pt; width:100%;"></div>
                    </div>

                    <!-- 9. Thanks: Medium-bold 600, stroke 0.08px -->
                    <div style="text-align:center; font-size:14.4pt; line-height:14.4pt; font-weight:600; -webkit-text-stroke:0.08px #000000; width:100%;">
                        Thanks
                    </div>

                    <!-- Bottom cutter safety feed -->
                    <div style="height:25pt; width:100%; display:block;"></div>
            </div>
        `;
    }
    window.generateReceiptHtml = generateReceiptHtml;

    """

content = content[:start_pos] + new_func + content[end_pos:]

with open(app_js_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('app.js updated cleanly!')
