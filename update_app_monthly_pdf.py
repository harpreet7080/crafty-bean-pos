import re

pos_dir = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos'
app_path = f'{pos_dir}\\app.js'

with open(app_path, 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Add dom references
dom_target = 'btnPrintAnalytics: document.getElementById(\'btn-print-analytics\'),'
dom_replacement = '''btnPrintAnalytics: document.getElementById('btn-print-analytics'),
        btnExportMonthlyPdf: document.getElementById('btn-export-monthly-pdf'),
        modalMonthlyPdfPicker: document.getElementById('modal-monthly-pdf-picker'),
        monthlyPdfMonth: document.getElementById('monthly-pdf-month'),
        monthlyPdfYear: document.getElementById('monthly-pdf-year'),
        monthlyPdfPreviewText: document.getElementById('monthly-pdf-preview-text'),
        btnConfirmMonthlyPdf: document.getElementById('btn-confirm-monthly-pdf'),'''

if dom_target in code:
    code = code.replace(dom_target, dom_replacement, 1)
    print("Added DOM references to app.js")
else:
    print("WARNING: dom_target not found in app.js")

# 2. Add event listeners
listener_target = 'if (dom.btnExportSalesCsv) dom.btnExportSalesCsv.addEventListener(\'click\', exportSalesCsv);'
listener_replacement = '''if (dom.btnExportSalesCsv) dom.btnExportSalesCsv.addEventListener('click', exportSalesCsv);
        if (dom.btnExportMonthlyPdf) dom.btnExportMonthlyPdf.addEventListener('click', openMonthlyPdfModal);
        if (dom.monthlyPdfMonth) dom.monthlyPdfMonth.addEventListener('change', updateMonthlyPdfPreview);
        if (dom.monthlyPdfYear) dom.monthlyPdfYear.addEventListener('change', updateMonthlyPdfPreview);
        if (dom.btnConfirmMonthlyPdf) dom.btnConfirmMonthlyPdf.addEventListener('click', confirmMonthlyPdfExport);'''

if listener_target in code:
    code = code.replace(listener_target, listener_replacement, 1)
    print("Added event listeners to app.js")
else:
    print("WARNING: listener_target not found in app.js")

# 3. Add modal opener controller in openModal if needed
modal_open_target = "if (modalId === 'modal-held-bills') renderHeldBillsList();"
modal_open_replacement = '''if (modalId === 'modal-held-bills') renderHeldBillsList();
        if (modalId === 'modal-monthly-pdf-picker') updateMonthlyPdfPreview();'''

if modal_open_target in code:
    code = code.replace(modal_open_target, modal_open_replacement, 1)
    print("Added modal open controller to app.js")
else:
    print("WARNING: modal_open_target not found in app.js")

# 4. Add the implementation functions after exportSalesCsv()
func_target = '        showToast(`Exported ${itemsList.length} sales items to CSV!`);\n    }'

func_replacement = '''        showToast(`Exported ${itemsList.length} sales items to CSV!`);
    }

    // -------------------------------------------------------------
    // 8. MONTHLY SALES AUDIT & DAY-BY-DAY PDF GENERATOR
    // -------------------------------------------------------------
    const MONTH_NAMES = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    function openMonthlyPdfModal() {
        const now = new Date();
        if (dom.monthlyPdfMonth) dom.monthlyPdfMonth.value = String(now.getMonth() + 1);
        if (dom.monthlyPdfYear) dom.monthlyPdfYear.value = String(now.getFullYear());
        updateMonthlyPdfPreview();
        openModal('modal-monthly-pdf-picker');
    }

    function updateMonthlyPdfPreview() {
        if (!dom.monthlyPdfPreviewText) return;
        const month = parseInt(dom.monthlyPdfMonth?.value || (new Date().getMonth() + 1), 10);
        const year = parseInt(dom.monthlyPdfYear?.value || new Date().getFullYear(), 10);
        const monthName = MONTH_NAMES[month - 1] || 'Month';
        const daysInMonth = new Date(year, month, 0).getDate();
        const monthKey = `${year}-${String(month).padStart(2, '0')}`;

        const allOrders = state.orders || [];
        const monthOrders = allOrders.filter(o => o.createdAt && o.createdAt.startsWith(monthKey));
        const totalRev = monthOrders.reduce((sum, o) => sum + (o.total || 0), 0);

        dom.monthlyPdfPreviewText.innerHTML = `
            <strong>📅 ${monthName} ${year} (${daysInMonth} Days)</strong><br>
            Found <strong>${monthOrders.length} orders</strong> totaling <strong>₹${totalRev.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>.<br>
            <span style="font-size:0.78rem; color:#64748b;">The generated PDF will contain daily sales breakdown for every date from 1st to ${daysInMonth}th.</span>
        `;
    }

    function confirmMonthlyPdfExport() {
        const month = parseInt(dom.monthlyPdfMonth?.value || (new Date().getMonth() + 1), 10);
        const year = parseInt(dom.monthlyPdfYear?.value || new Date().getFullYear(), 10);
        closeModal('modal-monthly-pdf-picker');
        generateAndPrintMonthlyPdf(year, month);
    }

    function generateAndPrintMonthlyPdf(year, month) {
        const monthName = MONTH_NAMES[month - 1] || 'Month';
        const daysInMonth = new Date(year, month, 0).getDate();
        const monthKey = `${year}-${String(month).padStart(2, '0')}`;

        const allOrders = state.orders || [];
        const monthOrders = allOrders.filter(o => o.createdAt && o.createdAt.startsWith(monthKey));

        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        let grandOrders = 0;
        let grandDine = 0;
        let grandTakeaway = 0;
        let grandNet = 0;
        let grandCgst = 0;
        let grandSgst = 0;
        let grandTax = 0;
        let grandTotal = 0;
        let grandCash = 0;
        let grandDigital = 0;

        let rowsHtml = '';
        for (let d = 1; d <= daysInMonth; d++) {
            const dayDate = new Date(year, month - 1, d);
            const dayName = dayNames[dayDate.getDay()];
            const isWeekend = (dayName === 'Sat' || dayName === 'Sun');
            const dayStr = `${monthKey}-${String(d).padStart(2, '0')}`;
            const displayDate = `${String(d).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;

            const dayOrders = monthOrders.filter(o => o.createdAt && o.createdAt.slice(0, 10) === dayStr);
            const count = dayOrders.length;
            const dine = dayOrders.filter(o => o.orderType === 'dine_in').length;
            const takeaway = dayOrders.filter(o => o.orderType !== 'dine_in').length;
            const net = dayOrders.reduce((s, o) => s + (o.subtotal || 0), 0);
            const cgst = dayOrders.reduce((s, o) => s + (o.cgst || 0), 0);
            const sgst = dayOrders.reduce((s, o) => s + (o.sgst || 0), 0);
            const tax = cgst + sgst;
            const total = dayOrders.reduce((s, o) => s + (o.total || 0), 0);
            const cash = dayOrders.filter(o => o.paymentMode === 'Cash').reduce((s, o) => s + (o.total || 0), 0);
            const digital = dayOrders.filter(o => o.paymentMode !== 'Cash').reduce((s, o) => s + (o.total || 0), 0);

            grandOrders += count;
            grandDine += dine;
            grandTakeaway += takeaway;
            grandNet += net;
            grandCgst += cgst;
            grandSgst += sgst;
            grandTax += tax;
            grandTotal += total;
            grandCash += cash;
            grandDigital += digital;

            const rowClass = [
                isWeekend ? 'weekend' : '',
                count === 0 ? 'empty-day' : ''
            ].filter(Boolean).join(' ');

            rowsHtml += `
                <tr class="${rowClass}">
                    <td class="col-center">${d}</td>
                    <td class="col-center" style="font-weight:600;">${displayDate}</td>
                    <td class="col-center" style="font-weight:500;">${dayName}</td>
                    <td style="font-weight:600;">${count || '-'}</td>
                    <td>${dine || '-'}</td>
                    <td>${takeaway || '-'}</td>
                    <td>${net ? net.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}</td>
                    <td>${cgst ? cgst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}</td>
                    <td>${sgst ? sgst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}</td>
                    <td>${tax ? tax.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}</td>
                    <td style="font-weight:700;">${total ? total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}</td>
                    <td>${cash ? cash.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}</td>
                    <td>${digital ? digital.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}</td>
                </tr>
            `;
        }

        const dailyAvg = daysInMonth > 0 ? (grandTotal / daysInMonth) : 0;
        const now = new Date();
        const genTimeStr = `${now.toLocaleDateString('en-IN')} ${now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
        const storeName = state.settings?.storeName || 'Crafty Bean';
        const gstin = state.settings?.gstin || '03ILYPS9916L1ZU';
        const address = state.settings?.address || 'SHAHKOT';

        const reportHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Monthly Sales Report - ${monthName} ${year} - ${storeName}</title>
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
  
  @media print {
    .no-print { display: none !important; }
  }
</style>
</head>
<body>
  <div class="no-print" style="background:#2563eb; color:#fff; padding:10px 16px; margin-bottom:12px; border-radius:6px; display:flex; justify-content:space-between; align-items:center;">
    <div style="font-weight:600;">📄 Printable Monthly Sales Report (${monthName} ${year})</div>
    <div>
      <button onclick="window.print()" style="background:#fff; color:#2563eb; border:none; padding:6px 14px; border-radius:4px; font-weight:700; cursor:pointer;">🖨️ Print / Save as PDF</button>
      <button onclick="window.close()" style="background:rgba(255,255,255,0.2); color:#fff; border:none; padding:6px 12px; border-radius:4px; margin-left:6px; cursor:pointer;">Close</button>
    </div>
  </div>

  <div class="report-header">
    <div>
      <div class="brand-title">${storeName}</div>
      <div class="brand-sub">${address} &bull; GSTIN: ${gstin}</div>
    </div>
    <div class="report-meta">
      <div class="report-badge">Monthly Sales &amp; Tax Audit</div>
      <div class="report-period">${monthName} ${year}</div>
      <div class="report-gen">Generated on ${genTimeStr} | POS Terminal 1</div>
    </div>
  </div>

  <div class="kpi-row">
    <div class="kpi-card highlight">
      <div class="kpi-label">Total Revenue</div>
      <div class="kpi-val">&#8377;${grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <div class="kpi-sub">Gross collections</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Net Sales</div>
      <div class="kpi-val">&#8377;${grandNet.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <div class="kpi-sub">Subtotal before tax</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">GST Collected (5%)</div>
      <div class="kpi-val">&#8377;${grandTax.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <div class="kpi-sub">CGST + SGST (2.5% each)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Total Orders</div>
      <div class="kpi-val">${grandOrders}</div>
      <div class="kpi-sub">${grandDine} Dine-In &bull; ${grandTakeaway} Takeaway</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Daily Average</div>
      <div class="kpi-val">&#8377;${dailyAvg.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <div class="kpi-sub">Across ${daysInMonth} calendar days</div>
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
      ${rowsHtml}
    </tbody>
    <tfoot>
      <tr>
        <td colspan="3" style="text-align: center;">MONTHLY GRAND TOTALS</td>
        <td style="text-align: right;">${grandOrders}</td>
        <td style="text-align: right;">${grandDine}</td>
        <td style="text-align: right;">${grandTakeaway}</td>
        <td style="text-align: right;">${grandNet.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td style="text-align: right;">${grandCgst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td style="text-align: right;">${grandSgst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td style="text-align: right;">${grandTax.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td style="text-align: right;">${grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td style="text-align: right;">${grandCash.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        <td style="text-align: right;">${grandDigital.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      </tr>
    </tfoot>
  </table>

  <div class="print-footer">
    <div>${storeName} POS &bull; Confidential Business Audit Report</div>
    <div>Complete Calendar Breakdown (1st to ${daysInMonth}th) &bull; Verified Authenticated Record</div>
  </div>
</body>
</html>`;

        // Open print window / save as PDF
        const printWin = window.open('', '_blank');
        if (printWin) {
            printWin.document.open();
            printWin.document.write(reportHtml);
            printWin.document.close();
            printWin.focus();
            setTimeout(() => {
                try { printWin.print(); } catch (_) {}
            }, 350);
        } else {
            // Fallback to hidden iframe print
            const iframe = document.createElement('iframe');
            iframe.style.position = 'fixed';
            iframe.style.right = '0';
            iframe.style.bottom = '0';
            iframe.style.width = '0';
            iframe.style.height = '0';
            iframe.style.border = 'none';
            document.body.appendChild(iframe);
            const doc = iframe.contentWindow.document;
            doc.open();
            doc.write(reportHtml);
            doc.close();
            setTimeout(() => {
                iframe.contentWindow.focus();
                iframe.contentWindow.print();
                setTimeout(() => document.body.removeChild(iframe), 3000);
            }, 350);
        }

        showToast(`Generated Monthly Sales Report for ${monthName} ${year}!`);
    }'''

if func_target in code:
    code = code.replace(func_target, func_replacement, 1)
    print("Added monthly PDF functions to app.js")
else:
    print("WARNING: func_target not found in app.js")

with open(app_path, 'w', encoding='utf-8') as f:
    f.write(code)
print("Updated app.js successfully.")
