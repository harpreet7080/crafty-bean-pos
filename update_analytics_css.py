with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\style.css', 'r', encoding='utf-8') as f:
    css = f.read()

# 1. Update lines 2977: .analytics-page-subbar
old_subbar_css = """.analytics-page-subbar {
    height: 58px;
    background: #ffffff;
    border-bottom: 1.5px solid #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    flex-shrink: 0;
    gap: 16px;
}"""

new_subbar_css = """.analytics-page-subbar {
    height: auto !important;
    background: #ffffff;
    border-bottom: 1.5px solid #e2e8f0;
    display: flex;
    flex-direction: column;
    padding: 12px 24px;
    flex-shrink: 0;
    gap: 10px;
}

.analytics-subbar-top-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    gap: 16px;
}

.analytics-subbar-filter-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    gap: 12px;
    flex-wrap: wrap;
}"""

assert old_subbar_css in css, "old_subbar_css not found in style.css"
css = css.replace(old_subbar_css, new_subbar_css)

# 2. Update .analytics-kpi-grid: 4 columns x 2 rows
old_kpi_grid = """.analytics-kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(215px, 1fr));
    gap: 14px;
}"""

new_kpi_grid = """.analytics-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 14px;
}

@media (max-width: 1300px) {
    .analytics-kpi-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (max-width: 650px) {
    .analytics-kpi-grid {
        grid-template-columns: 1fr;
    }
}"""

assert old_kpi_grid in css, "old_kpi_grid not found in style.css"
css = css.replace(old_kpi_grid, new_kpi_grid)

# 3. Clean up the duplicate .analytics-page-subbar at the bottom (lines 4340+)
old_dup_subbar = """.analytics-page-subbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 20px;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
}"""

new_clean_section = """.analytics-filter-container {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
}"""

if old_dup_subbar in css:
    css = css.replace(old_dup_subbar, "/* Cleaned up duplicate subbar definition */")
    print("Removed duplicate subbar definition in style.css")

with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\style.css', 'w', encoding='utf-8') as f:
    f.write(css)
print("Updated style.css successfully!")
