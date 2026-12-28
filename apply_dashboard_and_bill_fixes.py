import re

# 1. Update app.js
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'r', encoding='utf-8') as f:
    app_code = f.read()

# Replace Order details in generateBillHtml
old_order_details = """                        <!-- 4. Order Details with Time restored above Cashier -->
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
                        </div>"""

new_order_details = """                        <!-- 4. Order Details with Time below date (no 'Time:' label) & Bold Dine In -->
                        <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:2.5pt;">
                            <div>Date: ${dateStr}</div>
                            <div style="width:85pt; text-align:left; font-size:12.5pt; font-weight:700; -webkit-text-stroke:0.25px #000000;">${orderTypeLabel}</div>
                        </div>

                        <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:2.5pt;">
                            <div>${timeStr}</div>
                            <div style="width:85pt; text-align:left;"></div>
                        </div>

                        <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450;">
                            <div>Cashier: ${cashierName}</div>
                            <div style="width:85pt; text-align:left;">Bill No.: ${billNo}</div>
                        </div>"""

assert old_order_details in app_code, "old_order_details not found in app.js"
app_code = app_code.replace(old_order_details, new_order_details)

with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'w', encoding='utf-8') as f:
    f.write(app_code)
print("Updated app.js order details (no 'Time:' label, bold Dine In) successfully!")

# 2. Update style.css
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\style.css', 'r', encoding='utf-8') as f:
    css = f.read()

# Add bulletproof overrides for analytics layout
extra_css = """
/* CRITICAL ANALYTICS LAYOUT OVERRIDES */
.view-analytics {
    position: absolute !important;
    top: 66px !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    background: #f8fafc !important;
    z-index: 55 !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: hidden !important;
}

.analytics-page-subbar {
    height: auto !important;
    min-height: auto !important;
    background: #ffffff !important;
    border-bottom: 1.5px solid #e2e8f0 !important;
    display: flex !important;
    flex-direction: column !important;
    padding: 10px 24px !important;
    flex-shrink: 0 !important;
    gap: 10px !important;
}

.analytics-subbar-top-row {
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    width: 100% !important;
    gap: 16px !important;
}

.analytics-subbar-filter-row {
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    width: 100% !important;
    gap: 12px !important;
    flex-wrap: wrap !important;
}

.analytics-title-group {
    display: flex !important;
    align-items: center !important;
    gap: 12px !important;
}

.analytics-page-badge {
    width: 38px !important;
    height: 38px !important;
    border-radius: 8px !important;
    background: #e0f2fe !important;
    color: #0284c7 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    flex-shrink: 0 !important;
}

.analytics-subbar-actions {
    display: flex !important;
    align-items: center !important;
    gap: 10px !important;
}

.analytics-kpi-grid {
    display: grid !important;
    grid-template-columns: repeat(4, 1fr) !important;
    gap: 14px !important;
}

@media (max-width: 1300px) {
    .analytics-kpi-grid {
        grid-template-columns: repeat(2, 1fr) !important;
    }
}

@media (max-width: 650px) {
    .analytics-kpi-grid {
        grid-template-columns: 1fr !important;
    }
}
"""

css += extra_css
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\style.css', 'w', encoding='utf-8') as f:
    f.write(css)
print("Updated style.css with critical overrides successfully!")

# 3. Update index.html:
# - Add inline <style> block in <head> for zero-cache dependency
# - Bump style.css?v=7.0 and app.js?v=7.0
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\index.html', 'r', encoding='utf-8') as f:
    html = f.read()

inline_style_block = f"""    <style id="analytics-bulletproof-css">
{extra_css}
    </style>
</head>"""

html = html.replace('</head>', inline_style_block)
html = re.sub(r'style\.css\?v=[\d\.]+', 'style.css?v=7.0', html)
html = re.sub(r'app\.js\?v=[\d\.]+', 'app.js?v=7.0', html)

with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print("Updated index.html with inline critical CSS and v=7.0 cache busters successfully!")
