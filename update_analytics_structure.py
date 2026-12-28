with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace the messy single-subbar layout with clean 2-row layout
old_subbar = """            <div class="analytics-page-subbar">
                <div class="analytics-title-group">
                    <div class="analytics-page-badge">
                        <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="18" y1="20" x2="18" y2="10"></line>
                            <line x1="12" y1="20" x2="12" y2="4"></line>
                            <line x1="6" y1="20" x2="6" y2="14"></line>
                        </svg>
                    </div>
                    <div>
                        <h2 class="analytics-page-heading">Sales Analytics &amp; Reports</h2>
                        <span class="analytics-sub-meta">Outlet #R447502 • Real-Time Business Intelligence</span>
                    </div>
                </div>

                <!-- Period Filter Pills -->
                <!-- Enhanced Analytics Filter Container -->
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
                </div>

                <!-- Subbar Actions -->
                <div class="analytics-subbar-actions">
                    <button type="button" id="btn-print-analytics" class="btn-analytics-action" title="Print Sales Summary Report">
                        🖨️ Print Report
                    </button>
                    <button type="button" id="btn-export-sales-csv" class="btn-analytics-action" title="Export Sales Records to CSV">
                        📥 Export CSV
                    </button>
                    <button type="button" id="btn-close-analytics" class="btn-analytics-close">
                        ← Back to Billing Screen
                    </button>
                </div>
            </div>"""

new_subbar = """            <div class="analytics-page-subbar">
                <!-- Row 1: Title and Actions -->
                <div class="analytics-subbar-top-row">
                    <div class="analytics-title-group">
                        <div class="analytics-page-badge">
                            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                                <line x1="18" y1="20" x2="18" y2="10"></line>
                                <line x1="12" y1="20" x2="12" y2="4"></line>
                                <line x1="6" y1="20" x2="6" y2="14"></line>
                            </svg>
                        </div>
                        <div>
                            <h2 class="analytics-page-heading">Sales Analytics &amp; Reports</h2>
                            <span class="analytics-sub-meta">Outlet #R447502 • Real-Time Business Intelligence</span>
                        </div>
                    </div>

                    <div class="analytics-subbar-actions">
                        <button type="button" id="btn-print-analytics" class="btn-analytics-action" title="Print Sales Summary Report">
                            🖨️ Print Report
                        </button>
                        <button type="button" id="btn-export-sales-csv" class="btn-analytics-action" title="Export Sales Records to CSV">
                            📥 Export CSV
                        </button>
                        <button type="button" id="btn-close-analytics" class="btn-analytics-close">
                            ← Back to Billing Screen
                        </button>
                    </div>
                </div>

                <!-- Row 2: Filter Toolbar (Pills on Left, Date Pickers on Right) -->
                <div class="analytics-subbar-filter-row">
                    <div class="analytics-period-filters" id="analytics-period-filters">
                        <button type="button" class="analytics-pill active" data-period="today">Today</button>
                        <button type="button" class="analytics-pill" data-period="yesterday">Yesterday</button>
                        <button type="button" class="analytics-pill" data-period="7days">Last 7 Days</button>
                        <button type="button" class="analytics-pill" data-period="30days">Last 30 Days</button>
                        <button type="button" class="analytics-pill" data-period="this_month">This Month</button>
                        <button type="button" class="analytics-pill" data-period="this_year">This Year</button>
                        <button type="button" class="analytics-pill" data-period="all_time">All Time</button>
                    </div>

                    <div class="analytics-custom-controls">
                        <!-- Specific Day -->
                        <div class="analytics-input-group" title="Select a specific calendar day">
                            <span class="analytics-group-label">Day:</span>
                            <input type="date" id="analytics-filter-date" class="analytics-date-picker">
                        </div>

                        <!-- Specific Month -->
                        <div class="analytics-input-group" title="Select a specific month">
                            <span class="analytics-group-label">Month:</span>
                            <input type="month" id="analytics-filter-month" class="analytics-date-picker">
                        </div>

                        <!-- Specific Year -->
                        <div class="analytics-input-group" title="Select a specific year">
                            <span class="analytics-group-label">Year:</span>
                            <select id="analytics-filter-year" class="analytics-year-picker">
                                <option value="">Year</option>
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
                </div>
            </div>"""

assert old_subbar in html, "old_subbar not found in index.html"
html = html.replace(old_subbar, new_subbar)

# Bump version to v=6.7
import re
html = re.sub(r'app\.js\?v=[\d\.]+', 'app.js?v=6.7', html)

with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print("Updated index.html successfully!")
