const fs = require('fs');

// 1. Update style.css
let css = fs.readFileSync('style.css', 'utf8');
const heldModalCss = `
/* Held Orders Modal Layout & Responsive Sizing */
#modal-held-bills .pos-modal-box {
    width: 780px;
    max-width: 95vw;
}

#modal-held-bills .pos-modal-body {
    overflow-x: hidden;
    padding: 16px 20px;
}

.held-bills-list {
    width: 100%;
    overflow-x: hidden;
}

.held-order-card {
    border: 1.5px solid #e2e8f0;
    border-radius: 8px;
    padding: 12px 18px;
    margin-bottom: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #ffffff;
    box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    gap: 16px;
    width: 100%;
    box-sizing: border-box;
}

.held-order-card .held-order-info {
    flex: 1;
    min-width: 0;
}

.held-order-card .held-order-actions {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
}
`;

if (!css.includes('#modal-held-bills .pos-modal-box')) {
    css += '\n' + heldModalCss;
    fs.writeFileSync('style.css', css, 'utf8');
    console.log('Appended held orders styles to style.css');
}

// 2. Update app.js and js/app.js
function updateAppCode(filePath) {
    let code = fs.readFileSync(filePath, 'utf8');
    const isCRLF = code.includes('\r\n');
    if (isCRLF) code = code.replace(/\r\n/g, '\n');

    const oldBlock = `            return \`
                <div class="held-order-card" style="border:1.5px solid #e2e8f0; border-radius:8px; padding:14px 18px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center; background:#ffffff; box-shadow:0 1px 3px rgba(0,0,0,0.04);">
                    <div style="flex:1; padding-right:16px;">
                        <div style="display:flex; align-items:center; gap:10px;">
                            <span style="background:#e0f2fe; color:#0369a1; font-weight:800; font-size:12px; padding:3px 8px; border-radius:4px; letter-spacing:0.3px;">\${escapeHtml(b.token)}</span>
                            <strong style="font-size:16px; color:#0f172a;">\${displayName}</strong>
                        </div>
                        <div style="font-size:13px; color:#475569; margin-top:6px;">
                            <span>\${b.items ? b.items.length : 0} items</span> &bull;
                            <strong style="color:#0f172a;">₹\${b.total}</strong> &bull;
                            <span style="color:#64748b;">Held at \${timeStr}</span>
                        </div>
                        <div style="font-size:12px; color:#94a3b8; margin-top:4px; max-width:480px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="\${itemsSummary}">
                            \${itemsSummary}
                        </div>
                    </div>
                    <div style="display:flex; gap:8px; align-items:center; flex-shrink:0;">
                        <button class="btn-primary-punch" style="padding:9px 18px; font-size:13px; font-weight:700; background:#0284c7; color:#fff; border:none; border-radius:6px; cursor:pointer;" onclick="window.recallHeldBill(\${idx})">Resume Order</button>
                        <button class="btn-secondary" style="padding:9px 14px; font-size:13px; font-weight:600; color:#ef4444; border:1px solid #fca5a5; background:#fef2f2; border-radius:6px; cursor:pointer;" onclick="window.deleteHeldBill('\${b.id}')">Delete</button>
                    </div>
                </div>
            \`;`;

    const newBlock = `            return \`
                <div class="held-order-card" style="border:1.5px solid #e2e8f0; border-radius:8px; padding:12px 18px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center; background:#ffffff; box-shadow:0 1px 3px rgba(0,0,0,0.04); gap:16px; box-sizing:border-box; width:100%;">
                    <div class="held-order-info" style="flex:1; min-width:0;">
                        <div style="display:flex; align-items:center; gap:10px;">
                            <span style="background:#e0f2fe; color:#0369a1; font-weight:800; font-size:12px; padding:3px 8px; border-radius:4px; letter-spacing:0.3px; flex-shrink:0;">\${escapeHtml(b.token)}</span>
                            <strong style="font-size:15px; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">\${displayName}</strong>
                        </div>
                        <div style="font-size:13px; color:#475569; margin-top:4px;">
                            <span>\${b.items ? b.items.length : 0} items</span> &bull;
                            <strong style="color:#0f172a;">₹\${b.total}</strong> &bull;
                            <span style="color:#64748b;">Held at \${timeStr}</span>
                        </div>
                        <div style="font-size:12px; color:#94a3b8; margin-top:4px; width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="\${itemsSummary}">
                            \${itemsSummary}
                        </div>
                    </div>
                    <div class="held-order-actions" style="display:flex; gap:8px; align-items:center; flex-shrink:0;">
                        <button class="btn-primary-punch" style="padding:8px 16px; font-size:13px; font-weight:700; background:#0284c7; color:#fff; border:none; border-radius:6px; cursor:pointer; white-space:nowrap;" onclick="window.recallHeldBill(\${idx})">Resume Order</button>
                        <button class="btn-secondary" style="padding:8px 14px; font-size:13px; font-weight:600; color:#ef4444; border:1px solid #fca5a5; background:#fef2f2; border-radius:6px; cursor:pointer; white-space:nowrap;" onclick="window.deleteHeldBill('\${b.id}')">Delete</button>
                    </div>
                </div>
            \`;`;

    if (!code.includes(oldBlock)) {
        console.error('Could not find oldBlock in ' + filePath);
        return false;
    }

    code = code.replace(oldBlock, newBlock);
    if (isCRLF) code = code.replace(/\n/g, '\r\n');
    fs.writeFileSync(filePath, code, 'utf8');
    console.log('Successfully updated ' + filePath);
    return true;
}

updateAppCode('app.js');
updateAppCode('js/app.js');
