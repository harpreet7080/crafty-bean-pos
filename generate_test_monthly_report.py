import calendar
import os
import subprocess

html = '''<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Monthly Sales Report - Crafty Bean</title>
<style>
  @page {
    size: A4 portrait;
    margin: 10mm;
  }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color: #1e293b;
    background: #ffffff;
    margin: 0;
    padding: 0;
    font-size: 8.5pt;
    line-height: 1.3;
  }
  .report-header {
    border-bottom: 2.5px solid #0f172a;
    padding-bottom: 8px;
    margin-bottom: 10px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }
  .brand-title {
    font-size: 18pt;
    font-weight: 800;
    letter-spacing: -0.5px;
    color: #0f172a;
    margin: 0;
    line-height: 1;
  }
  .brand-sub {
    font-size: 8.5pt;
    font-weight: 600;
    color: #475569;
    margin-top: 4px;
    letter-spacing: 0.2px;
  }
  .report-meta {
    text-align: right;
  }
  .report-badge {
    display: inline-block;
    background: #0f172a;
    color: #fff;
    font-size: 7.5pt;
    font-weight: 700;
    padding: 2.5px 8px;
    border-radius: 4px;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    margin-bottom: 3px;
  }
  .report-period {
    font-size: 12pt;
    font-weight: 800;
    color: #0f172a;
  }
  .report-gen {
    font-size: 7.5pt;
    color: #64748b;
  }

  /* KPI Summary Cards */
  .kpi-row {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 8px;
    margin-bottom: 12px;
  }
  .kpi-card {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 6px 10px;
  }
  .kpi-card.highlight {
    background: #eff6ff;
    border-color: #3b82f6;
  }
  .kpi-label {
    font-size: 7pt;
    font-weight: 700;
    text-transform: uppercase;
    color: #64748b;
    letter-spacing: 0.3px;
  }
  .kpi-val {
    font-size: 12pt;
    font-weight: 800;
    color: #0f172a;
    margin-top: 2px;
  }
  .kpi-sub {
    font-size: 6.8pt;
    color: #64748b;
    margin-top: 1px;
  }

  /* Day-by-Day Table */
  table.sales-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 8pt;
  }
  table.sales-table th {
    background: #0f172a;
    color: #ffffff;
    font-weight: 700;
    text-align: right;
    padding: 4.5px 6px;
    font-size: 7.5pt;
    letter-spacing: 0.2px;
    border: 1px solid #0f172a;
  }
  table.sales-table th:first-child,
  table.sales-table th:nth-child(2),
  table.sales-table th:nth-child(3) {
    text-align: center;
  }
  table.sales-table td {
    padding: 3.5px 6px;
    border: 1px solid #cbd5e1;
    text-align: right;
    color: #1e293b;
  }
  table.sales-table td.col-center {
    text-align: center;
  }
  table.sales-table tr:nth-child(even) td {
    background: #f8fafc;
  }
  table.sales-table tr.weekend td {
    background: #fffbeb;
  }
  table.sales-table tr.empty-day td {
    color: #94a3b8;
  }
  table.sales-table tfoot td {
    background: #0f172a !important;
    color: #ffffff !important;
    font-weight: 800;
    font-size: 8.5pt;
    border: 1px solid #0f172a;
    padding: 5px 6px;
  }

  .print-footer {
    margin-top: 10px;
    border-top: 1px solid #cbd5e1;
    padding-top: 6px;
    display: flex;
    justify-content: space-between;
    font-size: 7pt;
    color: #64748b;
  }
</style>
</head>
<body>
  <div class="report-header">
    <div>
      <div class="brand-title">Crafty Bean</div>
      <div class="brand-sub">SHAHKOT &bull; GSTIN: 03ILYPS9916L1ZU</div>
    </div>
    <div class="report-meta">
      <div class="report-badge">Monthly Sales &amp; Tax Audit</div>
      <div class="report-period">November 2026</div>
      <div class="report-gen">Generated on 11/11/2026, 22:45 | POS Terminal 1</div>
    </div>
  </div>

  <div class="kpi-row">
    <div class="kpi-card highlight">
      <div class="kpi-label">Total Revenue</div>
      <div class="kpi-val">&#8377;1,84,520.00</div>
      <div class="kpi-sub">Gross collections</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Net Sales</div>
      <div class="kpi-val">&#8377;1,75,733.33</div>
      <div class="kpi-sub">Subtotal before tax</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">GST Collected (5%)</div>
      <div class="kpi-val">&#8377;8,786.67</div>
      <div class="kpi-sub">CGST + SGST (2.5% each)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Total Orders</div>
      <div class="kpi-val">482</div>
      <div class="kpi-sub">390 Dine-In &bull; 92 Takeaway</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Daily Average</div>
      <div class="kpi-val">&#8377;6,150.67</div>
      <div class="kpi-sub">Across 30 calendar days</div>
    </div>
  </div>

  <table class="sales-table">
    <thead>
      <tr>
        <th style="width: 28px;">#</th>
        <th style="text-align: center; width: 75px;">Date</th>
        <th style="text-align: center; width: 42px;">Day</th>
        <th style="width: 48px;">Orders</th>
        <th style="width: 48px;">Dine In</th>
        <th style="width: 52px;">Takeaway</th>
        <th>Net Sales (&#8377;)</th>
        <th>CGST (&#8377;)</th>
        <th>SGST (&#8377;)</th>
        <th>Total Tax (&#8377;)</th>
        <th>Total Sales (&#8377;)</th>
        <th>Cash (&#8377;)</th>
        <th>Digital (&#8377;)</th>
      </tr>
    </thead>
    <tbody>
'''

rows = []
for d in range(1, 31):
    day_name = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][calendar.weekday(2026, 11, d)]
    is_weekend = 'weekend' if day_name in ['Sat', 'Sun'] else ''
    date_str = f"{d:02d}/11/2026"
    
    if d <= 11:
        orders = 15 + (d * 3) % 12
        dine = int(orders * 0.8)
        takeaway = orders - dine
        net = round(orders * 380.5, 2)
        cgst = round(net * 0.025, 2)
        sgst = cgst
        tax = cgst + sgst
        total = net + tax
        cash = round(total * 0.45, 2)
        digital = round(total - cash, 2)
        cls = is_weekend
    else:
        orders = 0
        dine = 0
        takeaway = 0
        net = 0.0
        cgst = 0.0
        sgst = 0.0
        tax = 0.0
        total = 0.0
        cash = 0.0
        digital = 0.0
        cls = f"empty-day {is_weekend}".strip()

    row_html = f'''<tr class="{cls}">
      <td class="col-center">{d}</td>
      <td class="col-center" style="font-weight: 600;">{date_str}</td>
      <td class="col-center" style="font-weight: 500;">{day_name}</td>
      <td style="font-weight: 600;">{orders or "-"}</td>
      <td>{dine or "-"}</td>
      <td>{takeaway or "-"}</td>
      <td>{net:,.2f}</td>
      <td>{cgst:,.2f}</td>
      <td>{sgst:,.2f}</td>
      <td>{tax:,.2f}</td>
      <td style="font-weight: 700;">{total:,.2f}</td>
      <td>{cash:,.2f}</td>
      <td>{digital:,.2f}</td>
    </tr>'''
    rows.append(row_html)

html += '\n'.join(rows)
html += '''
    </tbody>
    <tfoot>
      <tr>
        <td colspan="3" style="text-align: center;">MONTHLY GRAND TOTALS</td>
        <td style="text-align: right;">482</td>
        <td style="text-align: right;">390</td>
        <td style="text-align: right;">92</td>
        <td style="text-align: right;">1,75,733.33</td>
        <td style="text-align: right;">4,393.33</td>
        <td style="text-align: right;">4,393.33</td>
        <td style="text-align: right;">8,786.67</td>
        <td style="text-align: right;">1,84,520.00</td>
        <td style="text-align: right;">83,034.00</td>
        <td style="text-align: right;">1,01,486.00</td>
      </tr>
    </tfoot>
  </table>

  <div class="print-footer">
    <div>Crafty Bean POS &bull; Confidential Business Audit Report</div>
    <div>Complete Calendar Breakdown (1st to 30th) &bull; Verified Authenticated Record</div>
  </div>
</body>
</html>'''

with open('test_monthly_report.html', 'w', encoding='utf-8') as f:
    f.write(html)
print('Successfully wrote test_monthly_report.html')
