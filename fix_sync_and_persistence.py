import re
import json

# 1. Update app.js
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'r', encoding='utf-8') as f:
    app_code = f.read()

# Update pullAndMergeOnlineDatabase logic
old_merge_block = """            // 1. Merge Orders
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
            }"""

new_merge_block = """            // 1. Merge Orders - Local deletion always takes absolute precedence
            if (Array.isArray(serverDb.orders)) {
                if (localStorage.getItem('spotify_orders_cleared') === 'true' || state.orders.length === 0) {
                    state.orders = [];
                    if (serverDb.orders.length > 0) {
                        pushLocalStateToOnlineDb();
                    }
                } else if (serverDb.orders.length > 0 && state.orders.length > 0) {
                    const localMap = new Map();
                    state.orders.forEach(o => localMap.set(String(o.id || o.billNo), o));
                    let added = false;
                    serverDb.orders.forEach(so => {
                        const k = String(so.id || so.billNo);
                        if (!localMap.has(k)) {
                            localMap.set(k, so);
                            added = true;
                        }
                    });
                    if (added) {
                        state.orders = Array.from(localMap.values());
                        updated = true;
                    }
                }
            }

            // 2. Merge Held Bills - Local deletion always takes absolute precedence
            if (Array.isArray(serverDb.heldBills)) {
                if (localStorage.getItem('spotify_held_cleared') === 'true' || state.heldBills.length === 0) {
                    state.heldBills = [];
                    if (serverDb.heldBills.length > 0) {
                        pushLocalStateToOnlineDb();
                    }
                } else if (state.heldBills.length > 0 && serverDb.heldBills.length > 0) {
                    const heldMap = new Map();
                    state.heldBills.forEach(h => heldMap.set(String(h.id || h.token), h));
                    let addedHeld = false;
                    serverDb.heldBills.forEach(sh => {
                        const hk = String(sh.id || sh.token);
                        if (!heldMap.has(hk)) {
                            heldMap.set(hk, sh);
                            addedHeld = true;
                        }
                    });
                    if (addedHeld) {
                        state.heldBills = Array.from(heldMap.values());
                        updated = true;
                    }
                }
            }"""

assert old_merge_block in app_code, "old_merge_block not found in app.js"
app_code = app_code.replace(old_merge_block, new_merge_block)

# Update deleteHeldBill to push to cloud immediately
old_delete_held = """    window.deleteHeldBill = function (id) {
        state.heldBills = state.heldBills.filter(h => h.id !== id);
        saveStateToStorage();
        updateHoldBadge();
        renderHeldBillsList();
        showToast('Held order removed');
    };"""

new_delete_held = """    window.deleteHeldBill = function (id) {
        state.heldBills = state.heldBills.filter(h => h.id !== id);
        if (state.heldBills.length === 0) {
            localStorage.setItem('spotify_held_cleared', 'true');
        }
        saveStateToStorage();
        updateHoldBadge();
        renderHeldBillsList();
        showToast('Held order removed');
        // Instantly sync deletion to persistent cloud database
        fetch('/api/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ heldBills: state.heldBills })
        }).catch(() => {});
    };"""

assert old_delete_held in app_code, "old_delete_held not found in app.js"
app_code = app_code.replace(old_delete_held, new_delete_held)

# Update deleteOrder to push updated orders to cloud immediately
old_delete_order = """        const order = state.orders[orderIdx];
        state.orders.splice(orderIdx, 1);
        saveStateToStorage();

        try {
            await fetch(`/api/orders/${encodeURIComponent(order.id || targetBill)}`, {
                method: 'DELETE'
            });
        } catch (err) {
            console.warn('Failed to delete order on server:', err);
        }"""

new_delete_order = """        const order = state.orders[orderIdx];
        state.orders.splice(orderIdx, 1);
        if (state.orders.length === 0) {
            localStorage.setItem('spotify_orders_cleared', 'true');
        }
        saveStateToStorage();

        try {
            await fetch(`/api/orders/${encodeURIComponent(order.id || targetBill)}`, {
                method: 'DELETE'
            });
            // Also sync current array state directly
            await fetch('/api/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orders: state.orders })
            });
        } catch (err) {
            console.warn('Failed to delete order on server:', err);
        }"""

assert old_delete_order in app_code, "old_delete_order not found in app.js"
app_code = app_code.replace(old_delete_order, new_delete_order)

with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'w', encoding='utf-8') as f:
    f.write(app_code)
print("Updated app.js sync logic successfully!")

# 2. Update vercel.json rewrites
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\vercel.json', 'r', encoding='utf-8') as f:
    v_data = json.load(f)

has_api_rewrite = any(r.get('source') == '/api/orders/:path*' for r in v_data.get('rewrites', []))
if not has_api_rewrite:
    v_data.setdefault('rewrites', []).insert(0, {
        "source": "/api/orders/:path*",
        "destination": "/api/orders"
    })
    with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\vercel.json', 'w', encoding='utf-8') as f:
        json.dump(v_data, f, indent=2)
    print("Added /api/orders/:path* rewrite to vercel.json!")

# 3. Bump index.html to v=6.8
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\index.html', 'r', encoding='utf-8') as f:
    index_html = f.read()

index_html = re.sub(r'app\.js\?v=[\d\.]+', 'app.js?v=6.8', index_html)
with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\index.html', 'w', encoding='utf-8') as f:
    f.write(index_html)
print("Updated index.html to v=6.8!")
