app_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js'
with open(app_path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Update directPrintKotAndBill to send two separate print jobs
old_fn = '''    async function directPrintKotAndBill(kot, order) {
        const kotHtml = generateKotHtml(kot);
        const billHtml = generateReceiptHtml(order);

        // Combined single-job print: Page 1 = KOT, Page 2 = Customer Bill
        // Prints atomically in 1 single job so Chrome kiosk mode NEVER drops either slip!
        const combinedWrap = `
            <div class="print-kot-page">
                ${kotHtml}
            </div>
            <div class="print-bill-page">
                ${billHtml}
            </div>
        `;

        return await printTicketHtml(combinedWrap);
    }'''

new_fn = '''    async function directPrintKotAndBill(kot, order) {
        // 1. Send KOT as separate Print Job 1 -> Thermal printer auto-cutter cuts paper!
        await directPrintKot(kot);

        // Hardware delay for printer auto-cutter hardware to complete cut cycle
        await new Promise(r => setTimeout(r, 800));

        // 2. Send Customer Bill as separate Print Job 2 -> Thermal printer auto-cutter cuts paper!
        await directPrintReceipt(order);
    }'''

if old_fn in text:
    text = text.replace(old_fn, new_fn)
    print('Updated directPrintKotAndBill to separate jobs!')
else:
    print('Error: Could not find old_fn in app.js')

# 2. Update safety timeout in processPrintQueue from 2500 to 60000
text = text.replace('setTimeout(cleanup, 2500);', 'setTimeout(cleanup, 60000);')

with open(app_path, 'w', encoding='utf-8') as f:
    f.write(text)

print('app.js saved successfully!')
