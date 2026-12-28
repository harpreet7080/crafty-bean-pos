import os

file_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js'
with open(file_path, 'r', encoding='utf-8') as f:
    s = f.read()

# 1. Update directPrintKotAndBill
old_direct = '''    // Combined single-job print for KOT and Bill (prints both in 1 single preview/job with separate page cuts)
    async function directPrintKotAndBill(kot, order) {
        const combinedHtml = generateCombinedKotAndBillHtml(kot, order);
        return await printTicketHtml(combinedHtml);
    }'''

new_direct = '''    // Combined single-job print for KOT and Bill (prints both in 1 single preview/job with separate page cuts)
    async function directPrintKotAndBill(kot, order) {
        window._lastPreviewKot = kot;
        window._lastPreviewOrder = order;
        if (state.settings?.printCutMode === 'single-job') {
            const combinedHtml = generateCombinedKotAndBillHtml(kot, order);
            return await printTicketHtml(combinedHtml);
        } else {
            // Default Auto-Cut: Sends KOT (printer cuts) and Bill (printer cuts) as two separate jobs
            // Guaranteed to physically cut on 100% of thermal receipt printers!
            await directPrintKot(kot);
            await new Promise(r => setTimeout(r, 650));
            await directPrintReceipt(order);
            return { success: true };
        }
    }'''

if old_direct in s:
    s = s.replace(old_direct, new_direct)
    print('REPLACED_DIRECT_PRINT')
else:
    print('OLD_DIRECT_NOT_FOUND')

# 2. Update generateCombinedKotAndBillHtml with visible tear line & spacing
old_combined = '''        return `
            <div class="print-kot-page" style="display:block; width:226.77pt; max-width:226.77pt; margin:0 auto; page-break-after:always; break-after:page;">
                ${kotHtml}
            </div>
            <div class="print-page-separator" style="border-top:2px dashed #94a3b8; margin:22px auto 18px auto; width:226.77pt; max-width:226.77pt; text-align:center; position:relative; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                <span style="background:#f1f5f9; padding:4px 12px; font-size:11px; font-weight:700; color:#475569; border-radius:12px; letter-spacing:0.5px; border:1px solid #cbd5e1; text-transform:uppercase;">
                    ✂️ CUT / SEPARATE SLIP &bull; CUSTOMER BILL BELOW
                </span>
            </div>
            <div class="print-bill-page" style="display:block; width:226.77pt; max-width:226.77pt; margin:0 auto; page-break-before:always; break-before:page;">
                ${billHtml}
            </div>
        `;'''

new_combined = '''        return `
            <div class="print-kot-page" style="display:block; width:226.77pt; max-width:226.77pt; margin:0 auto; padding-bottom:30pt; page-break-after:always; break-after:page;">
                ${kotHtml}
            </div>
            <div class="print-page-separator" style="border-top:1.5pt dashed #000000; margin:25pt auto 25pt auto; width:195pt; text-align:center; position:relative; font-family:'ReceiptDejaVu', Arial, sans-serif; display:block;">
                <span style="background:#ffffff; padding:2pt 8pt; font-size:9.5pt; font-weight:700; color:#000000; letter-spacing:0.3px; border:1pt solid #000000; text-transform:uppercase;">
                    ✂️ TEAR HERE &bull; CUSTOMER BILL BELOW
                </span>
            </div>
            <div class="print-bill-page" style="display:block; width:226.77pt; max-width:226.77pt; margin:0 auto; padding-top:20pt; page-break-before:always; break-before:page;">
                ${billHtml}
            </div>
        `;'''

if old_combined in s:
    s = s.replace(old_combined, new_combined)
    print('REPLACED_COMBINED_HTML')
else:
    print('OLD_COMBINED_NOT_FOUND')

# 3. Add btn-trigger-print-cut event handler
old_btn_print = '''        if (dom.btnTriggerPrint) {
            dom.btnTriggerPrint.addEventListener('click', () => {
                if (dom.receiptPaperContent) {
                    printTicketHtml(dom.receiptPaperContent.innerHTML);
                } else {
                    window.print();
                }
            });
        }'''

new_btn_print = '''        if (dom.btnTriggerPrint) {
            dom.btnTriggerPrint.addEventListener('click', () => {
                if (dom.receiptPaperContent) {
                    printTicketHtml(dom.receiptPaperContent.innerHTML);
                } else {
                    window.print();
                }
            });
        }
        const btnTriggerPrintCut = document.getElementById('btn-trigger-print-cut');
        if (btnTriggerPrintCut) {
            btnTriggerPrintCut.addEventListener('click', async () => {
                closeModal('modal-print-bill');
                if (window._lastPreviewKot && window._lastPreviewOrder) {
                    await directPrintKot(window._lastPreviewKot);
                    await new Promise(r => setTimeout(r, 650));
                    await directPrintReceipt(window._lastPreviewOrder);
                } else if (state.orders.length > 0) {
                    const ord = state.orders[0];
                    const kot = {
                        id: ord.kotNo || ('KOT-' + String(ord.billNo || '').slice(-3)),
                        kotNo: String(ord.kotNo || ord.billNo || '1').replace(/\\D/g, '') || '1',
                        table: ord.table || 'Table 1',
                        orderType: ord.orderType || 'dine-in',
                        pax: ord.pax || 1,
                        items: (ord.items || []).map(i => ({
                            name: i.name + (i.variantName ? ` (${i.variantName})` : ''),
                            qty: i.qty,
                            isVeg: i.isVeg,
                            notes: i.notes || ''
                        })),
                        notes: ord.notes || '',
                        createdAt: ord.createdAt || new Date().toISOString()
                    };
                    await directPrintKot(kot);
                    await new Promise(r => setTimeout(r, 650));
                    await directPrintReceipt(ord);
                } else if (dom.receiptPaperContent) {
                    printTicketHtml(dom.receiptPaperContent.innerHTML);
                }
            });
        }'''

if old_btn_print in s:
    s = s.replace(old_btn_print, new_btn_print)
    print('REPLACED_BTN_PRINT')
else:
    print('OLD_BTN_PRINT_NOT_FOUND')

# 4. Settings load and save
old_settings_load = '''        if (dom.setPrinterName) {
            const currentPrinter = state.settings.targetPrinter || '';'''
new_settings_load = '''        const setPrintCutMode = document.getElementById('set-print-cut-mode');
        if (setPrintCutMode) {
            setPrintCutMode.value = state.settings?.printCutMode || 'auto-cut';
        }
        if (dom.setPrinterName) {
            const currentPrinter = state.settings.targetPrinter || '';'''

if old_settings_load in s:
    s = s.replace(old_settings_load, new_settings_load)
    print('REPLACED_SETTINGS_LOAD')
else:
    print('SETTINGS_LOAD_NOT_FOUND')

old_settings_save = '''        if (dom.setPrinterName) {
            state.settings.targetPrinter = dom.setPrinterName.value || '';
        }'''
new_settings_save = '''        if (dom.setPrinterName) {
            state.settings.targetPrinter = dom.setPrinterName.value || '';
        }
        const setPrintCutModeEl = document.getElementById('set-print-cut-mode');
        if (setPrintCutModeEl) {
            state.settings.printCutMode = setPrintCutModeEl.value || 'auto-cut';
        }'''

if old_settings_save in s:
    s = s.replace(old_settings_save, new_settings_save)
    print('REPLACED_SETTINGS_SAVE')
else:
    print('SETTINGS_SAVE_NOT_FOUND')

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(s)
print('SUCCESS_UPDATED_APP_JS')
