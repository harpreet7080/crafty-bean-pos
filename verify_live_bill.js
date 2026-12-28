const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testLiveBill() {
    const browser = await puppeteer.launch({
        executablePath: chromePath,
        headless: 'new',
        args: ['--no-sandbox', '--disable-gpu']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto('https://spotify0101.vercel.app', { waitUntil: 'networkidle2' });

    // Execute sample receipt rendering in the live context
    const billHtml = await page.evaluate(() => {
        const sampleOrder = {
            storeName: 'Crafty Bean',
            cityGstin: 'SHAHKOT 03ILYPS9916L1ZU',
            customer: { name: '', phone: '' },
            createdAt: new Date('2026-09-24T13:26:00').toISOString(),
            orderType: 'dine-in',
            table: '1',
            cashier: 'biller',
            billNo: '6606',
            items: [
                { name: 'Crafty Bean Special Burger', qty: 2, price: 125.00 },
                { name: 'Makhni Pizza', variantName: 'Medium', qty: 1, price: 320.00 },
                { name: 'HOT PAPER PESSION', qty: 1, price: 1.00 },
                { name: 'Coke Can', qty: 2, price: 38.00 },
                { name: 'Peri-Peri Fries', qty: 1, price: 90.00 }
            ],
            subtotal: 737.00,
            cgst: 18.43,
            sgst: 18.43,
            total: 774.00
        };
        return window.generateReceiptHtml(sampleOrder);
    });

    // Save and render exact bill HTML
    const wrapHtml = `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        @page { size: 226.77pt auto; margin: 0; }
        @font-face {
            font-family: 'ReceiptDejaVu';
            src: url('https://spotify0101.vercel.app/dejavu_embedded.ttf') format('truetype');
            font-weight: normal;
            font-style: normal;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body {
            width: 226.77pt;
            background: #ffffff;
            font-family: 'ReceiptDejaVu', Arial, sans-serif;
            color: #000000;
        }
    </style>
</head>
<body>
    ${billHtml}
</body>
</html>`;

    const billPage = await browser.newPage();
    await billPage.setViewport({ width: 303, height: 600 });
    await billPage.setContent(wrapHtml, { waitUntil: 'networkidle0' });

    const outPath = path.join(__dirname, 'live_rendered_bill.png');
    await billPage.screenshot({ path: outPath });

    await browser.close();
    console.log('Saved live_rendered_bill.png!');
}

testLiveBill().catch(console.error);
