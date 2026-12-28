with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Add timeStr definition in generateReceiptHtml
old_date = """        const yy = String(dateObj.getFullYear()).slice(-2);
        const dateStr = `${dd}/${mm}/${yy}`;"""

new_date = """        const yy = String(dateObj.getFullYear()).slice(-2);
        const dateStr = `${dd}/${mm}/${yy}`;
        const hours = String(dateObj.getHours()).padStart(2, '0');
        const mins = String(dateObj.getMinutes()).padStart(2, '0');
        const timeStr = `${hours}:${mins}`;"""

assert old_date in code, "old_date not found"
code = code.replace(old_date, new_date)

# 2. Update variant rendering in generateReceiptHtml: (Medium) +5% size
old_variant = """            const name = it.name || '';
            const variant = it.variantName || '';
            let nameRendered = name;
            if (variant) {
                nameRendered = `${name}<br><span style="font-size:10.8pt;">(${variant})</span>`;
            }"""

new_variant = """            const name = it.name || '';
            const variant = it.variantName || '';
            let nameRendered = name;
            if (variant) {
                const isMed = variant.trim().toLowerCase() === 'medium';
                const varSize = isMed ? '11.34pt' : '10.8pt';
                nameRendered = `${name}<br><span style="font-size:${varSize};">(${variant})</span>`;
            } else if (name.includes('(Medium)')) {
                nameRendered = name.replace(/\\(Medium\\)/g, '<span style="font-size:11.34pt;">(Medium)</span>');
            } else if (name.includes('(medium)')) {
                nameRendered = name.replace(/\\(medium\\)/g, '<span style="font-size:11.34pt;">(medium)</span>');
            }"""

assert old_variant in code, "old_variant not found"
code = code.replace(old_variant, new_variant)

# 3. Double the borders and add Time above Cashier in bill HTML
old_bill_body = """                        <!-- Divider 1 -->
                        <div style="border-top:0.40pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>

                        <!-- 3. Name label -->
                        <div style="font-size:12.0pt; line-height:14.2pt; font-weight:450; padding:1.0pt 0 7.5pt 0;">
                            Name: ${customerDisplay}
                        </div>

                        <!-- Divider 2 -->
                        <div style="border-top:0.40pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>

                        <!-- 4. Order Details (Time removed per request) -->
                        <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:2.5pt;">
                            <div>Date: ${dateStr}</div>
                            <div style="width:85pt; text-align:left;">${orderTypeLabel}</div>
                        </div>

                        <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450;">
                            <div>Cashier: ${cashierName}</div>
                            <div style="width:85pt; text-align:left;">Bill No.: ${billNo}</div>
                        </div>

                        <!-- Divider 3 -->
                        <div style="border-top:0.40pt solid #000000; margin-top:7.5pt; margin-bottom:7.0pt; width:100%;"></div>

                        <!-- 5. Table Header -->
                        <div style="display:flex; font-size:11.4pt; line-height:11.4pt; font-weight:450; margin-bottom:7.5pt;">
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
                        <div style="border-top:0.55pt solid #000000; margin-bottom:6.5pt; width:100%;"></div>"""

new_bill_body = """                        <!-- Divider 1 (Doubled to 0.80pt) -->
                        <div style="border-top:0.80pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>

                        <!-- 3. Name label -->
                        <div style="font-size:12.0pt; line-height:14.2pt; font-weight:450; padding:1.0pt 0 7.5pt 0;">
                            Name: ${customerDisplay}
                        </div>

                        <!-- Divider 2 (Doubled to 0.80pt) -->
                        <div style="border-top:0.80pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>

                        <!-- 4. Order Details with Time restored above Cashier -->
                        <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:2.5pt;">
                            <div>Date: ${dateStr}</div>
                            <div style="width:85pt; text-align:left;">${orderTypeLabel}</div>
                        </div>

                        <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:2.5pt;">
                            <div>Time: ${timeStr}</div>
                            <div style="width:85pt; text-align:left;"></div>
                        </div>

                        <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450;">
                            <div>Cashier: ${cashierName}</div>
                            <div style="width:85pt; text-align:left;">Bill No.: ${billNo}</div>
                        </div>

                        <!-- Divider 3 (Doubled to 0.80pt) -->
                        <div style="border-top:0.80pt solid #000000; margin-top:7.5pt; margin-bottom:7.0pt; width:100%;"></div>

                        <!-- 5. Table Header -->
                        <div style="display:flex; font-size:11.4pt; line-height:11.4pt; font-weight:450; margin-bottom:7.5pt;">
                            <div style="width:90pt; font-size:12.0pt; text-align:left;">Item</div>
                            <div style="width:24pt; text-align:center;">Qty.</div>
                            <div style="width:36pt; text-align:right;">Price</div>
                            <div style="width:45pt; text-align:right;">Amount</div>
                        </div>

                        <!-- Divider 4 (Doubled to 0.80pt) -->
                        <div style="border-top:0.80pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>

                        <!-- 6. Items Block -->
                        ${itemsBlock}

                        <!-- Divider 5 (Doubled thick to 1.10pt) -->
                        <div style="border-top:1.10pt solid #000000; margin-bottom:6.5pt; width:100%;"></div>"""

assert old_bill_body in code, "old_bill_body not found"
code = code.replace(old_bill_body, new_bill_body)

# 4. Double Divider 6 and Divider 7
old_bottom_dividers = """                        <!-- Divider 6 (Thick) -->
                        <div style="border-top:0.55pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>

                        <!-- Round Off -->
                        <div style="display:flex; justify-content:space-between; font-size:10.5pt; line-height:10.5pt; font-weight:450; margin-bottom:3.5pt;">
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
                        <div style="border-top:0.55pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>"""

new_bottom_dividers = """                        <!-- Divider 6 (Doubled thick to 1.10pt) -->
                        <div style="border-top:1.10pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>

                        <!-- Round Off -->
                        <div style="display:flex; justify-content:space-between; font-size:10.5pt; line-height:10.5pt; font-weight:450; margin-bottom:3.5pt;">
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

                        <!-- Divider 7 (Doubled thick to 1.10pt) -->
                        <div style="border-top:1.10pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>"""

assert old_bottom_dividers in code, "old_bottom_dividers not found"
code = code.replace(old_bottom_dividers, new_bottom_dividers)

with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'w', encoding='utf-8') as f:
    f.write(code)

print("Updated app.js with time, doubled borders, and (Medium) sizing!")
