with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Update analytics filter controls
old_filter_block = """                <div class="analytics-period-filters" id="analytics-period-filters">
                    <button type="button" class="analytics-pill active" data-period="today">Today</button>
                    <button type="button" class="analytics-pill" data-period="yesterday">Yesterday</button>
                    <button type="button" class="analytics-pill" data-period="7days">Last 7 Days</button>
                    <button type="button" class="analytics-pill" data-period="30days">Last 30 Days</button>
                    <button type="button" class="analytics-pill" data-period="this_month">This Month</button>
                    <div class="analytics-month-select-wrap">
                        <select id="analytics-month-select" class="analytics-month-select">
                            <option value="none">By Month: All Time</option>
                            <option value="2026-11" selected>November 2026</option>
                            <option value="2026-10">October 2026</option>
                            <option value="2026-09">September 2026</option>
                            <option value="2026-08">August 2026</option>
                            <option value="2026-07">July 2026</option>
                            <option value="2026-06">June 2026</option>
                        </select>
                    </div>
                </div>"""

new_filter_block = """                <!-- Enhanced Analytics Filter Container -->
                <div class="analytics-filter-container">
                    <div class="analytics-period-filters" id="analytics-period-filters">
                        <button type="button" class="analytics-pill active" data-period="today">Today</button>
                        <button type="button" class="analytics-pill" data-period="yesterday">Yesterday</button>
                        <button type="button" class="analytics-pill" data-period="7days">Last 7 Days</button>
                        <button type="button" class="analytics-pill" data-period="30days">Last 30 Days</button>
                        <button type="button" class="analytics-pill" data-period="this_month">This Month</button>
                        <button type="button" class="analytics-pill" data-period="this_year">This Year</button>
                        <button type="button" class="analytics-pill" data-period="all_time">All Time</button>
                    </div>

                    <!-- Enhanced Date / Month / Year Pickers -->
                    <div class="analytics-custom-controls">
                        <!-- Specific Day -->
                        <div class="analytics-input-group" title="Select a specific calendar day">
                            <span class="analytics-group-label">📅 Specific Day:</span>
                            <input type="date" id="analytics-filter-date" class="analytics-date-picker">
                        </div>

                        <!-- Specific Month -->
                        <div class="analytics-input-group" title="Select a specific month">
                            <span class="analytics-group-label">🗓️ Month:</span>
                            <input type="month" id="analytics-filter-month" class="analytics-date-picker">
                        </div>

                        <!-- Specific Year -->
                        <div class="analytics-input-group" title="Select a specific year">
                            <span class="analytics-group-label">📆 Year:</span>
                            <select id="analytics-filter-year" class="analytics-year-picker">
                                <option value="">Select Year</option>
                                <option value="2027">2027</option>
                                <option value="2026">2026</option>
                                <option value="2025">2025</option>
                                <option value="2024">2024</option>
                            </select>
                        </div>

                        <!-- Custom Date Range -->
                        <div class="analytics-input-group" title="Filter by date range">
                            <span class="analytics-group-label">Range:</span>
                            <input type="date" id="analytics-range-from" class="analytics-range-picker" placeholder="From">
                            <span style="color:#94a3b8; font-weight:700;">→</span>
                            <input type="date" id="analytics-range-to" class="analytics-range-picker" placeholder="To">
                            <button type="button" id="btn-apply-analytics-range" class="btn-analytics-apply-sm">Apply</button>
                        </div>

                        <!-- Reset Button -->
                        <button type="button" id="btn-reset-analytics-filters" class="btn-analytics-reset-sm" title="Reset filter to Today">Reset</button>
                    </div>
                </div>"""

if old_filter_block in html:
    html = html.replace(old_filter_block, new_filter_block)
    print("Replaced analytics filter block in index.html")
else:
    print("WARNING: old_filter_block not found in index.html!")

# 2. Add Clear All Held Orders button to modal-held-bills header
old_held_header = """                <div class="pos-modal-header">
                    <div>
                        <h3>Held Orders</h3>
                        <p class="modal-subtext">View, resume, or delete orders currently on hold</p>
                    </div>
                    <button class="modal-close-btn" data-close="modal-held-bills">&times;</button>
                </div>"""

new_held_header = """                <div class="pos-modal-header">
                    <div>
                        <h3>Held Orders</h3>
                        <p class="modal-subtext">View, resume, or delete orders currently on hold</p>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <button type="button" id="btn-clear-all-held" class="btn-clear-history" style="padding:6px 12px; font-size:11px; background:#ef4444; color:#fff; border:none; border-radius:6px; cursor:pointer;" title="Delete all held orders">Clear All Held Orders</button>
                    </div>
                    <button class="modal-close-btn" data-close="modal-held-bills">&times;</button>
                </div>"""

if old_held_header in html:
    html = html.replace(old_held_header, new_held_header)
    print("Added clear all held button in index.html")

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Updated index.html successfully!")
