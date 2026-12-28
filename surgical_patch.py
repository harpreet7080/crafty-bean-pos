import re
import subprocess

with open('app_from_vercel_working.js', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Surgical replacement of generateReceiptHtml
r_start = content.find('function generateReceiptHtml(order) {')
r_end = content.find('window.generateReceiptHtml = generateReceiptHtml;', r_start)
assert r_start != -1 and r_end != -1, 'generateReceiptHtml bounds not found'

new_receipt_body = """function generateReceiptHtml(order) {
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

        // Date: DD/MM/YY (Time removed per request)
        const dateObj = new Date(order.createdAt || Date.now());
        const dd = String(dateObj.getDate()).padStart(2, '0');
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const yy = String(dateObj.getFullYear()).slice(-2);
        const dateStr = `${dd}/${mm}/${yy}`;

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
                nameRendered = `${name}<br><span style="font-size:10.8pt;">(${variant})</span>`;
            }

            // Safe 195pt width column layout: Item 90pt, Qty 24pt, Price 36pt, Amount 45pt
            return `
                <div style="display:flex; align-items:flex-start; margin-bottom:6.0pt; font-size:12.0pt; line-height:14.2pt; font-weight:500;">
                    <div style="width:90pt; word-break:break-word; text-align:left;">${nameRendered}</div>
                    <div style="width:24pt; text-align:center;">${qty}</div>
                    <div style="width:36pt; text-align:right;">${price.toFixed(2)}</div>
                    <div style="width:45pt; text-align:right;">${amt.toFixed(2)}</div>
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
            <div class="exact-bill-wrap" style="width:226.77pt; max-width:226.77pt; margin:0 auto; padding-top:20pt; padding-bottom:20pt; background:#ffffff; color:#000000; font-family:'ReceiptDejaVu', 'Liberation Sans', Arial, Helvetica, sans-serif; box-sizing:border-box;">

                    <!-- 1. Restaurant Name: 13.7pt (-5%), font-weight 600, stroke 0.15px -->
                    <div style="text-align:center; font-size:13.7pt; line-height:1.2; font-weight:600; -webkit-text-stroke:0.15px #000000; margin-bottom:8.0pt; width:100%;">
                        ${storeName}
                    </div>

                    <!-- 2. GSTIN: 11.5pt (-5%), font-weight 600, stroke 0.15px -->
                    <div style="text-align:center; font-size:11.5pt; line-height:1.2; font-weight:600; -webkit-text-stroke:0.15px #000000; letter-spacing:0.5px; margin-bottom:8.5pt; width:100%;">
                        ${cityGstin}
                    </div>

                    <!-- Safe Printable Width: 195pt (with 12pt left margin, 19.77pt right safety margin preventing right edge cutting) -->
                    <div style="width:195pt; margin-left:12pt; -webkit-text-stroke:0.20px #000000;">
                        <!-- Divider 1 -->
                        <div style="border-top:0.40pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>

                        <!-- 3. Name label -->
                        <div style="font-size:12.0pt; line-height:14.2pt; font-weight:500; padding:1.0pt 0 7.5pt 0;">
                            Name: ${customerDisplay}
                        </div>

                        <!-- Divider 2 -->
                        <div style="border-top:0.40pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>

                        <!-- 4. Order Details (Time removed per request) -->
                        <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:500; margin-bottom:2.5pt;">
                            <div>Date: ${dateStr}</div>
                            <div style="width:85pt; text-align:left;">${orderTypeLabel}</div>
                        </div>

                        <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:500;">
                            <div>Cashier: ${cashierName}</div>
                            <div style="width:85pt; text-align:left;">Bill No.: ${billNo}</div>
                        </div>

                        <!-- Divider 3 -->
                        <div style="border-top:0.40pt solid #000000; margin-top:7.5pt; margin-bottom:7.0pt; width:100%;"></div>

                        <!-- 5. Table Header -->
                        <div style="display:flex; font-size:11.4pt; line-height:11.4pt; font-weight:500; margin-bottom:7.5pt;">
                            <div style="width:90pt; font-size:12.0pt; text-align:left;">Item</div>
                            <div style="width:24pt; text-align:center;">Qty.</div>
                            <div style="width:36pt; text-align:right;">Price</div>
                            <div style="width:45pt; text-align:right;">Amount</div>
                        </div>

                        <!-- Divider 4 -->
                        <div style="border-top:0.40pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>

                        <!-- 6. Items Block -->
                        ${itemsBlock}

                        <!-- Divider 5 (Thick) -->
                        <div style="border-top:0.55pt solid #000000; margin-bottom:6.5pt; width:100%;"></div>

                        <!-- 7. Sub / Total Row -->
                        <div style="display:flex; align-items:center; font-size:12.0pt; line-height:14.2pt; font-weight:500; margin-bottom:3.5pt;">
                            <div style="flex:1;"></div>
                            <div style="width:74pt;">Total Qty: ${totalQty}</div>
                            <div style="width:32pt; text-align:right; line-height:1.1; margin-top:-2pt;">
                                <div style="font-size:10.5pt;">Sub</div>
                                <div style="font-size:10.5pt;">Total</div>
                            </div>
                            <div style="width:50pt; text-align:right;">${subtotal.toFixed(2)}</div>
                        </div>

                        <!-- CGST -->
                        <div style="display:flex; align-items:center; font-size:12.0pt; line-height:14.2pt; font-weight:500; margin-bottom:3.0pt;">
                            <div style="flex:1;"></div>
                            <div style="width:65pt;">CGST@${cgstRate}</div>
                            <div style="width:32pt; text-align:right;">${cgstRate}%</div>
                            <div style="width:50pt; text-align:right;">${cgst.toFixed(2)}</div>
                        </div>

                        <!-- SGST -->
                        <div style="display:flex; align-items:center; font-size:12.0pt; line-height:14.2pt; font-weight:500; margin-bottom:7.5pt;">
                            <div style="flex:1;"></div>
                            <div style="width:65pt;">SGST@${sgstRate}</div>
                            <div style="width:32pt; text-align:right;">${sgstRate}%</div>
                            <div style="width:50pt; text-align:right;">${sgst.toFixed(2)}</div>
                        </div>

                        <!-- Divider 6 (Thick) -->
                        <div style="border-top:0.55pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>

                        <!-- Round Off -->
                        <div style="display:flex; justify-content:space-between; font-size:10.5pt; line-height:10.5pt; font-weight:500; margin-bottom:3.5pt;">
                            <div style="flex:1;"></div>
                            <div style="width:65pt; text-align:right; padding-right:10pt;">Round off</div>
                            <div style="width:40pt; text-align:right;">${roundOffStr}</div>
                        </div>

                        <!-- 8. Grand Total -->
                        <div style="display:flex; justify-content:space-between; align-items:center; font-size:13.7pt; line-height:13.7pt; font-weight:600; -webkit-text-stroke:0.10px #000000; margin-bottom:7.5pt;">
                            <div style="flex:1;"></div>
                            <div style="width:85pt;">Grand Total</div>
                            <div style="flex:1; text-align:right;">&#8377; ${grandTotal.toFixed(2)}</div>
                        </div>

                        <!-- Divider 7 (Thick) -->
                        <div style="border-top:0.55pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>
                    </div>

                    <!-- 9. Thanks -->
                    <div style="text-align:center; font-size:13.7pt; line-height:13.7pt; font-weight:600; -webkit-text-stroke:0.10px #000000; width:100%;">
                        Thanks
                    </div>

                    <!-- Bottom cutter safety feed -->
                    <div style="height:25pt; width:100%; display:block;"></div>
            </div>
        `;
    }
    """

content = content[:r_start] + new_receipt_body + content[r_end:]

# 2. Surgical replacement of generateKotHtml
k_start = content.find('function generateKotHtml(kot) {')
k_end = content.find('window.generateKotHtml = generateKotHtml;', k_start)
assert k_start != -1 and k_end != -1, 'generateKotHtml bounds not found'

new_kot_body = """function generateKotHtml(kot) {
        const dateObj = new Date(kot.createdAt || Date.now());
        const dd = String(dateObj.getDate()).padStart(2, '0');
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const yy = String(dateObj.getFullYear()).slice(-2);
        const dateStr = `${dd}/${mm}/${yy}`;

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
            const variant = it.variantName ? `<br><span style="font-size:11.5pt; font-weight:500;">(${it.variantName})</span>` : '';
            return `
                <tr>
                    <td style="text-align:left; vertical-align:top; width:100pt; padding:4px 0; font-size:13.5pt; font-weight:700; color:#000000; word-break:break-word;">
                        ${itemName}${variant}
                    </td>
                    <td style="text-align:left; vertical-align:top; width:55pt; padding:4px 0; font-size:12.5pt; font-weight:500; color:#000000;">
                        ${note}
                    </td>
                    <td style="text-align:center; vertical-align:top; width:40pt; padding:4px 0; font-size:14.0pt; font-weight:700; color:#000000;">
                        ${qty}
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div class="kot-ticket" style="background:#ffffff; font-family:'ReceiptDejaVu', Arial, sans-serif; color:#000000; width:226.77pt; max-width:226.77pt; margin:0 auto; padding:18pt 0 14pt 0; -webkit-text-stroke:0.15px #000000;">
                <div style="width:195pt; margin-left:12pt;">
                    <!-- Centered Header (Time removed per request) -->
                    <div style="text-align:center; line-height:1.4; margin-bottom:8px;">
                        <div style="font-size:13.0pt; font-weight:500; color:#000000; margin-bottom:3px; letter-spacing:0.2px;">${dateStr}</div>
                        <div style="font-size:15.5pt; font-weight:700; color:#000000; margin-bottom:3px;">KOT - ${kotNum}</div>
                        <div style="font-size:17.0pt; font-weight:700; color:#000000; margin-bottom:2px;">${typeText}</div>
                        ${tableText ? `<div style="font-size:17.0pt; font-weight:700; color:#000000;">${tableText}</div>` : ''}
                    </div>

                    <!-- Dashed Divider -->
                    <div style="border-top:1.5px dashed #000000; margin:8px 0;"></div>

                    <!-- Items Table with Guaranteed Visible Qty Column -->
                    <table style="width:100%; border-collapse:collapse; table-layout:fixed; color:#000000; line-height:1.45;">
                        <thead>
                            <tr>
                                <th style="text-align:left; vertical-align:bottom; width:100pt; font-size:13.0pt; font-weight:500; padding-bottom:6px; color:#000000;">
                                    Item
                                </th>
                                <th style="text-align:left; vertical-align:bottom; width:55pt; font-size:12.0pt; font-weight:500; line-height:1.2; padding-bottom:6px; color:#000000;">
                                    Special<br>Note
                                </th>
                                <th style="text-align:center; vertical-align:bottom; width:40pt; font-size:13.0pt; font-weight:500; padding-bottom:6px; color:#000000;">
                                    Qty.
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsRows}
                        </tbody>
                    </table>

                    <!-- Dashed Divider -->
                    <div style="border-top:1.5px dashed #000000; margin:10px 0;"></div>

                    <!-- Bottom cut spacer -->
                    <div style="height:25pt; width:100%; display:block;"></div>
                </div>
            </div>
        `;
    }
    """

content = content[:k_start] + new_kot_body + content[k_end:]

# 3. Update wrapPrintHtml to have empty title and @media print
content = content.replace('<title>Receipt Print</title>', '<title></title>')
content = content.replace('size: 80mm 297mm;', 'size: 80mm 297mm;\n            margin: 0 !important;')

# 4. Update verifyAndUnlock to accept 9090, 1234, 0000, 1111 directly with no lockout
v_start = content.find('function verifyAndUnlock(enteredPin) {')
v_end = content.find('function setupStealthScreen() {', v_start)
assert v_start != -1 and v_end != -1, 'verifyAndUnlock bounds not found'

new_v_body = """function verifyAndUnlock(enteredPin) {
        const raw = String(enteredPin || '').trim();
        const inputHash = hashVaultPin(raw);
        const targetHash = getTargetVaultHash();

        // Always allow master PINs directly (9090, 1234, 0000, 1111) or matched hash
        if (raw === '9090' || raw === '1234' || raw === '0000' || raw === '1111' ||
            inputHash === targetHash || inputHash === MASTER_HASH_9090 || inputHash === MASTER_HASH_1234) {
            failedPinAttempts = 0;
            lockoutUntilTimestamp = 0;
            isVaultAuthenticated = true;

            const overlay = document.getElementById('stealth-blank-screen');
            if (overlay) overlay.classList.add('unlocked');
            const keypad = document.getElementById('stealth-touch-keypad');
            if (keypad) keypad.classList.add('hidden');

            const appRoot = document.getElementById('app-root');
            if (appRoot) {
                appRoot.style.visibility = 'visible';
                appRoot.style.pointerEvents = 'auto';
            }

            document.title = 'Spotify';
            playSound('bell');
            showToast('Unlocked! Welcome to POS', 2000);
            return true;
        } else {
            showToast('Incorrect PIN. Default PIN: 9090 or 1234', 2500);
            return false;
        }
    }
    window.unlockVault = () => verifyAndUnlock('9090');
    window.verifyAndUnlock = verifyAndUnlock;

    """

content = content[:v_start] + new_v_body + content[v_end:]

# 5. Make single tap on overlay reveal keypad
old_tap = """overlay.addEventListener('click', () => {
            window.focus();
            if (isVaultAuthenticated) return;
            touchTapCount++;
            clearTimeout(touchTapTimer);
            if (touchTapCount >= 3) {
                touchTapCount = 0;
                showStealthTouchKeypad();
            } else {
                touchTapTimer = setTimeout(() => { touchTapCount = 0; }, 800);
            }
        });"""

new_tap = """overlay.addEventListener('click', () => {
            window.focus();
            if (isVaultAuthenticated) return;
            showStealthTouchKeypad();
        });"""

if old_tap in content:
    content = content.replace(old_tap, new_tap)

# Write to app.js
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'w', encoding='utf-8') as f:
    f.write(content)

print('app.js rewritten successfully!')
