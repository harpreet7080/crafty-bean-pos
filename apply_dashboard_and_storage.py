with open('app.js', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Update dom object
old_dom_analytics = "analyticsMonthSelect: document.getElementById('analytics-month-select'),"
new_dom_analytics = """analyticsMonthSelect: document.getElementById('analytics-month-select'),
        analyticsFilterDate: document.getElementById('analytics-filter-date'),
        analyticsFilterMonth: document.getElementById('analytics-filter-month'),
        analyticsFilterYear: document.getElementById('analytics-filter-year'),
        analyticsRangeFrom: document.getElementById('analytics-range-from'),
        analyticsRangeTo: document.getElementById('analytics-range-to'),
        btnApplyAnalyticsRange: document.getElementById('btn-apply-analytics-range'),
        btnResetAnalyticsFilters: document.getElementById('btn-reset-analytics-filters'),
        btnClearAllHeld: document.getElementById('btn-clear-all-held'),"""

code = code.replace(old_dom_analytics, new_dom_analytics, 1)

# 2. Update pullAndMergeOnlineDatabase to respect cleared flags and Vercel Blob sync
pull_start = code.find('async function pullAndMergeOnlineDatabase() {')
pull_end = code.find('async function initApp() {', pull_start)

new_pull_func = """async function pullAndMergeOnlineDatabase() {
        if (!navigator.onLine) return;
        try {
            const res = await fetch('/api/db', { cache: 'no-store' });
            if (!res.ok) return;
            const serverDb = await res.json();
            if (!serverDb || typeof serverDb !== 'object') return;

            let updated = false;

            // 1. Merge Orders
            if (Array.isArray(serverDb.orders)) {
                if (localStorage.getItem('spotify_orders_cleared') === 'true' && state.orders.length === 0) {
                    // Orders intentionally cleared by user - enforce empty state
                    state.orders = [];
                } else if (serverDb.orders.length > 0) {
                    const localMap = new Map();
                    // Local state takes precedence
                    state.orders.forEach(o => localMap.set(String(o.id || o.billNo), o));
                    serverDb.orders.forEach(so => {
                        const k = String(so.id || so.billNo);
                        if (!localMap.has(k)) {
                            localMap.set(k, so);
                            updated = true;
                        }
                    });
                    state.orders = Array.from(localMap.values());
                }
            }

            // 2. Merge Held Bills
            if (Array.isArray(serverDb.heldBills)) {
                if (localStorage.getItem('spotify_held_cleared') === 'true' && state.heldBills.length === 0) {
                    state.heldBills = [];
                } else if (state.heldBills.length === 0 && serverDb.heldBills.length > 0) {
                    state.heldBills = serverDb.heldBills;
                    updated = true;
                }
            }

            // 3. Load categories/items if missing
            if ((!state.categories || !state.categories.length) && Array.isArray(serverDb.categories) && serverDb.categories.length) {
                state.categories = serverDb.categories;
                updated = true;
            }
            if ((!state.items || !state.items.length) && Array.isArray(serverDb.items) && serverDb.items.length) {
                state.items = serverDb.items;
                updated = true;
            }

            if (updated) {
                saveStateToStorage();
                renderCategories();
                renderItems();
                renderRecentOrdersCards();
                updateHoldBadge();
            }

            // Sync back state
            pushLocalStateToOnlineDb();
        } catch (_) {}
    }

    """

code = code[:pull_start] + new_pull_func + code[pull_end:]

# 3. Update bindEvents for Analytics & Held Bills
bind_old_analytics = """        if (dom.analyticsPeriodFilters) {
            dom.analyticsPeriodFilters.addEventListener('click', (e) => {
                const btn = e.target.closest('.analytics-pill');
                if (!btn) return;
                dom.analyticsPeriodFilters.querySelectorAll('.analytics-pill').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.analyticsPeriod = btn.dataset.period;
                if (dom.analyticsMonthSelect) dom.analyticsMonthSelect.value = 'none';
                state.analyticsMonth = 'none';
                renderAnalyticsDashboard();
            });
        }

        if (dom.analyticsMonthSelect) {
            dom.analyticsMonthSelect.addEventListener('change', (e) => {
                if (e.target.value !== 'none') {
                    dom.analyticsPeriodFilters.querySelectorAll('.analytics-pill').forEach(b => b.classList.remove('active'));
                    state.analyticsPeriod = 'month';
                    state.analyticsMonth = e.target.value;
                } else {
                    state.analyticsPeriod = 'today';
                    const todayBtn = dom.analyticsPeriodFilters.querySelector('[data-period="today"]');
                    if (todayBtn) todayBtn.classList.add('active');
                }
                renderAnalyticsDashboard();
            });
        }"""

bind_new_analytics = """        // Analytics Quick Filter Pills
        if (dom.analyticsPeriodFilters) {
            dom.analyticsPeriodFilters.addEventListener('click', (e) => {
                const btn = e.target.closest('.analytics-pill');
                if (!btn) return;
                dom.analyticsPeriodFilters.querySelectorAll('.analytics-pill').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.analyticsPeriod = btn.dataset.period;
                
                // Clear inputs
                if (dom.analyticsFilterDate) dom.analyticsFilterDate.value = '';
                if (dom.analyticsFilterMonth) dom.analyticsFilterMonth.value = '';
                if (dom.analyticsFilterYear) dom.analyticsFilterYear.value = '';
                if (dom.analyticsRangeFrom) dom.analyticsRangeFrom.value = '';
                if (dom.analyticsRangeTo) dom.analyticsRangeTo.value = '';
                renderAnalyticsDashboard();
            });
        }

        // Specific Day Filter (e.g. 15 Oct 2026)
        if (dom.analyticsFilterDate) {
            dom.analyticsFilterDate.addEventListener('change', (e) => {
                if (e.target.value) {
                    if (dom.analyticsPeriodFilters) dom.analyticsPeriodFilters.querySelectorAll('.analytics-pill').forEach(b => b.classList.remove('active'));
                    state.analyticsPeriod = 'specific_date';
                    state.analyticsSpecificDate = e.target.value;
                    if (dom.analyticsFilterMonth) dom.analyticsFilterMonth.value = '';
                    if (dom.analyticsFilterYear) dom.analyticsFilterYear.value = '';
                    if (dom.analyticsRangeFrom) dom.analyticsRangeFrom.value = '';
                    if (dom.analyticsRangeTo) dom.analyticsRangeTo.value = '';
                    renderAnalyticsDashboard();
                }
            });
        }

        // Specific Month Filter (e.g. Oct 2026)
        if (dom.analyticsFilterMonth) {
            dom.analyticsFilterMonth.addEventListener('change', (e) => {
                if (e.target.value) {
                    if (dom.analyticsPeriodFilters) dom.analyticsPeriodFilters.querySelectorAll('.analytics-pill').forEach(b => b.classList.remove('active'));
                    state.analyticsPeriod = 'specific_month';
                    state.analyticsSpecificMonth = e.target.value;
                    if (dom.analyticsFilterDate) dom.analyticsFilterDate.value = '';
                    if (dom.analyticsFilterYear) dom.analyticsFilterYear.value = '';
                    if (dom.analyticsRangeFrom) dom.analyticsRangeFrom.value = '';
                    if (dom.analyticsRangeTo) dom.analyticsRangeTo.value = '';
                    renderAnalyticsDashboard();
                }
            });
        }

        // Specific Year Filter (e.g. 2026)
        if (dom.analyticsFilterYear) {
            dom.analyticsFilterYear.addEventListener('change', (e) => {
                if (e.target.value) {
                    if (dom.analyticsPeriodFilters) dom.analyticsPeriodFilters.querySelectorAll('.analytics-pill').forEach(b => b.classList.remove('active'));
                    state.analyticsPeriod = 'specific_year';
                    state.analyticsSpecificYear = e.target.value;
                    if (dom.analyticsFilterDate) dom.analyticsFilterDate.value = '';
                    if (dom.analyticsFilterMonth) dom.analyticsFilterMonth.value = '';
                    if (dom.analyticsRangeFrom) dom.analyticsRangeFrom.value = '';
                    if (dom.analyticsRangeTo) dom.analyticsRangeTo.value = '';
                    renderAnalyticsDashboard();
                }
            });
        }

        // Custom Date Range Apply Button
        if (dom.btnApplyAnalyticsRange) {
            dom.btnApplyAnalyticsRange.addEventListener('click', () => {
                const from = dom.analyticsRangeFrom ? dom.analyticsRangeFrom.value : '';
                const to = dom.analyticsRangeTo ? dom.analyticsRangeTo.value : '';
                if (!from || !to) {
                    showToast('Please select both From and To dates');
                    return;
                }
                if (from > to) {
                    showToast('From date cannot be after To date');
                    return;
                }
                if (dom.analyticsPeriodFilters) dom.analyticsPeriodFilters.querySelectorAll('.analytics-pill').forEach(b => b.classList.remove('active'));
                state.analyticsPeriod = 'custom_range';
                state.analyticsRangeStart = from;
                state.analyticsRangeEnd = to;
                if (dom.analyticsFilterDate) dom.analyticsFilterDate.value = '';
                if (dom.analyticsFilterMonth) dom.analyticsFilterMonth.value = '';
                if (dom.analyticsFilterYear) dom.analyticsFilterYear.value = '';
                renderAnalyticsDashboard();
            });
        }

        // Reset Filter Button
        if (dom.btnResetAnalyticsFilters) {
            dom.btnResetAnalyticsFilters.addEventListener('click', () => {
                state.analyticsPeriod = 'today';
                if (dom.analyticsPeriodFilters) {
                    dom.analyticsPeriodFilters.querySelectorAll('.analytics-pill').forEach(b => {
                        b.classList.toggle('active', b.dataset.period === 'today');
                    });
                }
                if (dom.analyticsFilterDate) dom.analyticsFilterDate.value = '';
                if (dom.analyticsFilterMonth) dom.analyticsFilterMonth.value = '';
                if (dom.analyticsFilterYear) dom.analyticsFilterYear.value = '';
                if (dom.analyticsRangeFrom) dom.analyticsRangeFrom.value = '';
                if (dom.analyticsRangeTo) dom.analyticsRangeTo.value = '';
                renderAnalyticsDashboard();
            });
        }

        // Clear All Held Orders Button
        if (dom.btnClearAllHeld) {
            dom.btnClearAllHeld.addEventListener('click', () => clearAllHeldBills());
        }"""

code = code.replace(bind_old_analytics, bind_new_analytics, 1)

# 4. Update clearAllOrders and add clearAllHeldBills
clear_orders_start = code.find('async function clearAllOrders() {')
clear_orders_end = code.find('// 4. KDS Cards Grid', clear_orders_start)

new_clear_funcs = """async function clearAllOrders() {
        if (!state.orders || state.orders.length === 0) {
            showToast('Order history is already empty');
            return false;
        }

        const count = state.orders.length;
        state.orders = [];
        localStorage.setItem('spotify_orders_cleared', 'true');
        saveStateToStorage();

        try {
            await fetch('/api/orders/clear-all', { method: 'POST' });
            await fetch('/api/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orders: [] })
            });
        } catch (err) {
            console.warn('Clear orders sync notice:', err);
        }

        renderRecentOrdersCards();
        renderOrdersList();
        renderAnalyticsDashboard();
        showToast(`All ${count} orders permanently cleared from history and cloud`);
        return true;
    }
    window.clearAllOrders = clearAllOrders;

    async function clearAllHeldBills() {
        if (!state.heldBills || state.heldBills.length === 0) {
            showToast('No held bills to clear');
            return false;
        }

        const count = state.heldBills.length;
        state.heldBills = [];
        localStorage.setItem('spotify_held_cleared', 'true');
        saveStateToStorage();

        try {
            await fetch('/api/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ heldBills: [] })
            });
        } catch (err) {
            console.warn('Clear held bills sync notice:', err);
        }

        updateHoldBadge();
        renderHeldBillsList();
        showToast(`All ${count} held orders deleted permanently`);
        return true;
    }
    window.clearAllHeldBills = clearAllHeldBills;

    """

code = code[:clear_orders_start] + new_clear_funcs + code[clear_orders_end:]

# 5. Update getAnalyticsOrders & renderSalesTrendChart
get_orders_start = code.find('function getAnalyticsOrders() {')
get_orders_end = code.find('function renderSalesTrendChart(', get_orders_start)

new_get_orders = """function getAnalyticsOrders() {
        const allOrders = state.orders || [];
        const now = new Date();
        const todayStr = now.toISOString().slice(0, 10);
        const yest = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const yestStr = yest.toISOString().slice(0, 10);
        const ms7Days = 7 * 24 * 60 * 60 * 1000;
        const ms30Days = 30 * 24 * 60 * 60 * 1000;
        const currentMonthStr = now.toISOString().slice(0, 7);
        const currentYearStr = String(now.getFullYear());

        let filtered = [];
        let label = 'Today';
        let viewType = 'hourly'; // 'hourly', 'daily', 'monthly'

        // 1. Specific Date Picker (User picked an exact day, e.g. "2026-10-15")
        if (state.analyticsPeriod === 'specific_date' && state.analyticsSpecificDate) {
            filtered = allOrders.filter(o => o.createdAt && o.createdAt.slice(0, 10) === state.analyticsSpecificDate);
            const dObj = new Date(state.analyticsSpecificDate + 'T12:00:00');
            label = dObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
            viewType = 'hourly';
        }
        // 2. Specific Month Picker (User picked e.g. "2026-10")
        else if (state.analyticsPeriod === 'specific_month' && state.analyticsSpecificMonth) {
            filtered = allOrders.filter(o => o.createdAt && o.createdAt.slice(0, 7) === state.analyticsSpecificMonth);
            const [y, m] = state.analyticsSpecificMonth.split('-');
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
            label = `${monthNames[parseInt(m, 10) - 1]} ${y}`;
            viewType = 'daily';
        }
        // 3. Specific Year Dropdown (User picked e.g. "2026")
        else if (state.analyticsPeriod === 'specific_year' && state.analyticsSpecificYear) {
            filtered = allOrders.filter(o => o.createdAt && o.createdAt.slice(0, 4) === String(state.analyticsSpecificYear));
            label = `Year ${state.analyticsSpecificYear}`;
            viewType = 'monthly';
        }
        // 4. Custom Date Range
        else if (state.analyticsPeriod === 'custom_range' && state.analyticsRangeStart && state.analyticsRangeEnd) {
            filtered = allOrders.filter(o => {
                if (!o.createdAt) return false;
                const d = o.createdAt.slice(0, 10);
                return d >= state.analyticsRangeStart && d <= state.analyticsRangeEnd;
            });
            const d1 = new Date(state.analyticsRangeStart + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
            const d2 = new Date(state.analyticsRangeEnd + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
            label = `${d1} – ${d2}`;
            viewType = 'daily';
        }
        // 5. Yesterday
        else if (state.analyticsPeriod === 'yesterday') {
            filtered = allOrders.filter(o => o.createdAt && o.createdAt.slice(0, 10) === yestStr);
            label = 'Yesterday';
            viewType = 'hourly';
        }
        // 6. Last 7 Days
        else if (state.analyticsPeriod === '7days') {
            const cutoff = now.getTime() - ms7Days;
            filtered = allOrders.filter(o => o.createdAt && new Date(o.createdAt).getTime() >= cutoff);
            label = 'Last 7 Days';
            viewType = 'daily';
        }
        // 7. Last 30 Days
        else if (state.analyticsPeriod === '30days') {
            const cutoff = now.getTime() - ms30Days;
            filtered = allOrders.filter(o => o.createdAt && new Date(o.createdAt).getTime() >= cutoff);
            label = 'Last 30 Days';
            viewType = 'daily';
        }
        // 8. This Month
        else if (state.analyticsPeriod === 'this_month') {
            filtered = allOrders.filter(o => o.createdAt && o.createdAt.slice(0, 7) === currentMonthStr);
            label = 'This Month (' + now.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) + ')';
            viewType = 'daily';
        }
        // 9. This Year
        else if (state.analyticsPeriod === 'this_year') {
            filtered = allOrders.filter(o => o.createdAt && o.createdAt.slice(0, 4) === currentYearStr);
            label = `This Year (${currentYearStr})`;
            viewType = 'monthly';
        }
        // 10. All Time
        else if (state.analyticsPeriod === 'all_time') {
            filtered = [...allOrders];
            label = 'All Time History';
            viewType = 'monthly';
        }
        // 11. Default: Today
        else {
            filtered = allOrders.filter(o => o.createdAt && o.createdAt.slice(0, 10) === todayStr);
            label = 'Today (' + now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ')';
            viewType = 'hourly';
        }

        return { filtered, label, viewType, todayStr, yestStr, ms7Days, ms30Days, currentMonthStr, currentYearStr };
    }

    """

code = code[:get_orders_start] + new_get_orders + code[get_orders_end:]

# 6. Update renderSalesTrendChart to support hourly, daily, and monthly views seamlessly
chart_start = code.find('function renderSalesTrendChart(')
chart_end = code.find('function renderCategoryPieChart(', chart_start)

new_chart_func = """function renderSalesTrendChart(orders, pLabel) {
        if (!dom.salesTrendSvg) return;

        const isRevenue = state.analyticsMetric === 'revenue';
        if (dom.trendGraphSubtext) {
            dom.trendGraphSubtext.textContent = `${isRevenue ? 'Net Revenue (₹)' : 'Order Volume'} progression across ${pLabel}`;
        }

        const { viewType } = getAnalyticsOrders();
        let points = [];

        if (viewType === 'hourly') {
            // Hours 10:00 to 23:00
            for (let h = 10; h <= 23; h++) {
                const hourOrders = orders.filter(o => {
                    const d = new Date(o.createdAt);
                    return d.getHours() === h;
                });
                const val = isRevenue ? hourOrders.reduce((s, o) => s + (o.total || 0), 0) : hourOrders.length;
                const hLabel = h === 12 ? '12 PM' : (h > 12 ? `${h - 12} PM` : `${h} AM`);
                points.push({ label: hLabel, val });
            }
        } else if (viewType === 'monthly') {
            // 12 calendar months for selected year or all-time
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const targetYear = state.analyticsSpecificYear || new Date().getFullYear();
            for (let m = 1; m <= 12; m++) {
                const mmStr = String(m).padStart(2, '0');
                const ymPrefix = `${targetYear}-${mmStr}`;
                const mOrders = orders.filter(o => o.createdAt && o.createdAt.startsWith(ymPrefix));
                const val = isRevenue ? mOrders.reduce((s, o) => s + (o.total || 0), 0) : mOrders.length;
                points.push({ label: monthNames[m - 1], val });
            }
        } else {
            // Daily view (for month, 7 days, 30 days, or range)
            const map = new Map();
            orders.forEach(o => {
                if (!o.createdAt) return;
                const dayStr = o.createdAt.slice(0, 10);
                const val = isRevenue ? (o.total || 0) : 1;
                map.set(dayStr, (map.get(dayStr) || 0) + val);
            });
            const sortedDays = Array.from(map.keys()).sort();
            if (sortedDays.length > 0) {
                sortedDays.forEach(dayStr => {
                    const d = new Date(dayStr + 'T12:00:00');
                    const dLabel = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                    points.push({ label: dLabel, val: map.get(dayStr) });
                });
            } else {
                points = [{ label: '1st', val: 0 }, { label: '10th', val: 0 }, { label: '20th', val: 0 }, { label: '30th', val: 0 }];
            }
        }

        // SVG Canvas Specs
        const svgW = 760;
        const svgH = 280;
        const padLeft = 65;
        const padRight = 30;
        const padTop = 25;
        const padBot = 45;
        const plotW = svgW - padLeft - padRight;
        const plotH = svgH - padTop - padBot;

        const maxRaw = Math.max(...points.map(p => p.val), 0);
        let niceMax = maxRaw === 0 ? (isRevenue ? 5000 : 10) : maxRaw * 1.15;
        if (isRevenue) {
            const mag = Math.pow(10, Math.floor(Math.log10(niceMax)));
            niceMax = Math.ceil(niceMax / mag) * mag;
        } else {
            niceMax = Math.ceil(niceMax / 5) * 5;
        }

        // Generate Grid Lines & Labels
        const gridSteps = 4;
        let gridHtml = '';
        for (let i = 0; i <= gridSteps; i++) {
            const ratio = i / gridSteps;
            const y = padTop + plotH - (ratio * plotH);
            const valStep = ratio * niceMax;
            const formattedVal = isRevenue ? `₹${valStep >= 1000 ? (valStep / 1000).toFixed(1) + 'k' : valStep.toFixed(0)}` : Math.round(valStep);

            gridHtml += `
                <line x1="${padLeft}" y1="${y}" x2="${padLeft + plotW}" y2="${y}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="${i === 0 ? '0' : '4,4'}"/>
                <text x="${padLeft - 10}" y="${y + 4}" fill="#64748b" font-size="11" text-anchor="end">${formattedVal}</text>
            `;
        }

        // Coordinates for points
        const numPts = points.length;
        const stepX = numPts > 1 ? plotW / (numPts - 1) : plotW;

        const coords = points.map((p, idx) => {
            const x = padLeft + (idx * stepX);
            const y = padTop + plotH - ((p.val / niceMax) * plotH);
            return { x, y, label: p.label, val: p.val };
        });

        // Path Generators
        let linePathD = `M ${coords[0].x} ${coords[0].y}`;
        for (let i = 1; i < coords.length; i++) {
            const prev = coords[i - 1];
            const curr = coords[i];
            const cp1x = prev.x + (curr.x - prev.x) / 2;
            const cp1y = prev.y;
            const cp2x = prev.x + (curr.x - prev.x) / 2;
            const cp2y = curr.y;
            linePathD += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
        }

        const areaPathD = `${linePathD} L ${coords[coords.length - 1].x} ${padTop + plotH} L ${coords[0].x} ${padTop + plotH} Z`;

        // X-Axis Labels
        let xLabelsHtml = '';
        const xStep = Math.max(1, Math.floor(coords.length / 8));
        coords.forEach((c, idx) => {
            if (idx % xStep === 0 || idx === coords.length - 1) {
                xLabelsHtml += `
                    <text x="${c.x}" y="${padTop + plotH + 20}" fill="#64748b" font-size="11" text-anchor="middle">${c.label}</text>
                `;
            }
        });

        // Data point circles
        let dotsHtml = '';
        coords.forEach(c => {
            if (c.val > 0) {
                dotsHtml += `
                    <circle cx="${c.x}" cy="${c.y}" r="4" fill="#0284c7" stroke="#ffffff" stroke-width="2">
                        <title>${c.label}: ${isRevenue ? '₹' + c.val.toFixed(2) : c.val + ' orders'}</title>
                    </circle>
                `;
            }
        });

        dom.salesTrendSvg.innerHTML = `
            <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#0284c7" stop-opacity="0.35"/>
                    <stop offset="100%" stop-color="#0284c7" stop-opacity="0.02"/>
                </linearGradient>
            </defs>
            ${gridHtml}
            <path d="${areaPathD}" fill="url(#chartGradient)" />
            <path d="${linePathD}" fill="none" stroke="#0284c7" stroke-width="3" stroke-linecap="round"/>
            ${dotsHtml}
            ${xLabelsHtml}
        `;
    }

    """

code = code[:chart_start] + new_chart_func + code[chart_end:]

# 7. When new order is placed in handleSaveBill, remove 'spotify_orders_cleared' flag
order_save_flag = "state.orders.unshift(newOrder);"
order_save_replacement = """state.orders.unshift(newOrder);
        localStorage.removeItem('spotify_orders_cleared');"""
code = code.replace(order_save_flag, order_save_replacement)

# When a held bill is created, remove 'spotify_held_cleared'
held_save_flag = "state.heldBills.unshift(held);"
held_save_replacement = """state.heldBills.unshift(held);
        localStorage.removeItem('spotify_held_cleared');"""
code = code.replace(held_save_flag, held_save_replacement)

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(code)

with open('js/app.js', 'w', encoding='utf-8') as f:
    f.write(code)

with open(r'dist\Video\resources\app\app.js', 'w', encoding='utf-8') as f:
    f.write(code)

with open(r'dist\Video\resources\app\js\app.js', 'w', encoding='utf-8') as f:
    f.write(code)

print("Applied dashboard and storage fixes to all app.js files successfully!")
