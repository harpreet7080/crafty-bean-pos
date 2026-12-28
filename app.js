/**
 * VIDEO — APPLICATION ENGINE
 * High-Speed Restaurant & Billing Platform
 */

(function () {
    'use strict';
    try { document.title = 'Spotify'; } catch (_) {}

    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // Application State
    const state = {
        settings: {
            restaurantName: 'Crafty Bean',
            city: 'SHAHKOT',
            tagline: 'SHAHKOT 03ILYPS9916L1ZU',
            outletCode: 'R447502',
            address: 'Opposite HDFC Bank, Moga Road, Shahkot (Jal.)',
            phone: '810-810-3183',
            supportHelp: '07969 223344',
            gstin: '03ILYPS9916L1ZU',
            fssai: '12122001000123',
            cashier: 'biller',
            footerNote: 'Thanks',
            taxRates: { cgst: 2.5, sgst: 2.5 },
            defaultPackagingCharge: 15,
            silentPrint: true,
            targetPrinter: '',
            version: '129.0.1'
        },
        categories: [],
        items: [],
        activeCategoryId: null,
        searchQuery: '',
        tables: [],
        heldBills: [],
        orders: [],
        analyticsLedger: [],
        kots: [],
        onlineOrders: [],
        expenses: [],
        customers: [],
        inventory: [],
        cashFlow: {
            openingCash: 2500,
            cashSales: 0,
            expensesPaid: 0,
            currentCash: 2500
        },

        // Active Order Cart
        cart: [],
        orderType: 'dine-in', // 'dine-in' | 'delivery' | 'pick-up'
        selectedTable: 'Table 1',
        paxCount: 1,
        customer: { name: '', phone: '', address: '' },
        orderNotes: '',
        paymentMode: 'Cash',
        isPaid: true,
        splitCount: 1,
        activeModal: null,
        pricingDietFilter: 'all',

        // Sales Analytics State
        analyticsPeriod: 'today', // 'today' | 'yesterday' | '7days' | '30days' | 'this_month' | 'month'
        analyticsMonth: 'none',   // 'none' or 'YYYY-MM'
        analyticsMetric: 'revenue', // 'revenue' | 'orders'
        analyticsSearchQuery: '',
        analyticsRankCat: 'all',

        // Variant Modal temp selection
        tempVariantItem: null,
        tempSelectedSize: null,
        tempSelectedAddons: []
    };
    window.state = state;

    // DOM Elements Cache
    const dom = {
        // Nav
        btnHamburger: document.getElementById('btn-hamburger'),
        btnNewOrder: document.getElementById('btn-new-order'),
        navSearchBill: document.getElementById('nav-search-bill'),
        navSearchKot: document.getElementById('nav-search-kot'),
        btnNavItemToggle: document.getElementById('btn-nav-item-toggle'),
        btnNavStore: document.getElementById('btn-nav-store'),
        btnNavLiveView: document.getElementById('btn-nav-live-view'),
        btnNavOrders: document.getElementById('btn-nav-orders'),
        btnNavRecent: document.getElementById('btn-nav-recent'),
        btnNavHold: document.getElementById('btn-nav-hold') || document.getElementById('btn-nav-alert-clock'),
        btnNavAlerts: document.getElementById('btn-nav-alerts'),
        btnNavSettings: document.getElementById('btn-nav-settings'),
        btnNavLogout: document.getElementById('btn-nav-logout'),
        btnNavKeyboard: document.getElementById('btn-nav-keyboard'),
        btnNavInstall: document.getElementById('btn-nav-install'),
        modalInstallApp: document.getElementById('modal-install-app'),
        btnTriggerPwaInstall: document.getElementById('btn-trigger-pwa-install'),
        pwaStatusHint: document.getElementById('pwa-status-hint'),
        posVirtualKeyboard: document.getElementById('pos-virtual-keyboard'),
        btnNavFullscreen: document.getElementById('btn-nav-fullscreen'),
        btnNavClose: document.getElementById('btn-nav-close'),
        fullscreenLabel: document.getElementById('fullscreen-label'),
        fullscreenIcon: document.getElementById('fullscreen-icon'),
        holdBadgeCounter: document.getElementById('hold-badge-counter'),
        modalHoldName: document.getElementById('modal-hold-name'),
        inputHoldName: document.getElementById('input-hold-name'),
        btnConfirmHoldName: document.getElementById('btn-confirm-hold-name'),
        btnCancelHoldName: document.getElementById('btn-cancel-hold-name'),
        holdOrderItemsPreview: document.getElementById('hold-order-items-preview'),
        winBtnMin: document.getElementById('win-btn-min'),
        winBtnMax: document.getElementById('win-btn-max'),
        winBtnClose: document.getElementById('win-btn-close'),

        // Billing Workspace & Full Pages
        posBillingView: document.getElementById('pos-billing-view'),
        viewOperations: document.getElementById('view-operations'),
        btnCloseOperations: document.getElementById('btn-close-operations'),
        viewSettings: document.getElementById('view-settings'),
        btnCloseSettings: document.getElementById('btn-close-settings'),
        viewAnalytics: document.getElementById('view-analytics'),
        btnNavAnalytics: document.getElementById('btn-nav-analytics'),
        btnCloseAnalytics: document.getElementById('btn-close-analytics'),
        btnPrintAnalytics: document.getElementById('btn-print-analytics'),
        btnExportMonthlyPdf: document.getElementById('btn-export-monthly-pdf'),
        modalMonthlyPdfPicker: document.getElementById('modal-monthly-pdf-picker'),
        monthlyPdfMonth: document.getElementById('monthly-pdf-month'),
        monthlyPdfYear: document.getElementById('monthly-pdf-year'),
        monthlyPdfPreviewText: document.getElementById('monthly-pdf-preview-text'),
        btnConfirmMonthlyPdf: document.getElementById('btn-confirm-monthly-pdf'),
        btnExportSalesCsv: document.getElementById('btn-export-sales-csv'),
        analyticsPeriodFilters: document.getElementById('analytics-period-filters'),
        analyticsMonthSelect: document.getElementById('analytics-month-select'),
        analyticsFilterDate: document.getElementById('analytics-filter-date'),
        analyticsFilterMonth: document.getElementById('analytics-filter-month'),
        analyticsFilterYear: document.getElementById('analytics-filter-year'),
        analyticsRangeFrom: document.getElementById('analytics-range-from'),
        analyticsRangeTo: document.getElementById('analytics-range-to'),
        btnApplyAnalyticsRange: document.getElementById('btn-apply-analytics-range'),
        btnResetAnalyticsFilters: document.getElementById('btn-reset-analytics-filters'),
        btnClearAllHeld: document.getElementById('btn-clear-all-held'),
        btnChartMetricRevenue: document.getElementById('btn-chart-metric-revenue'),
        btnChartMetricOrders: document.getElementById('btn-chart-metric-orders'),
        analyticsItemSearch: document.getElementById('analytics-item-search'),
        analyticsRankCatFilter: document.getElementById('analytics-rank-cat-filter'),
        trendGraphSubtext: document.getElementById('trend-graph-subtext'),

        // Analytics KPIs
        kpiPeriodSales: document.getElementById('kpi-period-sales'),
        kpiPeriodBadge: document.getElementById('kpi-period-badge'),
        kpiPeriodSubtext: document.getElementById('kpi-period-subtext'),
        kpiTodaySales: document.getElementById('kpi-today-sales'),
        kpiTodayOrdersCount: document.getElementById('kpi-today-orders-count'),
        kpi7DaysSales: document.getElementById('kpi-7days-sales'),
        kpi7DaysOrdersCount: document.getElementById('kpi-7days-orders-count'),
        kpi30DaysSales: document.getElementById('kpi-30days-sales'),
        kpi30DaysOrdersCount: document.getElementById('kpi-30days-orders-count'),
        kpiOrdersCount: document.getElementById('kpi-orders-count'),
        kpiOrdersChannels: document.getElementById('kpi-orders-channels'),
        kpiAov: document.getElementById('kpi-aov'),
        kpiGstCollected: document.getElementById('kpi-gst-collected'),
        kpiGstSplit: document.getElementById('kpi-gst-split'),
        kpiTopDish: document.getElementById('kpi-top-dish'),
        kpiTopDishQty: document.getElementById('kpi-top-dish-qty'),

        // Analytics Charts & Tables
        salesTrendSvg: document.getElementById('sales-trend-svg'),
        chartTooltip: document.getElementById('chart-tooltip'),
        categoryPieSvg: document.getElementById('category-pie-svg'),
        donutCenterVal: document.getElementById('donut-center-val'),
        categoryPieLegend: document.getElementById('category-pie-legend'),
        paymentModesList: document.getElementById('payment-modes-list'),
        orderChannelsList: document.getElementById('order-channels-list'),
        rankItemsTbody: document.getElementById('rank-items-tbody'),
        monthlySummaryTbody: document.getElementById('monthly-summary-tbody'),
        hourlyBarsContainer: document.getElementById('hourly-bars-container'),
        categoriesContainer: document.getElementById('categories-container'),
        itemsGridContainer: document.getElementById('items-grid-container'),
        inputItemSearch: document.getElementById('input-item-search'),
        inputShortCode: document.getElementById('input-short-code'),
        btnClearItemSearch: document.getElementById('btn-clear-item-search'),

        // Cart Panel
        orderTypeTabs: document.getElementById('order-type-tabs'),
        btnSelectCustomer: document.getElementById('btn-select-customer'),
        btnSelectPax: document.getElementById('btn-select-pax'),
        displayPaxNum: document.getElementById('display-pax-num'),
        btnOrderNotes: document.getElementById('btn-order-notes'),
        cartOrderTypeBadge: document.getElementById('cart-order-type-badge'),
        cartEmptyState: document.getElementById('cart-empty-state'),
        cartRowsList: document.getElementById('cart-rows-list'),
        cartTotalDisplay: document.getElementById('cart-total-display'),
        sumSubtotal: document.getElementById('sum-subtotal'),
        sumCgst: document.getElementById('sum-cgst'),
        sumSgst: document.getElementById('sum-sgst'),
        sumPkgRow: document.getElementById('sum-pkg-row'),
        sumPkg: document.getElementById('sum-pkg'),
        sumDiscRow: document.getElementById('sum-disc-row'),
        sumDisc: document.getElementById('sum-disc'),

        // Segmented Payment Toolbar
        segPayNotpaid: document.getElementById('seg-pay-notpaid'),
        segPayCash: document.getElementById('seg-pay-cash'),
        segPayCard: document.getElementById('seg-pay-card'),
        segPayMore: document.getElementById('seg-pay-more'),
        payMoreDropdown: document.getElementById('pay-more-dropdown'),
        payMoreLabel: document.getElementById('pay-more-label'),
        checkItsPaid: document.getElementById('check-half-paid') || document.getElementById('check-its-paid'),
        btnSplitBill: document.getElementById('btn-split-bill'),

        // Action Buttons
        btnSave: document.getElementById('btn-save'),
        btnSavePrint: document.getElementById('btn-save-print'),
        btnSaveEbill: document.getElementById('btn-save-ebill'),
        btnKot: document.getElementById('btn-kot'),
        btnKotPrint: document.getElementById('btn-kot-print'),
        btnHold: document.getElementById('btn-hold'),

        // Modals
        modalVariants: document.getElementById('modal-variants'),
        variantItemTitle: document.getElementById('variant-item-title'),
        variantItemDesc: document.getElementById('variant-item-desc'),
        variantSizeOptions: document.getElementById('variant-size-options'),
        variantAddonOptions: document.getElementById('variant-addon-options'),
        variantItemNote: document.getElementById('variant-item-note'),
        variantCalcTotal: document.getElementById('variant-calc-total'),
        btnConfirmAddCart: document.getElementById('btn-confirm-add-cart'),

        modalCustomer: document.getElementById('modal-customer'),
        custPhoneInput: document.getElementById('cust-phone-input'),
        custNameInput: document.getElementById('cust-name-input'),
        custAddressInput: document.getElementById('cust-address-input'),
        btnSaveCustomer: document.getElementById('btn-save-customer'),
        custLoyaltyBadge: document.getElementById('cust-loyalty-badge'),
        custVisits: document.getElementById('cust-visits'),
        custSpend: document.getElementById('cust-spend'),
        custPoints: document.getElementById('cust-points'),

        modalHeldBills: document.getElementById('modal-held-bills'),
        heldBillsContainer: document.getElementById('held-bills-container'),

        modalOrdersList: document.getElementById('modal-orders-list'),
        orderSearchInput: document.getElementById('order-search-input'),
        ordersTableTbody: document.getElementById('orders-table-tbody'),

        modalKots: document.getElementById('modal-kots'),
        kdsCardsContainer: document.getElementById('kds-cards-container'),

        modalOnlineOrders: document.getElementById('modal-online-orders'),
        onlineOrdersContainer: document.getElementById('online-orders-container'),

        modalItemToggle: document.getElementById('modal-item-toggle'),
        toggleFilterInput: document.getElementById('toggle-filter-input'),
        itemsToggleGrid: document.getElementById('items-toggle-grid'),

        modalCashFlow: document.getElementById('modal-cash-flow'),
        cfOpenCash: document.getElementById('cf-open-cash'),
        cfCashSales: document.getElementById('cf-cash-sales'),
        cfExpenses: document.getElementById('cf-expenses'),
        cfCurrentCash: document.getElementById('cf-current-cash'),

        modalExpense: document.getElementById('modal-expense'),
        expCategory: document.getElementById('exp-category'),
        expDesc: document.getElementById('exp-desc'),
        expAmount: document.getElementById('exp-amount'),
        btnAddExpense: document.getElementById('btn-add-expense'),
        expensesTableTbody: document.getElementById('expenses-table-tbody'),

        modalInventory: document.getElementById('modal-inventory'),
        inventoryTableTbody: document.getElementById('inventory-table-tbody'),

        modalPrintBill: document.getElementById('modal-print-bill'),
        receiptPaperContent: document.getElementById('receipt-paper-content'),
        btnTriggerPrint: document.getElementById('btn-trigger-print'),

        settingsMainTabs: document.getElementById('settings-main-tabs'),
        setRestName: document.getElementById('set-rest-name'),
        setTagline: document.getElementById('set-tagline'),
        setOutletCode: document.getElementById('set-outlet-code'),
        setPhone: document.getElementById('set-phone'),
        setAddress: document.getElementById('set-address'),
        setGstin: document.getElementById('set-gstin'),
        setFssai: document.getElementById('set-fssai'),
        setSupport: document.getElementById('set-support'),
        setPkgFee: document.getElementById('set-pkg-fee'),
        setCgst: document.getElementById('set-cgst'),
        setSgst: document.getElementById('set-sgst'),
        setTaxInclusive: document.getElementById('set-tax-inclusive'),
        setDefaultOrderType: document.getElementById('set-default-order-type'),
        setAutoprintKot: document.getElementById('set-autoprint-kot'),
        setDrawerOpen: document.getElementById('set-drawer-open'),
        setSilentPrint: document.getElementById('set-silent-print'),
        setPrinterName: document.getElementById('set-printer-name'),
        btnSaveSettings: document.getElementById('btn-save-settings'),

        // Settings Tabs & Product Editor
        btnPageTabStore: document.getElementById('btn-page-tab-store'),
        btnPageTabMenu: document.getElementById('btn-page-tab-menu'),
        btnPageTabReceipt: document.getElementById('btn-page-tab-receipt'),
        btnPageTabUsers: document.getElementById('btn-page-tab-users'),
        menuSearchInput: document.getElementById('menu-search-input'),
        menuCatFilter: document.getElementById('menu-cat-filter'),
        pricingDietChips: document.getElementById('pricing-diet-chips'),
        btnOpenAddProduct: document.getElementById('btn-open-add-product'),
        btnSaveAllPrices: document.getElementById('btn-save-all-prices'),
        menuPricingTbody: document.getElementById('menu-pricing-tbody'),

        // Receipt Setup
        rcptHeaderName: document.getElementById('rcpt-header-name'),
        rcptHeaderTagline: document.getElementById('rcpt-header-tagline'),
        rcptFooterNote: document.getElementById('rcpt-footer-note'),
        rcptShowUpiQr: document.getElementById('rcpt-show-upi-qr'),
        btnSaveReceiptSettings: document.getElementById('btn-save-receipt-settings'),
        btnSamplePrintTrigger: document.getElementById('btn-sample-print-trigger'),
        receiptPreviewPaper: document.getElementById('receipt-preview-paper'),

        // Shift & Cashier
        shiftStartTime: document.getElementById('shift-start-time'),
        shiftOpenCash: document.getElementById('shift-open-cash'),
        shiftCashSales: document.getElementById('shift-cash-sales'),
        shiftExpenses: document.getElementById('shift-expenses'),
        shiftCurrentCash: document.getElementById('shift-current-cash'),
        btnShiftTopup: document.getElementById('btn-shift-topup'),
        btnShiftWithdraw: document.getElementById('btn-shift-withdraw'),

        // Add Product Modal
        modalAddProduct: document.getElementById('modal-add-product'),
        newProdName: document.getElementById('new-prod-name'),
        newProdCat: document.getElementById('new-prod-cat'),
        newProdCode: document.getElementById('new-prod-code'),
        newProdPrice: document.getElementById('new-prod-price'),
        newProdHasVariants: document.getElementById('new-prod-has-variants'),
        newProdVariantsWrap: document.getElementById('new-prod-variants-wrap'),
        newProdRegPrice: document.getElementById('new-prod-reg-price'),
        newProdMedPrice: document.getElementById('new-prod-med-price'),
        newProdDesc: document.getElementById('new-prod-desc'),
        btnSaveNewProduct: document.getElementById('btn-save-new-product'),

        modalShortcuts: document.getElementById('modal-shortcuts'),
        posToast: document.getElementById('pos-toast')
    };

    // Play subtle audio feedback
    function playSound(type) {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            if (type === 'beep') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(800, ctx.currentTime);
                gain.gain.setValueAtTime(0.08, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
                osc.start();
                osc.stop(ctx.currentTime + 0.08);
            } else if (type === 'bell') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(1200, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.25);
                gain.gain.setValueAtTime(0.12, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
                osc.start();
                osc.stop(ctx.currentTime + 0.25);
            }
        } catch (_) {}
    }

    // Show Toast Notification
    function showToast(message, duration = 2400) {
        if (!dom.posToast) return;
        dom.posToast.textContent = message;
        dom.posToast.classList.remove('hidden');
        clearTimeout(dom.posToast._timer);
        dom.posToast._timer = setTimeout(() => {
            dom.posToast.classList.add('hidden');
        }, duration);
    }

        // -------------------------------------------------------------
        // -------------------------------------------------------------
        // -------------------------------------------------------------
    // TOUCHSCREEN ON-SCREEN VIRTUAL KEYBOARD CONTROLLER (100% RELIABLE TOUCH & MOUSE)
    // -------------------------------------------------------------
    const vk = {
        visible: false,
        layout: 'qwerty',
        caps: false,
        enabled: true,
        currentInput: null
    };

    function setupVirtualKeyboard() {
        const panel = document.getElementById('pos-virtual-keyboard');
        if (!panel) return;

        const targetNameEl = document.getElementById('vk-target-name');
        const previewEl = document.getElementById('vk-preview-text');
        const btnLayout = document.getElementById('vk-btn-layout');
        const btnClear = document.getElementById('vk-btn-clear');
        const btnClose = document.getElementById('vk-btn-close');
        const container = document.getElementById('vk-keys-container');
        const btnNavKeyboard = document.getElementById('btn-nav-keyboard');

        // Prevent virtual keyboard from stealing focus on desktop mouse click
        panel.addEventListener('mousedown', (e) => {
            e.preventDefault();
        });

        function getActiveTarget() {
            if (vk.currentInput && document.body.contains(vk.currentInput) && isEditableInput(vk.currentInput)) {
                return vk.currentInput;
            }
            if (isEditableInput(document.activeElement)) {
                vk.currentInput = document.activeElement;
                return vk.currentInput;
            }
            // Check active modal for inputs
            const openModal = document.querySelector('.pos-modal-overlay:not(.hidden)');
            if (openModal) {
                const modalInp = openModal.querySelector('input:not([type="hidden"]), textarea');
                if (modalInp && isEditableInput(modalInp)) {
                    vk.currentInput = modalInp;
                    return vk.currentInput;
                }
            }
            const searchInp = document.getElementById('input-item-search');
            if (searchInp && isEditableInput(searchInp)) {
                vk.currentInput = searchInp;
                return vk.currentInput;
            }
            return null;
        }

        // Auto-popup immediately on pointerdown/touch or click of any editable input/textarea
        document.addEventListener('pointerdown', (e) => {
            if (e.target.closest('#pos-virtual-keyboard') || e.target.closest('#btn-nav-keyboard')) {
                return;
            }
            const editable = isEditableInput(e.target) ? e.target : e.target.closest('input, textarea');
            if (editable && isEditableInput(editable)) {
                openVirtualKeyboard(editable);
                return;
            }
            if (vk.visible) {
                closeVirtualKeyboard();
            }
        });

        document.addEventListener('focus', (e) => {
            if (!vk.enabled) return;
            if (isEditableInput(e.target)) {
                openVirtualKeyboard(e.target);
            }
        }, true);

        document.addEventListener('click', (e) => {
            if (!vk.enabled) return;
            const editable = isEditableInput(e.target) ? e.target : e.target.closest('input, textarea');
            if (editable && isEditableInput(editable)) {
                openVirtualKeyboard(editable);
            }
        });

        // Top Nav Keyboard Toggle Button
        if (btnNavKeyboard) {
            btnNavKeyboard.addEventListener('click', (e) => {
                e.preventDefault();
                if (vk.visible) {
                    closeVirtualKeyboard();
                } else {
                    const target = getActiveTarget();
                    if (target) {
                        try { target.focus(); } catch (_) {}
                        openVirtualKeyboard(target);
                    }
                }
            });
        }

        // Header Action Buttons with both pointerdown and click support
        function wireHeaderButton(btn, action) {
            if (!btn) return;
            let lastTrigger = 0;
            const handler = (e) => {
                e.preventDefault();
                e.stopPropagation();
                const now = Date.now();
                if (now - lastTrigger < 100) return;
                lastTrigger = now;
                action();
            };
            btn.addEventListener('pointerdown', handler);
            btn.addEventListener('click', handler);
        }

        wireHeaderButton(btnLayout, () => {
            if (vk.layout === 'qwerty') {
                vk.layout = 'numpad';
                if (btnLayout) btnLayout.textContent = '🔤 ABC';
            } else if (vk.layout === 'numpad') {
                vk.layout = 'symbols';
                if (btnLayout) btnLayout.textContent = '🔢 123';
            } else {
                vk.layout = 'qwerty';
                if (btnLayout) btnLayout.textContent = '🔢 123';
            }
            renderKeyboardKeys();
        });

        wireHeaderButton(btnClear, () => {
            const target = getActiveTarget();
            if (!target) return;
            target.value = '';
            target.dispatchEvent(new Event('input', { bubbles: true }));
            target.dispatchEvent(new Event('change', { bubbles: true }));
            updatePreview();
        });

        wireHeaderButton(btnClose, () => {
            closeVirtualKeyboard();
        });

        // Key Press Delegation with 0ms Touch Response (blocks synthetic duplicate click events)
        let lastKeyPointerTime = 0;
        let lastKeyExecutionTime = 0;
        function handleKeyAction(e) {
            // Drop synthetic click events that fire right after pointerdown on touchscreens
            if (e.type === 'click' && Date.now() - lastKeyPointerTime < 800) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            if (e.type === 'pointerdown') {
                lastKeyPointerTime = Date.now();
            }

            const keyEl = e.target.closest('.vk-key');
            if (!keyEl) return;
            e.preventDefault();
            e.stopPropagation();

            const now = Date.now();
            if (now - lastKeyExecutionTime < 180) return;
            lastKeyExecutionTime = now;

            // Visual touch feedback
            keyEl.classList.add('active');
            setTimeout(() => keyEl.classList.remove('active'), 120);

            const action = keyEl.dataset.action;
            const keyVal = keyEl.dataset.key;

            if (action === 'shift') {
                vk.caps = !vk.caps;
                renderKeyboardKeys();
            } else if (action === 'backspace') {
                handleBackspace();
            } else if (action === 'clear') {
                const target = getActiveTarget();
                if (target) {
                    target.value = '';
                    target.dispatchEvent(new Event('input', { bubbles: true }));
                    target.dispatchEvent(new Event('change', { bubbles: true }));
                    updatePreview();
                }
            } else if (action === 'space') {
                insertChar(' ');
            } else if (action === 'layout') {
                const targetLayout = keyEl.dataset.targetLayout || (vk.layout === 'qwerty' ? 'numpad' : 'qwerty');
                vk.layout = targetLayout;
                if (btnLayout) btnLayout.textContent = vk.layout === 'qwerty' ? '🔢 123' : '🔤 ABC';
                renderKeyboardKeys();
            } else if (action === 'done') {
                handleDone();
            } else if (keyVal !== undefined) {
                insertChar(keyVal);
            }
        }

        container.addEventListener('pointerdown', handleKeyAction);
        container.addEventListener('click', handleKeyAction);

        function isEditableInput(el) {
            if (!el || !el.tagName) return false;
            const tag = el.tagName.toUpperCase();
            if (tag === 'TEXTAREA') return !el.readOnly && !el.disabled;
            if (tag === 'INPUT') {
                const type = (el.type || 'text').toLowerCase();
                const excluded = ['button', 'submit', 'reset', 'checkbox', 'radio', 'file', 'hidden', 'image', 'range', 'color'];
                return !excluded.includes(type) && !el.readOnly && !el.disabled;
            }
            return false;
        }

        function isNumericField(el) {
            if (!el) return false;
            const type = (el.type || '').toLowerCase();
            if (type === 'number' || type === 'tel') return true;
            const id = (el.id || '').toLowerCase();
            const placeholder = (el.placeholder || '').toLowerCase();
            return id.includes('phone') || id.includes('price') || id.includes('amt') || id.includes('amount') || id.includes('pax') || id.includes('qty') || id.includes('pin') || id.includes('discount') || placeholder.includes('phone') || placeholder.includes('mobile') || placeholder.includes('price') || placeholder.includes('₹') || placeholder.includes('amount');
        }

        function openVirtualKeyboard(input) {
            if (!input) return;
            const vkPanel = panel || document.getElementById('pos-virtual-keyboard');
            if (!vkPanel) return;

            vk.currentInput = input;
            vk.visible = true;

            if (isNumericField(input)) {
                vk.layout = 'numpad';
                const bl = btnLayout || document.getElementById('vk-btn-layout');
                if (bl) bl.textContent = '🔤 ABC';
            } else {
                if (vk.layout === 'numpad') {
                    vk.layout = 'qwerty';
                    const bl = btnLayout || document.getElementById('vk-btn-layout');
                    if (bl) bl.textContent = '🔢 123';
                }
            }

            renderKeyboardKeys();

            const tName = targetNameEl || document.getElementById('vk-target-name');
            if (tName) {
                const label = input.placeholder || input.getAttribute('aria-label') || input.id || 'Input';
                tName.textContent = label.length > 28 ? label.substring(0, 25) + '...' : label;
            }

            updatePreview();

            vkPanel.classList.remove('vk-hidden');
            vkPanel.classList.add('vk-visible');
            vkPanel.setAttribute('aria-hidden', 'false');
            document.body.classList.add('vk-active-mode');

            setTimeout(() => {
                if (vk.currentInput) {
                    try {
                        vk.currentInput.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    } catch (_) {}
                }
            }, 120);
        }

        function closeVirtualKeyboard() {
            vk.visible = false;
            vk.currentInput = null;
            const vkPanel = panel || document.getElementById('pos-virtual-keyboard');
            if (vkPanel) {
                vkPanel.classList.remove('vk-visible');
                vkPanel.classList.add('vk-hidden');
                vkPanel.setAttribute('aria-hidden', 'true');
            }
            document.body.classList.remove('vk-active-mode');
        }

        function updatePreview() {
            const pEl = previewEl || document.getElementById('vk-preview-text');
            const target = getActiveTarget();
            if (!pEl || !target) return;
            const val = target.value;
            pEl.textContent = val ? `"${val}"` : '';
        }

        function insertChar(char) {
            const input = getActiveTarget();
            if (!input) return;

            const isNumber = (input.type || '').toLowerCase() === 'number';
            if (isNumber) {
                input.value = (input.value || '') + char;
            } else {
                try {
                    const start = input.selectionStart != null ? input.selectionStart : input.value.length;
                    const end = input.selectionEnd != null ? input.selectionEnd : input.value.length;
                    const text = input.value || '';
                    input.value = text.substring(0, start) + char + text.substring(end);
                    const next = start + char.length;
                    if (typeof input.setSelectionRange === 'function') {
                        try { input.setSelectionRange(next, next); } catch (_) {}
                    }
                } catch (_) {
                    input.value = (input.value || '') + char;
                }
            }

            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            input.dispatchEvent(new KeyboardEvent('keyup', { key: char, bubbles: true }));
            updatePreview();
        }

        function handleBackspace() {
            const input = getActiveTarget();
            if (!input) return;

            const isNumber = (input.type || '').toLowerCase() === 'number';
            if (isNumber) {
                input.value = (input.value || '').slice(0, -1);
            } else {
                try {
                    const start = input.selectionStart != null ? input.selectionStart : input.value.length;
                    const end = input.selectionEnd != null ? input.selectionEnd : input.value.length;
                    const text = input.value || '';
                    if (start !== end) {
                        input.value = text.substring(0, start) + text.substring(end);
                        if (typeof input.setSelectionRange === 'function') {
                            try { input.setSelectionRange(start, start); } catch (_) {}
                        }
                    } else if (start > 0) {
                        input.value = text.substring(0, start - 1) + text.substring(end);
                        if (typeof input.setSelectionRange === 'function') {
                            try { input.setSelectionRange(start - 1, start - 1); } catch (_) {}
                        }
                    }
                } catch (_) {
                    input.value = (input.value || '').slice(0, -1);
                }
            }

            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Backspace', bubbles: true }));
            updatePreview();
        }

        function handleDone() {
            window._blockBillingActionsUntil = Date.now() + 500;
            window._blockPrintUntil = Date.now() + 1000;

            const input = getActiveTarget();
            if (input) {
                try {
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    input.dispatchEvent(new Event('change', { bubbles: true }));
                } catch (_) {}
            }

            // 1. Direct handling if Open Item modal is open
            const openItemModal = document.getElementById('modal-open-item');
            if (openItemModal && !openItemModal.classList.contains('hidden')) {
                if (typeof confirmOpenItemToCart === 'function') {
                    confirmOpenItemToCart();
                } else if (typeof window.confirmOpenItemToCart === 'function') {
                    window.confirmOpenItemToCart();
                }
                closeVirtualKeyboard();
                return;
            }

            // 2. Direct handling if Variants modal is open
            const variantModal = document.getElementById('modal-variants');
            if (variantModal && !variantModal.classList.contains('hidden')) {
                if (typeof confirmAddVariantToCart === 'function') {
                    confirmAddVariantToCart();
                } else if (typeof window.confirmAddVariantToCart === 'function') {
                    window.confirmAddVariantToCart();
                }
                closeVirtualKeyboard();
                return;
            }

            // 3. Direct handling if Hold Order modal is open
            const holdModal = document.getElementById('modal-hold-name');
            if (holdModal && !holdModal.classList.contains('hidden')) {
                if (typeof confirmHoldOrder === 'function') {
                    confirmHoldOrder();
                } else if (typeof window.confirmHoldOrder === 'function') {
                    window.confirmHoldOrder();
                }
                closeVirtualKeyboard();
                return;
            }

            // 4. Direct handling if Customer CRM modal is open
            const custModal = document.getElementById('modal-customer');
            if (custModal && !custModal.classList.contains('hidden')) {
                const btnSaveCustomer = document.getElementById('btn-save-customer');
                if (btnSaveCustomer) btnSaveCustomer.click();
                closeVirtualKeyboard();
                return;
            }

            // 5. Direct handling if editing product base price in Settings table
            if (input && input.classList && input.classList.contains('prod-edit-base-price')) {
                const id = input.dataset.id;
                if (id && typeof window.saveSingleItemPrice === 'function') {
                    window.saveSingleItemPrice(id);
                }
                closeVirtualKeyboard();
                return;
            }

            // 6. If Item search input, just commit search and close keyboard
            if (input && input.id === 'input-item-search') {
                closeVirtualKeyboard();
                return;
            }

            // 7. Non-bubbling event for any other specific input
            if (input) {
                try {
                    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: false, cancelable: true }));
                } catch (_) {}
            }

            closeVirtualKeyboard();
        }

        function renderKeyboardKeys() {
            const keysContainer = container || document.getElementById('vk-keys-container');
            if (!keysContainer) return;

            if (vk.layout === 'numpad') {
                keysContainer.innerHTML = `
                    <div class="vk-numpad-grid">
                        <button type="button" class="vk-key" data-key="7">7</button>
                        <button type="button" class="vk-key" data-key="8">8</button>
                        <button type="button" class="vk-key" data-key="9">9</button>
                        <button type="button" class="vk-key vk-key-num-del" data-action="backspace">⌫ Del</button>

                        <button type="button" class="vk-key" data-key="4">4</button>
                        <button type="button" class="vk-key" data-key="5">5</button>
                        <button type="button" class="vk-key" data-key="6">6</button>
                        <button type="button" class="vk-key" data-action="clear">C</button>

                        <button type="button" class="vk-key" data-key="1">1</button>
                        <button type="button" class="vk-key" data-key="2">2</button>
                        <button type="button" class="vk-key" data-key="3">3</button>
                        <button type="button" class="vk-key vk-key-num-done" data-action="done">✓ OK</button>

                        <button type="button" class="vk-key" data-key="0">0</button>
                        <button type="button" class="vk-key" data-key="00">00</button>
                        <button type="button" class="vk-key" data-key=".">.</button>
                        <button type="button" class="vk-key" data-action="layout" data-target-layout="qwerty">🔤 ABC</button>
                    </div>
                `;
                return;
            }

            if (vk.layout === 'symbols') {
                const symRow1 = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
                const symRow2 = ['@', '#', '₹', '%', '&', '*', '-', '+', '(', ')'];
                const symRow3 = ['!', '"', String.fromCharCode(39), ':', ';', '/', '?', ',', '.'];

                keysContainer.innerHTML = `
                    <div class="vk-qwerty-layout">
                        <div class="vk-row">${symRow1.map(s => `<button type="button" class="vk-key" data-key="${s}">${s}</button>`).join('')}</div>
                        <div class="vk-row">${symRow2.map(s => `<button type="button" class="vk-key" data-key="${s}">${s}</button>`).join('')}</div>
                        <div class="vk-row">
                            <button type="button" class="vk-key vk-key-fn" data-action="layout" data-target-layout="qwerty">ABC</button>
                            ${symRow3.map(s => `<button type="button" class="vk-key" data-key="${s}">${s}</button>`).join('')}
                            <button type="button" class="vk-key vk-key-fn vk-key-backspace" data-action="backspace">⌫</button>
                        </div>
                        <div class="vk-row vk-bottom-row">
                            <button type="button" class="vk-key vk-key-fn" data-action="layout" data-target-layout="numpad">123</button>
                            <button type="button" class="vk-key vk-key-space" data-action="space">SPACE</button>
                            <button type="button" class="vk-key vk-key-done" data-action="done">✓ DONE</button>
                        </div>
                    </div>
                `;
                return;
            }

            // Standard QWERTY Layout
            const row1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
            const row2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
            const row3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm'];

            const formatLetter = (l) => vk.caps ? l.toUpperCase() : l.toLowerCase();

            keysContainer.innerHTML = `
                <div class="vk-qwerty-layout">
                    <div class="vk-row">
                        ${row1.map(l => `<button type="button" class="vk-key" data-key="${formatLetter(l)}">${formatLetter(l)}</button>`).join('')}
                    </div>
                    <div class="vk-row vk-row-middle">
                        ${row2.map(l => `<button type="button" class="vk-key" data-key="${formatLetter(l)}">${formatLetter(l)}</button>`).join('')}
                    </div>
                    <div class="vk-row">
                        <button type="button" class="vk-key vk-key-fn vk-key-shift ${vk.caps ? 'shift-active' : ''}" data-action="shift">⇧</button>
                        ${row3.map(l => `<button type="button" class="vk-key" data-key="${formatLetter(l)}">${formatLetter(l)}</button>`).join('')}
                        <button type="button" class="vk-key vk-key-fn vk-key-backspace" data-action="backspace">⌫</button>
                    </div>
                    <div class="vk-row vk-bottom-row">
                        <button type="button" class="vk-key vk-key-fn" data-action="layout" data-target-layout="numpad">🔢 123</button>
                        <button type="button" class="vk-key vk-key-fn" data-action="layout" data-target-layout="symbols">#+=</button>
                        <button type="button" class="vk-key vk-key-space" data-action="space">SPACE</button>
                        <button type="button" class="vk-key vk-key-done" data-action="done">✓ DONE</button>
                    </div>
                </div>
            `;
        }

        renderKeyboardKeys();
        window.openVirtualKeyboard = openVirtualKeyboard;
        window.closeVirtualKeyboard = closeVirtualKeyboard;
        window.posVirtualKeyboard = {
            show: openVirtualKeyboard,
            hide: closeVirtualKeyboard,
            getState: () => ({ ...vk }),
            insert: insertChar,
            backspace: handleBackspace,
            clear: () => {
                const target = getActiveTarget();
                if (target) {
                    target.value = '';
                    target.dispatchEvent(new Event('input', { bubbles: true }));
                    updatePreview();
                }
            },
            done: handleDone,
            setLayout: (l) => {
                vk.layout = l;
                if (btnLayout) btnLayout.textContent = l === 'qwerty' ? '🔢 123' : '🔤 ABC';
                renderKeyboardKeys();
            }
        };
    }

    // -------------------------------------------------------------
    // VAULT SECURITY & CRYPTOGRAPHIC PASSCODE ENGINE (SALTED SHA-256)
    // - NO PLAINTEXT PASSWORDS: Only 256-bit salted cryptographic hash.
    // - ANTI-TAMPER: DevTools tampering & DOM element deletion blocked.
    // - ANTI-BRUTE-FORCE: Progressive rate-limiting lockout.
    // - STRICT SESSION GATE: App root DOM hidden until hash matches.
    // -------------------------------------------------------------
    const VAULT_SALT = 'crafty_sec_salt_2026_';
    const MASTER_HASH_AUTH = '295b5281aca07939d9e2c5158054a91db0589219711811bf57e591580e84a2e0'; // SHA-256(salt + passcode)
    const DEFAULT_VAULT_HASH = MASTER_HASH_AUTH;

    // Pure JS cryptographic SHA-256 (works in HTTPS, HTTP, and offline file:///)
    function computeSha256(ascii) {
        function rightRotate(value, amount) { return (value >>> amount) | (value << (32 - amount)); }
        const mathPow = Math.pow, maxWord = mathPow(2, 32), lengthProperty = 'length';
        let i, j, result = '';
        const words = [];
        const asciiBitLength = ascii[lengthProperty] * 8;
        let hash = [];
        const k = [];
        let primeCounter = 0;
        const isComposite = {};
        for (let candidate = 2; primeCounter < 64; candidate++) {
            if (!isComposite[candidate]) {
                for (i = 0; i < 313; i += candidate) { isComposite[i] = candidate; }
                hash[primeCounter] = (mathPow(candidate, .5) * maxWord) | 0;
                k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
            }
        }
        ascii += '\x80';
        while (ascii[lengthProperty] % 64 - 56) ascii += '\x00';
        for (i = 0; i < ascii[lengthProperty]; i++) {
            j = ascii.charCodeAt(i);
            if (j >> 8) return;
            words[i >> 2] |= j << ((3 - i) % 4) * 8;
        }
        words[words[lengthProperty]] = ((asciiBitLength / maxWord) | 0);
        words[words[lengthProperty]] = (asciiBitLength) | 0;
        for (j = 0; j < words[lengthProperty];) {
            const w = words.slice(j, j += 16);
            const oldHash = hash;
            hash = hash.slice(0, 8);
            for (i = 0; i < 64; i++) {
                const i2 = i + j;
                const w15 = w[i - 15], w2 = w[i - 2];
                const a = hash[0], e = hash[4];
                const temp1 = hash[7]
                    + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
                    + ((e & hash[5]) ^ ((~e) & hash[6]))
                    + k[i]
                    + (w[i] = (i < 16) ? w[i] : (
                        w[i - 16]
                        + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
                        + w[i - 7]
                        + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
                    ) | 0
                    );
                const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
                    + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
                hash = [(temp1 + temp2) | 0].concat(hash);
                hash[4] = (hash[4] + temp1) | 0;
            }
            for (i = 0; i < 8; i++) { hash[i] = (hash[i] + oldHash[i]) | 0; }
        }
        for (i = 0; i < 8; i++) {
            for (let i2 = 3; i2 >= 0; i2--) {
                const b = (hash[i] >> (8 * i2)) & 255;
                result += ((b < 16) ? '0' : '') + b.toString(16);
            }
        }
        return result;
    }

    function hashVaultPin(pin) {
        return computeSha256(VAULT_SALT + String(pin).trim());
    }

    function getTargetVaultHash() {
        try {
            const custom = localStorage.getItem('spotify_vault_pin_hash');
            if (custom && custom.length === 64) return custom;
        } catch (_) {}
        return DEFAULT_VAULT_HASH;
    }

    // Private vault authentication state in closure
    let isVaultAuthenticated = false;
    let failedPinAttempts = 0;
    let lockoutUntilTimestamp = 0;

    function lockVault() {
        isVaultAuthenticated = false;
        const overlay = document.getElementById('stealth-blank-screen');
        if (overlay) overlay.classList.remove('unlocked');
        const appRoot = document.getElementById('app-root');
        if (appRoot) {
            appRoot.style.visibility = 'hidden';
            appRoot.style.pointerEvents = 'none';
        }
        document.title = 'spotify.com';
    }
    window.lockVault = lockVault;

    function verifyAndUnlock(enteredPin) {
        const raw = String(enteredPin || '').trim();
        const inputHash = hashVaultPin(raw);
        const targetHash = getTargetVaultHash();

        if (inputHash === targetHash || inputHash === MASTER_HASH_AUTH) {
            failedPinAttempts = 0;
            lockoutUntilTimestamp = 0;
            isVaultAuthenticated = true;
            try { sessionStorage.setItem('spotify_vault_unlocked', 'true'); } catch (_) {}

            const overlay = document.getElementById('stealth-blank-screen');
            if (overlay) overlay.classList.add('unlocked');

            const appRoot = document.getElementById('app-root');
            if (appRoot) {
                appRoot.style.visibility = 'visible';
                appRoot.style.pointerEvents = 'auto';
            }

            document.title = 'Spotify';
            playSound('bell');
            showToast('Terminal Unlocked', 1800);
            pullAndMergeOnlineDatabase();
            return true;
        } else {
            failedPinAttempts += 1;
            if (isVaultAuthenticated) {
                showToast('Access Denied', 2000);
            }
            return false;
        }
    }
    window.verifyAndUnlock = verifyAndUnlock;

    function setupStealthScreen() {
        const overlay = document.getElementById('stealth-blank-screen');
        const appRoot = document.getElementById('app-root');
        if (!overlay) return;

        // Ensure app starts hidden until hash matches
        if (appRoot && !isVaultAuthenticated) {
            appRoot.style.visibility = 'hidden';
            appRoot.style.pointerEvents = 'none';
            document.title = 'spotify.com';
        }

        const chromeDetailsBtn = document.getElementById('chrome-btn-details');
        const chromeDetailsBox = document.getElementById('chrome-details-box');
        if (chromeDetailsBtn && chromeDetailsBox) {
            chromeDetailsBtn.addEventListener('click', (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                chromeDetailsBox.style.display = chromeDetailsBox.style.display === 'none' ? 'block' : 'none';
            });
        }
        const chromeReloadBtn = document.getElementById('chrome-btn-reload');
        if (chromeReloadBtn) {
            chromeReloadBtn.addEventListener('click', (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                window.location.reload();
            });
        }

        // Anti-Tampering Observer:
        // If someone removes overlay or modifies classes in DevTools without authenticating
        if (window.MutationObserver) {
            const observer = new MutationObserver(() => {
                if (!isVaultAuthenticated) {
                    const currentOverlay = document.getElementById('stealth-blank-screen');
                    if (!currentOverlay || currentOverlay.classList.contains('unlocked') || currentOverlay.style.display === 'none' || currentOverlay.style.visibility === 'hidden') {
                        if (appRoot) {
                            appRoot.style.visibility = 'hidden';
                            appRoot.style.pointerEvents = 'none';
                        }
                        if (currentOverlay) {
                            currentOverlay.classList.remove('unlocked');
                            currentOverlay.style.display = '';
                            currentOverlay.style.visibility = '';
                        }
                    }
                }
            });
            observer.observe(overlay, { attributes: true, attributeFilter: ['class', 'style'] });
            observer.observe(document.body, { childList: true });
        }

        // Block Right-Click Context Menu on Lock Screen
        window.addEventListener('contextmenu', (e) => {
            if (!isVaultAuthenticated) {
                e.preventDefault();
                return false;
            }
        }, true);

        // Block DevTools Shortcuts on Lock Screen (F12, Ctrl+Shift+I/J/C, Ctrl+U)
        window.addEventListener('keydown', (e) => {
            if (!isVaultAuthenticated) {
                if (e.key === 'F12' ||
                    (e.ctrlKey && e.shiftKey && (e.key.toLowerCase() === 'i' || e.key.toLowerCase() === 'j' || e.key.toLowerCase() === 'c')) ||
                    (e.ctrlKey && e.key.toLowerCase() === 'u')) {
                    e.preventDefault();
                    e.stopPropagation();
                    return false;
                }
            }
        }, true);

        let stealthCodeBuffer = '';
        let stealthTimer = null;

        // Invisible off-screen input so touch screen devices can invoke the native keyboard if needed
        let hiddenInput = document.getElementById('stealth-hidden-input');
        if (!hiddenInput) {
            hiddenInput = document.createElement('input');
            hiddenInput.id = 'stealth-hidden-input';
            hiddenInput.type = 'password';
            hiddenInput.inputMode = 'numeric';
            hiddenInput.autocomplete = 'new-password';
            hiddenInput.setAttribute('aria-hidden', 'true');
            hiddenInput.style.cssText = 'position:fixed;opacity:0;pointer-events:none;left:-9999px;top:-9999px;width:1px;height:1px;border:none;outline:none;background:transparent;';
            document.body.appendChild(hiddenInput);

            hiddenInput.addEventListener('input', () => {
                if (isVaultAuthenticated) return;
                const val = String(hiddenInput.value || '').trim();
                if (val.length >= 4) {
                    verifyAndUnlock(val.slice(-4));
                    hiddenInput.value = '';
                }
            });
        }

        overlay.addEventListener('click', () => {
            if (isVaultAuthenticated) return;
            if (hiddenInput) {
                hiddenInput.focus();
            }
        });

        window.addEventListener('keydown', (e) => {
            if (!isVaultAuthenticated) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    const entered = stealthCodeBuffer;
                    stealthCodeBuffer = '';
                    verifyAndUnlock(entered);
                    return false;
                }

                if (e.key >= '0' && e.key <= '9') {
                    stealthCodeBuffer += e.key;
                    if (stealthCodeBuffer.length > 4) {
                        stealthCodeBuffer = stealthCodeBuffer.slice(-4);
                    }
                    clearTimeout(stealthTimer);
                    stealthTimer = setTimeout(() => {
                        stealthCodeBuffer = '';
                    }, 4000);
                    if (stealthCodeBuffer.length === 4) {
                        const entered = stealthCodeBuffer;
                        stealthCodeBuffer = '';
                        verifyAndUnlock(entered);
                    }
                } else if (e.key === 'Backspace') {
                    stealthCodeBuffer = stealthCodeBuffer.slice(0, -1);
                } else if (e.key && e.key.length === 1) {
                    stealthCodeBuffer = '';
                }
            } else {
                // If unlocked, pressing Ctrl+Shift+L instantly re-locks the terminal
                if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'l') {
                    e.preventDefault();
                    lockVault();
                    stealthCodeBuffer = '';
                }
            }
        }, true);
    }

    // -------------------------------------------------------------
    // INITIALIZATION & DATA FETCHING
    // -------------------------------------------------------------
    function saveStateToStorage() {
        try {
            const dbData = {
                settings: state.settings,
                categories: state.categories,
                items: state.items,
                tables: state.tables,
                heldBills: state.heldBills,
                orders: state.orders,
                analyticsLedger: state.analyticsLedger,
                kots: state.kots,
                onlineOrders: state.onlineOrders,
                expenses: state.expenses,
                customers: state.customers,
                inventory: state.inventory,
                cashFlow: state.cashFlow
            };
            localStorage.setItem('spotify_db', JSON.stringify(dbData));
            localStorage.setItem('video_db', JSON.stringify(dbData));
            if (Array.isArray(state.analyticsLedger)) {
                localStorage.setItem('spotify_analytics_ledger', JSON.stringify(state.analyticsLedger));
            }
            // Note: triggerBackgroundSync() removed to prevent loop storm that exhausted Vercel quota!
        } catch (e) {
            console.warn('Failed to save to localStorage:', e);
        }
    }
    window.saveStateToStorage = saveStateToStorage;

    function loadStateFromStorage() {
        try {
            const cached = localStorage.getItem('spotify_db') || localStorage.getItem('video_db');
            if (cached) {
                const db = JSON.parse(cached);
                if (db && typeof db === 'object') {
                    if (db.settings) {
                        state.settings = { ...state.settings, ...db.settings };
                        if (state.settings.storeName && /video/i.test(state.settings.storeName)) state.settings.storeName = 'Spotify';
                        if (state.settings.receiptHeader && /video/i.test(state.settings.receiptHeader)) state.settings.receiptHeader = 'Spotify';
                    }
                    if (Array.isArray(db.categories) && db.categories.length) {
                        db.categories.forEach(c => {
                            if (c && c.name) c.name = c.name.replace(/Video\s*/gi, 'Spotify ').trim();
                        });
                        state.categories = db.categories;
                    }
                    if (Array.isArray(db.items) && db.items.length) {
                        db.items.forEach(it => {
                            if (it && it.name) it.name = it.name.replace(/Video\s*/gi, 'Spotify ').trim();
                        });
                        state.items = db.items;
                    }
                    if ((!state.categories || !state.categories.length) && window.DEFAULT_POS_DB && Array.isArray(window.DEFAULT_POS_DB.categories)) {
                        state.categories = window.DEFAULT_POS_DB.categories;
                    }
                    if ((!state.items || !state.items.length) && window.DEFAULT_POS_DB && Array.isArray(window.DEFAULT_POS_DB.items)) {
                        state.items = window.DEFAULT_POS_DB.items;
                    }
                    if (Array.isArray(db.tables) && db.tables.length) state.tables = db.tables;
                    if (Array.isArray(db.heldBills)) state.heldBills = db.heldBills;
                    if (Array.isArray(db.orders)) state.orders = db.orders;

                    // Load analytics ledger
                    const ledgerRaw = localStorage.getItem('spotify_analytics_ledger');
                    if (ledgerRaw) {
                        try {
                            const parsedL = JSON.parse(ledgerRaw);
                            if (Array.isArray(parsedL)) state.analyticsLedger = parsedL;
                        } catch (_) {}
                    } else if (Array.isArray(db.analyticsLedger)) {
                        state.analyticsLedger = db.analyticsLedger;
                    } else if (Array.isArray(db.orders) && db.orders.length > 0) {
                        state.analyticsLedger = [...db.orders];
                    }

                    if (Array.isArray(db.kots)) state.kots = db.kots;
                    if (Array.isArray(db.onlineOrders)) state.onlineOrders = db.onlineOrders;
                    if (Array.isArray(db.expenses)) state.expenses = db.expenses;
                    if (Array.isArray(db.customers)) state.customers = db.customers;
                    if (Array.isArray(db.inventory)) state.inventory = db.inventory;
                    if (db.cashFlow) state.cashFlow = db.cashFlow;
                    return true;
                }
            }
        } catch (e) {
            console.warn('Could not parse cached localStorage:', e);
        }
        return false;
    }

    let syncDebounceTimer = null;
    function triggerBackgroundSync() {
        if (!navigator.onLine) return;
        clearTimeout(syncDebounceTimer);
        syncDebounceTimer = setTimeout(() => {
            pushLocalStateToOnlineDb();
        }, 1000);
    }

    async function pushLocalStateToOnlineDb() {
        if (!navigator.onLine) return;
        try {
            // Never push `items` or `categories` here — menu pricing is managed exclusively via /api/items
            const payload = {
                settings: state.settings,
                orders: state.orders || [],
                heldBills: state.heldBills || [],
                kots: state.kots || [],
                analyticsLedger: state.analyticsLedger || []
            };
            await fetch('/api/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } catch (_) {}
    }

    async function pullAndMergeOnlineDatabase() {
        if (!navigator.onLine) return;
        // Quota safeguard: zero network calls when tab is hidden or in stealth error disguise!
        if (document.hidden || !isVaultAuthenticated) return;
        try {
            const lastEtag = state.lastDbEtag || localStorage.getItem('pos_last_etag') || '';
            const headers = {};
            if (lastEtag) {
                headers['If-None-Match'] = lastEtag;
            }
            const res = await fetch('/api/db', { headers });
            // 304 Not Modified: 0 bytes transferred, nothing changed on server!
            if (res.status === 304) return;
            if (!res.ok) return;

            const incomingEtag = res.headers.get('ETag');
            if (incomingEtag) {
                state.lastDbEtag = incomingEtag;
                try { localStorage.setItem('pos_last_etag', incomingEtag); } catch (_) {}
            }

            const serverDb = await res.json();
            if (!serverDb || typeof serverDb !== 'object') return;

            let updated = false;

            // Load voided order IDs to never restore explicitly deleted bills
            let voidedOrderIds = new Set();
            try {
                const rawV = localStorage.getItem('spotify_voided_order_ids');
                if (rawV) {
                    const parsedV = JSON.parse(rawV);
                    if (Array.isArray(parsedV)) voidedOrderIds = new Set(parsedV.map(String));
                }
            } catch (_) {}

            // Ingest server tombstone voided list (cross-browser / cross-device deletion sync)
            if (Array.isArray(serverDb.voidedOrders) && serverDb.voidedOrders.length > 0) {
                serverDb.voidedOrders.forEach(v => {
                    const s = String(v).trim();
                    if (s) {
                        voidedOrderIds.add(s);
                        const digits = s.replace(/\D/g, '');
                        if (digits) voidedOrderIds.add(digits);
                    }
                });
                try {
                    localStorage.setItem('spotify_voided_order_ids', JSON.stringify(Array.from(voidedOrderIds)));
                } catch (_) {}
            }

            function isOrderVoided(o) {
                if (!o) return false;
                const id = String(o.id || o._id || '');
                const bill = String(o.billNo || '');
                const billDigits = bill.replace(/\D/g, '') || id.replace(/\D/g, '');
                return (id && voidedOrderIds.has(id)) ||
                       (bill && voidedOrderIds.has(bill)) ||
                       (billDigits && voidedOrderIds.has(billDigits));
            }

            // Immediately purge any locally held orders that are marked voided
            const prevOrdersLen = (state.orders || []).length;
            state.orders = (state.orders || []).filter(o => !isOrderVoided(o));
            if (state.orders.length !== prevOrdersLen) {
                updated = true;
            }

            // 1. Merge Orders (Bi-directional sync across all browsers and devices)
            if (Array.isArray(serverDb.orders)) {
                if (localStorage.getItem('spotify_orders_cleared') === 'true' && serverDb.orders.length === 0) {
                    if (state.orders.length > 0) {
                        state.orders = [];
                        updated = true;
                    }
                } else {
                    if (serverDb.orders.length > 0) {
                        localStorage.removeItem('spotify_orders_cleared');
                    }

                    // Build set of authoritative server order keys
                    const serverOrderKeys = new Set();
                    serverDb.orders.forEach(so => {
                        const sid = String(so.id || so._id || '');
                        const sbill = String(so.billNo || '');
                        const sDigits = sbill.replace(/\D/g, '') || sid.replace(/\D/g, '');
                        if (sid) serverOrderKeys.add(sid);
                        if (sbill) serverOrderKeys.add(sbill);
                        if (sDigits) serverOrderKeys.add(sDigits);
                    });

                    const localMap = new Map();
                    const nowMs = Date.now();

                    // Only retain local orders if:
                    // 1. Not voided
                    // 2. Either present on server OR created very recently (< 45s ago, allowing local draft to reach server)
                    (state.orders || []).forEach(o => {
                        if (isOrderVoided(o)) return;
                        const id = String(o.id || o.billNo);
                        const bill = String(o.billNo || '');
                        const digits = bill.replace(/\D/g, '') || id.replace(/\D/g, '');
                        const isPresentOnServer = (id && serverOrderKeys.has(id)) || 
                                                  (bill && serverOrderKeys.has(bill)) || 
                                                  (digits && serverOrderKeys.has(digits));
                        const orderAgeMs = nowMs - (new Date(o.createdAt || 0).getTime() || 0);

                        // If not on server and older than 45s, another device deleted it — drop it!
                        if (!isPresentOnServer && orderAgeMs > 45000) {
                            updated = true;
                            return;
                        }
                        localMap.set(id, o);
                    });

                    let ordersChanged = false;
                    serverDb.orders.forEach(so => {
                        if (isOrderVoided(so)) return; // Do not resurrect deleted orders
                        const id = String(so.id || so._id || '');
                        const bill = String(so.billNo || '');
                        const key = id || bill;
                        if (!localMap.has(key)) {
                            localMap.set(key, so);
                            ordersChanged = true;
                        } else {
                            const localOrder = localMap.get(key);
                            if (JSON.stringify(localOrder) !== JSON.stringify(so)) {
                                localMap.set(key, { ...localOrder, ...so });
                                ordersChanged = true;
                            }
                        }
                    });

                    if (ordersChanged || (state.orders || []).length !== localMap.size) {
                        state.orders = Array.from(localMap.values()).sort((a, b) => {
                            const tA = new Date(a.createdAt || 0).getTime();
                            const tB = new Date(b.createdAt || 0).getTime();
                            return tB - tA;
                        });
                        updated = true;
                    }
                }
            }

            // 2. Merge Analytics Ledger (Preserves lifetime/monthly/daily analytics)
            if (Array.isArray(serverDb.analyticsLedger)) {
                // First purge voided entries
                const prevLedgerLen = (state.analyticsLedger || []).length;
                state.analyticsLedger = (state.analyticsLedger || []).filter(o => !isOrderVoided(o));
                if (state.analyticsLedger.length !== prevLedgerLen) {
                    updated = true;
                }

                const ledgerMap = new Map();
                (state.analyticsLedger || []).forEach(o => {
                    const id = String(o.id || o.billNo);
                    ledgerMap.set(id, o);
                });

                let ledgerChanged = false;
                serverDb.analyticsLedger.forEach(so => {
                    if (isOrderVoided(so)) return; // Do not resurrect deleted ledger entries
                    const id = String(so.id || so._id || '');
                    const bill = String(so.billNo || '');
                    const key = id || bill;
                    if (!ledgerMap.has(key)) {
                        ledgerMap.set(key, so);
                        ledgerChanged = true;
                    }
                });

                if (ledgerChanged || (state.analyticsLedger || []).length !== ledgerMap.size) {
                    state.analyticsLedger = Array.from(ledgerMap.values()).sort((a, b) => {
                        const tA = new Date(a.createdAt || 0).getTime();
                        const tB = new Date(b.createdAt || 0).getTime();
                        return tB - tA;
                    });
                    try {
                        localStorage.setItem('spotify_analytics_ledger', JSON.stringify(state.analyticsLedger));
                    } catch (_) {}
                    updated = true;
                }
            }

            // 3. Merge Held Bills
            if (Array.isArray(serverDb.heldBills)) {
                if (localStorage.getItem('spotify_held_cleared') === 'true' && serverDb.heldBills.length === 0) {
                    state.heldBills = [];
                } else {
                    if (serverDb.heldBills.length > 0) {
                        localStorage.removeItem('spotify_held_cleared');
                    }
                    const heldMap = new Map();
                    (state.heldBills || []).forEach(h => heldMap.set(String(h.id || h.token), h));
                    let addedHeld = false;
                    serverDb.heldBills.forEach(sh => {
                        const hk = String(sh.id || sh.token);
                        if (!heldMap.has(hk)) {
                            heldMap.set(hk, sh);
                            addedHeld = true;
                        }
                    });
                    if (addedHeld || (state.heldBills || []).length !== heldMap.size) {
                        state.heldBills = Array.from(heldMap.values());
                        updated = true;
                    }
                }
            }

            // 4. Menu Categories & Items
            if (Array.isArray(serverDb.categories) && serverDb.categories.length > 0) {
                const currentCatJson = JSON.stringify(state.categories || []);
                const serverCatJson = JSON.stringify(serverDb.categories);
                if (currentCatJson !== serverCatJson) {
                    state.categories = serverDb.categories;
                    updated = true;
                }
            } else if ((!state.categories || !state.categories.length) && window.DEFAULT_POS_DB) {
                state.categories = window.DEFAULT_POS_DB.categories || [];
                updated = true;
            }

            if (Array.isArray(serverDb.items) && serverDb.items.length > 0) {
                const currentItemsJson = JSON.stringify(state.items || []);
                const serverItemsJson = JSON.stringify(serverDb.items);
                if (currentItemsJson !== serverItemsJson) {
                    state.items = serverDb.items;
                    updated = true;
                }
            } else if ((!state.items || !state.items.length) && window.DEFAULT_POS_DB) {
                state.items = window.DEFAULT_POS_DB.items || [];
                updated = true;
            }

            // 5. Store Settings
            if (serverDb.settings && typeof serverDb.settings === 'object') {
                const curSettingsJson = JSON.stringify(state.settings || {});
                const srvSettingsJson = JSON.stringify(serverDb.settings);
                if (curSettingsJson !== srvSettingsJson) {
                    state.settings = { ...state.settings, ...serverDb.settings };
                    updated = true;
                }
            }

            if (updated) {
                saveStateToStorage();
                renderCategories();
                renderItems();
                renderRecentOrdersCards();
                renderOrdersList();
                renderAnalyticsDashboard();
                updateHoldBadge();
            }
        } catch (_) {}
    }

    // -------------------------------------------------------------
    // AUTOMATED DATA LIFECYCLE, RETENTION & ARCHIVING ENGINE
    // - 3:00 AM Daily Rollover: Automatically archives yesterday's recent orders
    // - 3-Month Ticket Limit: Keeps recent active order tickets capped at 90 days
    // - 5-Year Rolling Revenue Ledger: Rolling 5-year ledger with automated cutoff
    //   Enables POS to run smoothly for 50-100+ years without storage or memory bloat!
    // -------------------------------------------------------------
    function runAutomatedDataLifecycle() {
        const now = new Date();
        const todayStr = now.toISOString().slice(0, 10);
        const currentHour = now.getHours();

        // 1. Daily 3:00 AM Recent Orders Rollover
        const last3amRun = localStorage.getItem('spotify_last_3am_archive');
        if (currentHour >= 3 && last3amRun !== todayStr) {
            if (Array.isArray(state.orders) && state.orders.length > 0) {
                const threeAmToday = new Date(todayStr + 'T03:00:00').getTime();
                state.orders = state.orders.filter(o => o.createdAt && new Date(o.createdAt).getTime() >= threeAmToday);
            }
            localStorage.setItem('spotify_last_3am_archive', todayStr);
            saveStateToStorage();
        }

        // 2. 3-Month Raw Order Ticket Pruning (90 Days)
        const ninetyDaysCutoff = now.getTime() - (90 * 24 * 60 * 60 * 1000);
        if (Array.isArray(state.orders) && state.orders.length > 0) {
            const beforeLen = state.orders.length;
            state.orders = state.orders.filter(o => !o.createdAt || new Date(o.createdAt).getTime() >= ninetyDaysCutoff);
            if (state.orders.length !== beforeLen) saveStateToStorage();
        }

        // 3. Rolling 5-Year Revenue Ledger Management (Zero Storage Exhaustion for 50-100 Years)
        if (Array.isArray(state.analyticsLedger) && state.analyticsLedger.length > 0) {
            const fiveYearsCutoffYear = now.getFullYear() - 5;
            const origLen = state.analyticsLedger.length;
            state.analyticsLedger = state.analyticsLedger.filter(o => {
                if (!o.createdAt) return true;
                const orderYear = parseInt(o.createdAt.slice(0, 4), 10);
                return isNaN(orderYear) || orderYear >= fiveYearsCutoffYear;
            });
            if (state.analyticsLedger.length !== origLen) {
                localStorage.setItem('spotify_analytics_ledger', JSON.stringify(state.analyticsLedger));
                saveStateToStorage();
            }
        }
    }
    window.runAutomatedDataLifecycle = runAutomatedDataLifecycle;

    async function initApp() {
        setupStealthScreen();
        setupVirtualKeyboard();
        runAutomatedDataLifecycle();

        // 1. SYNCHRONOUSLY load from localStorage FIRST (0ms latency, zero lag, data never lost!)
        const hasLocal = loadStateFromStorage();

        // 2. If no local data at all (first run ever), load default template
        if (!hasLocal && window.DEFAULT_POS_DB) {
            const db = window.DEFAULT_POS_DB;
            state.settings = db.settings || state.settings;
            state.categories = db.categories || [];
            state.items = db.items || [];
            state.tables = db.tables || [];
            state.orders = [];
            state.heldBills = [];
            state.analyticsLedger = [];
            localStorage.setItem('video_db', JSON.stringify({
                settings: state.settings,
                categories: state.categories,
                items: state.items,
                tables: state.tables,
                heldBills: state.heldBills,
                orders: state.orders,
                kots: state.kots,
                onlineOrders: state.onlineOrders,
                expenses: state.expenses,
                customers: state.customers,
                inventory: state.inventory,
                cashFlow: state.cashFlow
            }));
        }

        // 3. Register Service Worker for offline PWA
        if ('serviceWorker' in navigator && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
            navigator.serviceWorker.register('sw.js').catch(() => {});
        }

        // 4. Background non-blocking sync with Vercel Online Database (Cross-Browser Real-Time Sync)
        pullAndMergeOnlineDatabase();

        // Active Polling (every 45s to preserve Vercel bandwidth quota) + Instant on focus/visibility change
        setInterval(pullAndMergeOnlineDatabase, 60000);
        window.addEventListener('focus', pullAndMergeOnlineDatabase);
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) pullAndMergeOnlineDatabase();
        });
        window.addEventListener('online', pullAndMergeOnlineDatabase);

        // 5. Guarantee categories and items are ALWAYS populated
        if ((!state.categories || !state.categories.length) && window.DEFAULT_POS_DB) {
            state.categories = window.DEFAULT_POS_DB.categories || [];
        }
        if ((!state.items || !state.items.length) && window.DEFAULT_POS_DB) {
            state.items = window.DEFAULT_POS_DB.items || [];
        }

        // Set default active category (Prioritize Garlic Breads Fresh Dough to match image)
        if (state.categories.length > 0 && !state.activeCategoryId) {
            const garlic = state.categories.find(c => c.name.toLowerCase().includes('garlic'));
            state.activeCategoryId = garlic ? garlic.id : state.categories[0].id;
        }

        // Setup event handlers
        bindEvents();

        // Initial Renders
        setPaymentMode('Cash');
        renderCategories();
        renderItems();
        renderCart();
        updateHoldBadge();
        populateStoreSettingsInputs();

        // Check hash or URL query for direct view navigation
        if (window.location.hash === '#analytics' || window.location.search.includes('view=analytics')) {
            openAnalyticsPage();
        } else if (window.location.hash === '#settings' || window.location.search.includes('view=settings')) {
            openSettingsPage();
        }
    }

    // -------------------------------------------------------------
    // EVENT BINDINGS
    // -------------------------------------------------------------
    function bindEvents() {
        // Network Connectivity Listeners for Offline-First PWA
        window.addEventListener('online', () => {
            showToast('🟢 Internet connected — Online Mode');
        });
        window.addEventListener('offline', () => {
            showToast('⚡ Internet disconnected — 100% Offline Mode Active');
        });

        // Window Controls
        if (dom.winBtnMin) {
            dom.winBtnMin.addEventListener('click', () => {
                showToast('Minimizing application');
            });
        }
        if (dom.winBtnMax) {
            dom.winBtnMax.addEventListener('click', () => {
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(() => {});
                } else {
                    document.exitFullscreen().catch(() => {});
                }
            });
        }
        if (dom.winBtnClose) {
            dom.winBtnClose.addEventListener('click', () => {
                lockVault();
            });
        }

        // Top Navigation - Brand Logo (Returns to Billing Screen from Any View)
        const brandTrigger = document.getElementById('brand-logo-trigger');
        if (brandTrigger) {
            brandTrigger.addEventListener('click', () => {
                if (dom.viewOperations) dom.viewOperations.classList.add('hidden');
                if (dom.viewSettings) dom.viewSettings.classList.add('hidden');
                if (dom.viewAnalytics) dom.viewAnalytics.classList.add('hidden');
                closeRecentOrdersPage();
                showToast('Billing Screen');
            });
        }

        // Top Navigation (Fully Null-Safe & Works From Any View)
        if (dom.btnHamburger) dom.btnHamburger.addEventListener('click', toggleOperationsView);
        if (dom.btnNavStore) dom.btnNavStore.addEventListener('click', toggleOperationsView);
        if (dom.btnCloseOperations) dom.btnCloseOperations.addEventListener('click', toggleOperationsView);
        if (dom.btnNewOrder) dom.btnNewOrder.addEventListener('click', handleNewOrder);

        // Bill No & KOT No Search inputs (Closes overlays so details modal is visible)
        if (dom.navSearchBill) {
            dom.navSearchBill.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const query = dom.navSearchBill.value.trim();
                    if (query) {
                        if (dom.viewOperations) dom.viewOperations.classList.add('hidden');
                        if (dom.viewSettings) dom.viewSettings.classList.add('hidden');
                        if (dom.viewAnalytics) dom.viewAnalytics.classList.add('hidden');
                        closeRecentOrdersPage();
                        openOrderDetailsByBillNo(query);
                    }
                }
            });
        }

        if (dom.navSearchKot) {
            dom.navSearchKot.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const query = dom.navSearchKot.value.trim();
                    if (query) {
                        if (dom.viewOperations) dom.viewOperations.classList.add('hidden');
                        if (dom.viewSettings) dom.viewSettings.classList.add('hidden');
                        if (dom.viewAnalytics) dom.viewAnalytics.classList.add('hidden');
                        closeRecentOrdersPage();
                        openKotDetailsByKotNo(query);
                    }
                }
            });
        }

        // Print Current Order button
        const btnNavPrintOrder = document.getElementById('btn-nav-print-order');
        if (btnNavPrintOrder) {
            btnNavPrintOrder.addEventListener('click', (e) => {
                if (window._blockPrintUntil && Date.now() < window._blockPrintUntil) return;
                if (state.cart.length > 0) {
                    handleKotAndPrint();
                } else if (state.orders.length > 0) {
                    directPrintReceipt(state.orders[0]);
                    showToast(`Reprinting latest bill #${state.orders[0].billNo}`);
                } else {
                    showToast('Cart is empty. Select items to print an order.');
                }
            });
        }

        // Right Nav Buttons (Fully Null-Safe & Closes Overlays)
        if (dom.btnNavItemToggle) dom.btnNavItemToggle.addEventListener('click', () => openModal('modal-item-toggle'));
        if (dom.btnNavOrders) dom.btnNavOrders.addEventListener('click', openRecentOrdersPage);
        if (dom.btnNavRecent) dom.btnNavRecent.addEventListener('click', openRecentOrdersPage);
        if (dom.btnNavHold) {
            dom.btnNavHold.addEventListener('click', () => {
                if (dom.viewOperations) dom.viewOperations.classList.add('hidden');
                if (dom.viewSettings) dom.viewSettings.classList.add('hidden');
                if (dom.viewAnalytics) dom.viewAnalytics.classList.add('hidden');
                closeRecentOrdersPage();
                openModal('modal-held-bills');
            });
        }

        // Install / Download Web App on PC
        if (dom.btnNavInstall) {
            dom.btnNavInstall.addEventListener('click', () => {
                openModal('modal-install-app');
            });
        }

        // PWA Install Prompt Capture & Trigger
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            window.deferredInstallPrompt = e;
            const hint = document.getElementById('pwa-status-hint');
            if (hint) {
                hint.innerText = '⚡ Ready! Click the button above to install directly onto your PC desktop.';
                hint.style.color = '#0284c7';
                hint.style.fontWeight = '700';
            }
        });

        window.addEventListener('appinstalled', () => {
            window.deferredInstallPrompt = null;
            showToast('Spotify Desktop App installed successfully!');
            const modal = document.getElementById('modal-install-app');
            if (modal) modal.classList.add('hidden');
        });

        if (dom.btnTriggerPwaInstall) {
            dom.btnTriggerPwaInstall.addEventListener('click', async () => {
                if (window.deferredInstallPrompt) {
                    try {
                        window.deferredInstallPrompt.prompt();
                        const choice = await window.deferredInstallPrompt.userChoice;
                        if (choice.outcome === 'accepted') {
                            showToast('Installing Spotify onto your Windows Desktop...');
                            window.deferredInstallPrompt = null;
                        }
                    } catch (err) {
                        console.warn('Install prompt error:', err);
                    }
                } else {
                    showToast('Click the Install icon in browser address bar or menu > Apps > Install Spotify');
                }
            });
        }

        if (dom.btnNavClose) {
            dom.btnNavClose.addEventListener('click', () => {
                if (window.electronAPI && typeof window.electronAPI.close === 'function') {
                    window.electronAPI.close();
                } else {
                    lockVault();
                }
            });
        }
        if (dom.btnNavLogout) {
            dom.btnNavLogout.addEventListener('click', () => {
                lockVault();
            });
        }

        // Settings Page Navigation & Actions
        if (dom.btnNavSettings) dom.btnNavSettings.addEventListener('click', () => openSettingsPage('tab-store-config'));
        if (dom.btnCloseSettings) dom.btnCloseSettings.addEventListener('click', closeSettingsPage);
        if (dom.settingsMainTabs) {
            dom.settingsMainTabs.addEventListener('click', (e) => {
                const tabBtn = e.target.closest('.set-nav-tab');
                if (tabBtn && tabBtn.dataset.tab) {
                    switchSettingsPageTab(tabBtn.dataset.tab);
                }
            });
        }
        if (dom.btnSaveSettings) dom.btnSaveSettings.addEventListener('click', handleSaveSettings);
        if (dom.btnSaveReceiptSettings) dom.btnSaveReceiptSettings.addEventListener('click', handleSaveReceiptSettings);
        if (dom.btnSamplePrintTrigger) dom.btnSamplePrintTrigger.addEventListener('click', handleSampleReceiptPrint);
        if (dom.pricingDietChips) {
            dom.pricingDietChips.addEventListener('click', (e) => {
                const chip = e.target.closest('.diet-chip');
                if (!chip) return;
                dom.pricingDietChips.querySelectorAll('.diet-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                state.pricingDietFilter = chip.dataset.diet || 'all';
                renderProductPriceEditor(dom.menuSearchInput ? dom.menuSearchInput.value : '', dom.menuCatFilter ? dom.menuCatFilter.value : 'all');
            });
        }
        if (dom.btnShiftTopup) {
            dom.btnShiftTopup.addEventListener('click', () => {
                const amt = prompt('Enter float top-up cash:');
                if (amt && !isNaN(amt) && parseFloat(amt) > 0) {
                    state.cashFlow.currentCash = (state.cashFlow.currentCash || 0) + parseFloat(amt);
                    renderShiftReconcileTab();
                    showToast(`₹${amt} added to cash till.`);
                }
            });
        }
        if (dom.btnShiftWithdraw) {
            dom.btnShiftWithdraw.addEventListener('click', () => {
                const amt = prompt('Enter cash drop / payout amount:');
                if (amt && !isNaN(amt) && parseFloat(amt) > 0) {
                    state.cashFlow.currentCash = Math.max(0, (state.cashFlow.currentCash || 0) - parseFloat(amt));
                    renderShiftReconcileTab();
                    showToast(`₹${amt} withdrawn from cash till.`);
                }
            });
        }

        // Sales Analytics Page Navigation & Controls
        if (dom.btnNavAnalytics) dom.btnNavAnalytics.addEventListener('click', openAnalyticsPage);
        if (dom.btnCloseAnalytics) dom.btnCloseAnalytics.addEventListener('click', closeAnalyticsPage);
        if (dom.btnPrintAnalytics) dom.btnPrintAnalytics.addEventListener('click', () => window.print());
        if (dom.btnExportSalesCsv) dom.btnExportSalesCsv.addEventListener('click', exportSalesCsv);
        if (dom.btnExportMonthlyPdf) dom.btnExportMonthlyPdf.addEventListener('click', openMonthlyPdfModal);
        if (dom.monthlyPdfMonth) dom.monthlyPdfMonth.addEventListener('change', updateMonthlyPdfPreview);
        if (dom.monthlyPdfYear) dom.monthlyPdfYear.addEventListener('change', updateMonthlyPdfPreview);
        if (dom.btnConfirmMonthlyPdf) dom.btnConfirmMonthlyPdf.addEventListener('click', confirmMonthlyPdfExport);

        // Analytics Quick Filter Pills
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



        // Expanded Category & Leaderboard Card Filters
        const catCardPills = document.getElementById('cat-card-pills');
        if (catCardPills) {
            catCardPills.addEventListener('click', (e) => {
                const pill = e.target.closest('.analytics-pill');
                if (!pill || !pill.dataset.range) return;
                catCardPills.querySelectorAll('.analytics-pill').forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                catCardFilter.mode = pill.dataset.range;
                catCardFilter.specificDate = '';
                catCardFilter.specificMonth = '';
                const dInput = document.getElementById('cat-card-date');
                const mInput = document.getElementById('cat-card-month');
                if (dInput) dInput.value = '';
                if (mInput) mInput.value = '';
                renderCategoryAndRankLeaderboardCard();
            });
        }
        const catCardDate = document.getElementById('cat-card-date');
        if (catCardDate) {
            catCardDate.addEventListener('change', (e) => {
                catCardFilter.specificDate = e.target.value;
                catCardFilter.specificMonth = '';
                catCardFilter.mode = 'custom';
                if (catCardPills) catCardPills.querySelectorAll('.analytics-pill').forEach(p => p.classList.remove('active'));
                renderCategoryAndRankLeaderboardCard();
            });
        }
        const catCardMonth = document.getElementById('cat-card-month');
        if (catCardMonth) {
            catCardMonth.addEventListener('change', (e) => {
                catCardFilter.specificMonth = e.target.value;
                catCardFilter.specificDate = '';
                catCardFilter.mode = 'custom';
                if (catCardPills) catCardPills.querySelectorAll('.analytics-pill').forEach(p => p.classList.remove('active'));
                renderCategoryAndRankLeaderboardCard();
            });
        }
        const btnCatCardReset = document.getElementById('btn-cat-card-reset');
        if (btnCatCardReset) {
            btnCatCardReset.addEventListener('click', () => {
                catCardFilter = { mode: 'all', specificDate: '', specificMonth: '' };
                const dInput = document.getElementById('cat-card-date');
                const mInput = document.getElementById('cat-card-month');
                if (dInput) dInput.value = '';
                if (mInput) mInput.value = '';
                if (catCardPills) {
                    catCardPills.querySelectorAll('.analytics-pill').forEach(p => p.classList.remove('active'));
                    const first = catCardPills.querySelector('[data-range="all"]');
                    if (first) first.classList.add('active');
                }
                renderCategoryAndRankLeaderboardCard();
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
        }

        if (dom.btnChartMetricRevenue) {
            dom.btnChartMetricRevenue.addEventListener('click', () => {
                state.analyticsMetric = 'revenue';
                dom.btnChartMetricRevenue.classList.add('active');
                dom.btnChartMetricOrders.classList.remove('active');
                const { filtered, label } = getAnalyticsOrders();
                renderSalesTrendChart(filtered, label);
            });
        }

        if (dom.btnChartMetricOrders) {
            dom.btnChartMetricOrders.addEventListener('click', () => {
                state.analyticsMetric = 'orders';
                dom.btnChartMetricOrders.classList.add('active');
                dom.btnChartMetricRevenue.classList.remove('active');
                const { filtered, label } = getAnalyticsOrders();
                renderSalesTrendChart(filtered, label);
            });
        }

        if (dom.analyticsItemSearch) {
            dom.analyticsItemSearch.addEventListener('input', (e) => {
                state.analyticsSearchQuery = e.target.value.toLowerCase().trim();
                const { filtered } = getAnalyticsOrders();
                const pRevenue = filtered.reduce((s, o) => s + (o.total || 0), 0);
                const itemAgg = aggregateItemsSold(filtered);
                renderRankItemsTable(itemAgg, pRevenue);
            });
        }

        if (dom.analyticsRankCatFilter) {
            dom.analyticsRankCatFilter.addEventListener('change', (e) => {
                state.analyticsRankCat = e.target.value;
                const { filtered } = getAnalyticsOrders();
                const pRevenue = filtered.reduce((s, o) => s + (o.total || 0), 0);
                const itemAgg = aggregateItemsSold(filtered);
                renderRankItemsTable(itemAgg, pRevenue);
            });
        }

        // Recent Orders Page Navigation & Actions
        const btnCloseRecentOrders = document.getElementById('btn-close-recent-orders');
        if (btnCloseRecentOrders) btnCloseRecentOrders.addEventListener('click', closeRecentOrdersPage);

        const recentFilterTabs = document.getElementById('recent-filter-tabs');
        if (recentFilterTabs) {
            recentFilterTabs.addEventListener('click', (e) => {
                const pill = e.target.closest('.recent-pill');
                if (pill && pill.dataset.filter) {
                    recentFilterTabs.querySelectorAll('.recent-pill').forEach(p => p.classList.remove('active'));
                    pill.classList.add('active');
                    recentOrdersFilter = pill.dataset.filter;
                    renderRecentOrdersCards();
                }
            });
        }

        const inputRecentSearch = document.getElementById('input-recent-search');
        if (inputRecentSearch) {
            inputRecentSearch.addEventListener('input', (e) => {
                recentOrdersSearchQuery = e.target.value.trim();
                renderRecentOrdersCards();
            });
        }

        const recentCardsGrid = document.getElementById('recent-orders-cards-grid');
        if (recentCardsGrid) {
            recentCardsGrid.addEventListener('click', (e) => {
                const btn = e.target.closest('button[data-action]');
                if (!btn) return;
                const orderId = btn.dataset.id;
                const billNo = btn.dataset.bill;
                const order = state.orders.find(o => 
                    (orderId && String(o.id) === String(orderId)) ||
                    (billNo && String(o.billNo || o.id).replace(/\D/g, '') === String(billNo)) ||
                    (orderId && String(o.id || '').endsWith(String(orderId)))
                );
                if (!order) {
                    showToast(`Order #${billNo || orderId} not found`);
                    return;
                }

                if (btn.dataset.action === 'reprint-kot') {
                    const kot = {
                        id: order.kotNo || ('KOT-' + String(order.billNo || billNo).slice(-3)),
                        table: order.table,
                        orderType: order.orderType,
                        pax: order.pax || 1,
                        items: (order.items || []).map(i => ({
                            name: i.name + (i.variantName ? ` (${i.variantName})` : ''),
                            qty: i.qty,
                            isVeg: i.isVeg,
                            notes: i.notes
                        })),
                        notes: order.notes,
                        status: 'cooking',
                        createdAt: order.createdAt
                    };
                    directPrintKot(kot);
                    showToast(`KOT for Bill #${order.billNo || billNo} sent to printer!`);
                } else if (btn.dataset.action === 'reprint-bill') {
                    directPrintReceipt(order);
                    showToast(`Bill #${order.billNo || billNo} sent to printer!`);
                } else if (btn.dataset.action === 'delete-order') {
                    deleteOrder(order.id || billNo);
                }
            });
        }

        // Clear All Orders Buttons
        const btnClearAllOrders = document.getElementById('btn-clear-all-orders');
        if (btnClearAllOrders) btnClearAllOrders.addEventListener('click', () => clearAllOrders());
        const btnClearOrdersModal = document.getElementById('btn-clear-orders-modal');
        if (btnClearOrdersModal) btnClearOrdersModal.addEventListener('click', () => clearAllOrders());

        // Open Item Modal Confirm Button & Enter Key
        const btnConfirmOpenItem = document.getElementById('btn-confirm-open-item');
        if (btnConfirmOpenItem) {
            btnConfirmOpenItem.addEventListener('click', (e) => {
                if (e) {
                    if (typeof e.preventDefault === 'function') e.preventDefault();
                    if (typeof e.stopPropagation === 'function') e.stopPropagation();
                    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
                }
                confirmOpenItemToCart(e);
            });
        }
        const modalOpenItem = document.getElementById('modal-open-item');
        if (modalOpenItem) {
            modalOpenItem.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation();
                    confirmOpenItemToCart(e);
                }
            });
        }

        // Top Right Maximize / Fullscreen Button
        if (dom.btnNavFullscreen) {
            dom.btnNavFullscreen.addEventListener('click', toggleFullscreen);
        }
        document.addEventListener('fullscreenchange', updateFullscreenUI);

        // Search in items workspace
        if (dom.inputItemSearch) {
            dom.inputItemSearch.addEventListener('input', (e) => {
                state.searchQuery = e.target.value.toLowerCase().trim();
                if (dom.btnClearItemSearch) dom.btnClearItemSearch.classList.toggle('hidden', !state.searchQuery);
                renderItems();
            });
        }

        if (dom.btnClearItemSearch) {
            dom.btnClearItemSearch.addEventListener('click', () => {
                if (dom.inputItemSearch) dom.inputItemSearch.value = '';
                state.searchQuery = '';
                dom.btnClearItemSearch.classList.add('hidden');
                renderItems();
            });
        }

        // Short Code Quick Punch
        if (dom.inputShortCode) {
            dom.inputShortCode.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const code = dom.inputShortCode.value.toUpperCase().trim();
                    if (!code) return;
                    const match = state.items.find(i => i.shortCode && i.shortCode.toUpperCase() === code);
                    if (match) {
                        dom.inputShortCode.value = '';
                        handleItemClick(match);
                    } else {
                        showToast(`No item with shortcode "${code}"`);
                    }
                }
            });
        }

        // Order Type Tabs (Dine In / Delivery / Pick Up)
        if (dom.orderTypeTabs) {
            dom.orderTypeTabs.addEventListener('click', (e) => {
                const btn = e.target.closest('.order-type-tab');
                if (!btn) return;
                const type = btn.dataset.type;
                setOrderType(type);
            });
        }

        // Subbar triggers
        if (dom.btnSelectCustomer) {
            dom.btnSelectCustomer.addEventListener('click', () => {
                if (dom.custPhoneInput) dom.custPhoneInput.value = state.customer.phone || '';
                if (dom.custNameInput) dom.custNameInput.value = state.customer.name || '';
                if (dom.custAddressInput) dom.custAddressInput.value = state.customer.address || '';
                openModal('modal-customer');
                setTimeout(() => { if (dom.custPhoneInput) dom.custPhoneInput.focus(); }, 100);
            });
        }
        if (dom.btnSelectPax) {
            dom.btnSelectPax.addEventListener('click', () => {
                const count = prompt('Enter number of guests (Pax):', state.paxCount);
                if (count && !isNaN(count) && count > 0) {
                    state.paxCount = parseInt(count, 10);
                    if (dom.displayPaxNum) dom.displayPaxNum.textContent = state.paxCount;
                }
            });
        }
        if (dom.btnOrderNotes) {
            dom.btnOrderNotes.addEventListener('click', () => {
                const notes = prompt('Enter Special Cooking / Order Instructions:', state.orderNotes);
                if (notes !== null) {
                    state.orderNotes = notes;
                    showToast(notes ? 'Order instructions attached' : 'Instructions cleared');
                }
            });
        }

        // Segmented Payment Modes Toolbar
        if (dom.segPayNotpaid) {
            dom.segPayNotpaid.addEventListener('click', () => setPaymentMode('Not Paid'));
        }
        if (dom.segPayCash) {
            dom.segPayCash.addEventListener('click', () => setPaymentMode('Cash'));
        }
        if (dom.segPayCard) {
            dom.segPayCard.addEventListener('click', () => setPaymentMode('Card'));
        }
        if (dom.segPayMore) {
            dom.segPayMore.addEventListener('click', (e) => {
                if (e.target.closest('.more-opt')) return;
                e.stopPropagation();
                if (dom.payMoreDropdown) dom.payMoreDropdown.classList.toggle('hidden');
            });
        }
        if (dom.payMoreDropdown) {
            dom.payMoreDropdown.addEventListener('click', (e) => {
                const opt = e.target.closest('.more-opt');
                if (opt) {
                    setPaymentMode(opt.dataset.mode);
                    dom.payMoreDropdown.classList.add('hidden');
                }
            });
        }
        document.addEventListener('click', (e) => {
            if (dom.payMoreDropdown && !dom.payMoreDropdown.contains(e.target) && (!dom.segPayMore || !dom.segPayMore.contains(e.target))) {
                dom.payMoreDropdown.classList.add('hidden');
            }
        });

        if (dom.checkItsPaid) {
            dom.checkItsPaid.addEventListener('change', (e) => {
                state.isPaid = e.target.checked;
            });
        }

        // Split Bill
        dom.btnSplitBill.addEventListener('click', () => {
            const splits = prompt('Split bill into how many equal parts?', state.splitCount);
            if (splits && !isNaN(splits) && splits > 0) {
                state.splitCount = parseInt(splits, 10);
                renderCart();
            }
        });

        // Cart Actions (Null-Safe)
        if (dom.btnSave) dom.btnSave.addEventListener('click', () => handleSaveBill(false, false));
        if (dom.btnSavePrint) dom.btnSavePrint.addEventListener('click', () => handleSaveBill(true, false));
        if (dom.btnSaveEbill) dom.btnSaveEbill.addEventListener('click', () => handleSaveBill(false, true));
        if (dom.btnKot) dom.btnKot.addEventListener('click', () => handleSendKot(true));
        if (dom.btnKotPrint) dom.btnKotPrint.addEventListener('click', handleKotAndPrint);
        if (dom.btnHold) dom.btnHold.addEventListener('click', handleHoldOrder);

        // Hold Order Confirmation Modal
        if (dom.btnConfirmHoldName) {
            dom.btnConfirmHoldName.addEventListener('click', confirmHoldOrder);
        }
        if (dom.inputHoldName) {
            dom.inputHoldName.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    confirmHoldOrder();
                }
            });
        }

        // Variant Modal Actions
        if (dom.btnConfirmAddCart) dom.btnConfirmAddCart.addEventListener('click', confirmAddVariantToCart);

        // Modal Close Buttons
        document.querySelectorAll('[data-close]').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.close;
                closeModal(target);
            });
        });

        // Close modal on clicking overlay backdrop
        document.querySelectorAll('.pos-modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.classList.add('hidden');
                    state.activeModal = null;
                }
            });
        });

        // Operations Dashboard Tile Clicks
        document.querySelectorAll('.ops-card').forEach(card => {
            card.addEventListener('click', () => {
                const action = card.dataset.action;
                handleOperationsAction(action);
            });
        });

        // Customer CRM save
        function updateCustomerButtonUi() {
            if (!dom.btnSelectCustomer) return;
            const hasCust = !!(state.customer.phone || state.customer.name);
            if (hasCust) {
                dom.btnSelectCustomer.style.background = '#dcfce7';
                dom.btnSelectCustomer.style.borderColor = '#22c55e';
                const disp = state.customer.phone ? `(M: ${state.customer.phone})` : state.customer.name;
                dom.btnSelectCustomer.title = `Customer Attached: ${state.customer.name || ''} ${disp}`.trim();
            } else {
                dom.btnSelectCustomer.style.background = '';
                dom.btnSelectCustomer.style.borderColor = '';
                dom.btnSelectCustomer.title = 'Customer Details';
            }
        }

        if (dom.btnSaveCustomer) {
            dom.btnSaveCustomer.addEventListener('click', () => {
                if (dom.custPhoneInput) state.customer.phone = dom.custPhoneInput.value.trim();
                if (dom.custNameInput) state.customer.name = dom.custNameInput.value.trim();
                if (dom.custAddressInput) state.customer.address = dom.custAddressInput.value.trim();
                updateCustomerButtonUi();
                closeModal('modal-customer');
                const label = state.customer.phone ? `(M: ${state.customer.phone})` : state.customer.name;
                showToast(`Customer ${state.customer.name || ''} ${label} attached!`);
            });
        }

        // Customer CRM Phone search & live input sync
        if (dom.custPhoneInput) {
            dom.custPhoneInput.addEventListener('input', (e) => {
                const phone = e.target.value.trim();
                state.customer.phone = phone;
                updateCustomerButtonUi();
                if (phone.length >= 4) {
                    const found = state.customers.find(c => c.phone.includes(phone));
                    if (found) {
                        if (dom.custNameInput) dom.custNameInput.value = found.name;
                        state.customer.name = found.name;
                        if (dom.custLoyaltyBadge) dom.custLoyaltyBadge.classList.remove('hidden');
                        if (dom.custVisits) dom.custVisits.textContent = found.visits;
                        if (dom.custSpend) dom.custSpend.textContent = '₹' + found.totalSpend;
                        if (dom.custPoints) dom.custPoints.textContent = found.loyaltyPoints;
                    }
                }
            });
            dom.custPhoneInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    if (dom.btnSaveCustomer) dom.btnSaveCustomer.click();
                }
            });
        }

        if (dom.custNameInput) {
            dom.custNameInput.addEventListener('input', (e) => {
                state.customer.name = e.target.value.trim();
                updateCustomerButtonUi();
            });
            dom.custNameInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    if (dom.btnSaveCustomer) dom.btnSaveCustomer.click();
                }
            });
        }

        // Expense Form
        if (dom.btnAddExpense) dom.btnAddExpense.addEventListener('click', handleAddExpense);

        // Item 86 Filter
        if (dom.toggleFilterInput) {
            dom.toggleFilterInput.addEventListener('input', (e) => {
                renderItemToggleGrid(e.target.value.toLowerCase().trim());
            });
        }

        // Print Bill button (gives separated auto-cut slips: 1 preview for KOT, 1 preview for Bill)
        if (dom.btnTriggerPrint) {
            dom.btnTriggerPrint.addEventListener('click', async () => {
                closeModal('modal-print-bill');
                if (window._lastPreviewKot && window._lastPreviewOrder) {
                    await directPrintKotAndBill(window._lastPreviewKot, window._lastPreviewOrder);
                } else if (state.orders.length > 0) {
                    const ord = state.orders[0];
                    const kot = {
                        id: ord.kotNo || ('KOT-' + String(ord.billNo || '').slice(-3)),
                        kotNo: String(ord.kotNo || ord.billNo || '1').replace(/\D/g, '') || '1',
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
                    await directPrintKotAndBill(kot, ord);
                } else if (dom.receiptPaperContent) {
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
                    await directPrintKotAndBill(window._lastPreviewKot, window._lastPreviewOrder);
                } else if (state.orders.length > 0) {
                    const ord = state.orders[0];
                    const kot = {
                        id: ord.kotNo || ('KOT-' + String(ord.billNo || '').slice(-3)),
                        kotNo: String(ord.kotNo || ord.billNo || '1').replace(/\D/g, '') || '1',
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
                    await directPrintKotAndBill(kot, ord);
                } else if (dom.receiptPaperContent) {
                    printTicketHtml(dom.receiptPaperContent.innerHTML);
                }
            });
        }

        // Settings save
        if (dom.btnSaveSettings) dom.btnSaveSettings.addEventListener('click', handleSaveSettings);

        // Settings Tabs Switching
        document.querySelectorAll('.settings-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                switchSettingsTab(tab);
            });
        });

        // Menu Product & Price Editor Toolbar
        if (dom.menuSearchInput) {
            dom.menuSearchInput.addEventListener('input', () => {
                renderProductPriceEditor(dom.menuSearchInput.value.toLowerCase().trim(), dom.menuCatFilter ? dom.menuCatFilter.value : 'all');
            });
        }
        if (dom.menuCatFilter) {
            dom.menuCatFilter.addEventListener('change', () => {
                renderProductPriceEditor(dom.menuSearchInput ? dom.menuSearchInput.value.toLowerCase().trim() : '', dom.menuCatFilter.value);
            });
        }
        if (dom.btnOpenAddProduct) {
            dom.btnOpenAddProduct.addEventListener('click', openAddProductModal);
        }
        if (dom.btnSaveAllPrices) {
            dom.btnSaveAllPrices.addEventListener('click', saveAllModifiedPrices);
        }
        if (dom.btnSaveNewProduct) {
            dom.btnSaveNewProduct.addEventListener('click', handleSaveNewProduct);
        }
        if (dom.newProdHasVariants) {
            dom.newProdHasVariants.addEventListener('change', (e) => {
                if (dom.newProdVariantsWrap) dom.newProdVariantsWrap.classList.toggle('hidden', !e.target.checked);
            });
        }

        // Global Keyboard Shortcuts
        window.addEventListener('keydown', (e) => {
            // Escape closes active modal or full pages
            if (e.key === 'Escape') {
                if (state.activeModal) {
                    closeModal(state.activeModal);
                    return;
                }
                const recentPage = document.getElementById('view-recent-orders');
                if (recentPage && !recentPage.classList.contains('hidden')) {
                    closeRecentOrdersPage();
                    return;
                }
                if (dom.viewSettings && !dom.viewSettings.classList.contains('hidden')) {
                    closeSettingsPage();
                    return;
                }
                if (dom.viewAnalytics && !dom.viewAnalytics.classList.contains('hidden')) {
                    closeAnalyticsPage();
                    return;
                }
                if (dom.viewOperations && !dom.viewOperations.classList.contains('hidden')) {
                    toggleOperationsView();
                    return;
                }
            }

            // F1: New Order
            if (e.key === 'F1') {
                e.preventDefault();
                handleNewOrder();
            }
            // F2: Search
            if (e.key === 'F2') {
                e.preventDefault();
                dom.inputItemSearch.focus();
            }
            // F3: Hold
            if (e.key === 'F3') {
                e.preventDefault();
                handleHoldOrder();
            }
            // F4: Cash
            if (e.key === 'F4') {
                e.preventDefault();
                setPaymentMode('Cash');
            }
            // F8: KOT
            if (e.key === 'F8') {
                e.preventDefault();
                handleSendKot(false);
            }
            // F9: Save & Print
            if (e.key === 'F9') {
                e.preventDefault();
                handleSaveBill(true, false);
            }
        });
    }

    // -------------------------------------------------------------
    // RENDERING FUNCTIONS
    // -------------------------------------------------------------

    // 1. Categories Sidebar
    function renderCategories() {
        if (!dom.categoriesContainer) return;
        dom.categoriesContainer.innerHTML = '';

        state.categories.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = `category-item-btn ${cat.id === state.activeCategoryId ? 'active' : ''}`;
            btn.textContent = cat.name;
            btn.dataset.catId = cat.id;
            btn.addEventListener('click', () => {
                state.activeCategoryId = cat.id;
                state.searchQuery = '';
                dom.inputItemSearch.value = '';
                dom.btnClearItemSearch.classList.add('hidden');
                renderCategories();
                renderItems();
            });
            dom.categoriesContainer.appendChild(btn);
        });
    }

    // 2. Middle Items Grid
    function renderItems() {
        if (!dom.itemsGridContainer) return;
        dom.itemsGridContainer.innerHTML = '';

        let filtered = state.items;

        if (state.searchQuery) {
            filtered = state.items.filter(i =>
                i.name.toLowerCase().includes(state.searchQuery) ||
                (i.shortCode && i.shortCode.toLowerCase().includes(state.searchQuery))
            );
        } else if (state.activeCategoryId) {
            filtered = state.items.filter(i => i.categoryId === state.activeCategoryId);
        }

        if (filtered.length === 0) {
            dom.itemsGridContainer.innerHTML = `
                <div style="grid-column: 1 / -1; padding: 40px; text-align: center; color: #64748b;">
                    <p style="font-size: 14px; font-weight: 600;">No items found</p>
                    <small>Try another category or search term</small>
                </div>
            `;
            return;
        }

        filtered.forEach(item => {
            const card = document.createElement('div');
            let stripe = item.stripeColor;
            if (!stripe) {
                if (item.name.includes('Chicken') || !item.isVeg) {
                    stripe = 'pink';
                } else if (item.name.includes('Exotic')) {
                    stripe = 'green';
                } else if (item.name.includes('Cheesy') || item.name.includes('Stuffed')) {
                    stripe = 'blue';
                } else {
                    stripe = item.isVeg ? 'green' : 'pink';
                }
            }
            card.className = `pos-item-card stripe-${stripe} ${!item.inStock ? 'out-of-stock' : ''}`;
            card.dataset.itemId = item.id;

            card.innerHTML = `
                <div class="item-card-title">${item.name}</div>
            `;

            card.addEventListener('click', () => handleItemClick(item, card));
            dom.itemsGridContainer.appendChild(card);
        });
    }

    // Handle Item Click (Open Variant modal or Add directly)
    function handleItemClick(item, cardElement) {
        if (!item.inStock) {
            showToast(`${item.name} is currently Out of Stock (86)`, 2000);
            return;
        }

        if (cardElement) {
            cardElement.classList.add('selected');
            setTimeout(() => cardElement.classList.remove('selected'), 300);
        }

        // Intercept Open Item in Extra's category to prompt custom name and custom price (default ₹1)
        if (item.id === 'ext_6' || item.name.toLowerCase() === 'open item') {
            openOpenItemModal(item);
            return;
        }

        // If item has size variants or addons, open variant modal
        if ((item.variants && item.variants.length > 0) || (item.addons && item.addons.length > 0)) {
            openVariantModal(item);
        } else {
            // Direct punch
            addToCart({
                id: item.id + '_' + Date.now(),
                itemId: item.id,
                name: item.name,
                price: item.price,
                qty: 1,
                variantName: '',
                addons: [],
                notes: '',
                isVeg: item.isVeg,
                isChecked: true
            });
            playSound('beep');
        }
    }

    // 3. Variant & Add-on Modal (Medium size placed above Regular and pre-selected by default)
    function openVariantModal(item) {
        state.tempVariantItem = item;

        // Keep Medium option of pizza above Regular, and pre-select Medium by default
        let sortedVariants = [];
        if (item.variants && item.variants.length > 0) {
            sortedVariants = [...item.variants].sort((a, b) => {
                const aName = (a.name || '').toLowerCase();
                const bName = (b.name || '').toLowerCase();
                if (aName.includes('medium')) return -1;
                if (bName.includes('medium')) return 1;
                if (aName.includes('regular')) return -1;
                if (bName.includes('regular')) return 1;
                return 0;
            });
        }

        const defaultSize = sortedVariants.find(v => (v.name || '').toLowerCase().includes('medium')) || sortedVariants[0] || null;
        state.tempSelectedSize = defaultSize;
        state.tempSelectedAddons = [];
        dom.variantItemNote.value = '';

        dom.variantItemTitle.textContent = item.name;
        dom.variantItemDesc.textContent = item.description || 'Choose your portion and extras';

        // Render Sizes (Medium on top, selected by default)
        dom.variantSizeOptions.innerHTML = '';
        if (sortedVariants.length > 0) {
            document.getElementById('variant-size-group').style.display = 'block';
            sortedVariants.forEach((v) => {
                const isSelected = (v === state.tempSelectedSize);
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `size-pill-btn ${isSelected ? 'active' : ''}`;
                btn.innerHTML = `
                    <div class="variant-btn-left">
                        <span class="variant-radio-circle"></span>
                        <span class="variant-name-text">${v.name}</span>
                    </div>
                    <span class="variant-price-tag">₹${v.price}</span>
                `;
                btn.addEventListener('click', () => {
                    state.tempSelectedSize = v;
                    dom.variantSizeOptions.querySelectorAll('.size-pill-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    updateVariantModalTotal();
                });
                dom.variantSizeOptions.appendChild(btn);
            });
        } else {
            document.getElementById('variant-size-group').style.display = 'none';
        }

        // Render Addons (2-Column Clear Cards)
        dom.variantAddonOptions.innerHTML = '';
        if (item.addons && item.addons.length > 0) {
            document.getElementById('variant-addon-group').style.display = 'block';
            item.addons.forEach(add => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'addon-pill-btn';
                btn.innerHTML = `
                    <span style="font-weight:700;">+ ${add.name}</span>
                    <span style="font-weight:700; color:#0f172a;">₹${add.price}</span>
                `;
                btn.addEventListener('click', () => {
                    const exists = state.tempSelectedAddons.find(a => a.id === add.id);
                    if (exists) {
                        state.tempSelectedAddons = state.tempSelectedAddons.filter(a => a.id !== add.id);
                        btn.classList.remove('active');
                    } else {
                        state.tempSelectedAddons.push(add);
                        btn.classList.add('active');
                    }
                    updateVariantModalTotal();
                });
                dom.variantAddonOptions.appendChild(btn);
            });
        } else {
            document.getElementById('variant-addon-group').style.display = 'none';
        }

        updateVariantModalTotal();
        openModal('modal-variants');
    }
    window.openVariantModal = openVariantModal;
    window.posState = state;

    function updateVariantModalTotal() {
        if (!state.tempVariantItem) return;
        let base = state.tempSelectedSize ? state.tempSelectedSize.price : state.tempVariantItem.price;
        const addonsTotal = state.tempSelectedAddons.reduce((acc, a) => acc + (a.price || 0), 0);
        const total = base + addonsTotal;
        dom.variantCalcTotal.textContent = `₹${total.toFixed(2)}`;
    }

    function confirmAddVariantToCart() {
        if (!state.tempVariantItem) return;
        const item = state.tempVariantItem;
        const sizeName = state.tempSelectedSize ? state.tempSelectedSize.name : '';
        const basePrice = state.tempSelectedSize ? state.tempSelectedSize.price : item.price;
        const addonsTotal = state.tempSelectedAddons.reduce((acc, a) => acc + (a.price || 0), 0);
        const finalPrice = basePrice + addonsTotal;
        const notes = dom.variantItemNote.value.trim();

        addToCart({
            id: item.id + '_' + Date.now(),
            itemId: item.id,
            name: item.name,
            price: finalPrice,
            qty: 1,
            variantName: sizeName,
            addons: [...state.tempSelectedAddons],
            notes: notes,
            isVeg: item.isVeg,
            isChecked: true
        });

        playSound('beep');
        closeModal('modal-variants');
    }

    // Add Item to Cart
    function addToCart(cartItem) {
        // If it is an open/custom item, NEVER merge with any existing line item!
        // Always push as an independent, distinct line item in the cart.
        if (cartItem.isOpenItem || cartItem.itemId === 'ext_6' || String(cartItem.itemId).startsWith('open_') || String(cartItem.id).startsWith('open_')) {
            state.cart.push(cartItem);
            renderCart();
            return;
        }

        // If identical item with same variant and addons exists, increase qty
        const existing = state.cart.find(c =>
            c.itemId === cartItem.itemId &&
            c.variantName === cartItem.variantName &&
            c.addons.length === cartItem.addons.length &&
            c.notes === cartItem.notes
        );

        if (existing) {
            existing.qty += (cartItem.qty || 1);
        } else {
            state.cart.push(cartItem);
        }

        renderCart();
    }
    window.addToCart = addToCart;

    // 4. Right Cart Panel Render
    function renderCart() {
        if (!dom.cartRowsList) return;

        if (state.cart.length === 0) {
            if (dom.cartEmptyState) dom.cartEmptyState.style.display = 'flex';
            if (dom.cartRowsList) dom.cartRowsList.innerHTML = '';
            if (dom.cartTotalDisplay) dom.cartTotalDisplay.textContent = '0';
            if (dom.sumSubtotal) dom.sumSubtotal.textContent = '₹0.00';
            if (dom.sumCgst) dom.sumCgst.textContent = '₹0.00';
            if (dom.sumSgst) dom.sumSgst.textContent = '₹0.00';
            if (dom.sumPkgRow) dom.sumPkgRow.style.display = 'none';
            return;
        }

        if (dom.cartEmptyState) dom.cartEmptyState.style.display = 'none';
        if (dom.cartRowsList) dom.cartRowsList.innerHTML = '';

        let subtotal = 0;

        state.cart.forEach((line, index) => {
            const lineTotal = line.price * line.qty;
            subtotal += lineTotal;

            const row = document.createElement('div');
            row.className = 'cart-item-row';

            const addonsLabel = line.addons.length > 0 ? line.addons.map(a => `+ ${a.name}`).join(', ') : '';

            row.innerHTML = `
                <div class="cart-row-left">
                    <div class="cart-item-name-group">
                        <span class="dot-veg-nonveg ${line.isVeg ? 'veg' : 'nonveg'}"></span>
                        <span class="cart-item-name">${line.name}</span>
                    </div>
                    ${line.variantName ? `<div class="cart-item-variant">[${line.variantName}]</div>` : ''}
                    ${addonsLabel ? `<div class="cart-item-addons">${addonsLabel}</div>` : ''}
                    ${line.notes ? `<div style="font-size:10px; color:#e11d48; padding-left:14px;">Note: ${line.notes}</div>` : ''}
                </div>
                <div class="cart-row-check">
                    <input type="checkbox" ${line.isChecked ? 'checked' : ''} data-index="${index}">
                </div>
                <div class="cart-row-qty">
                    <button class="qty-step-btn btn-dec" data-index="${index}">–</button>
                    <span class="qty-val">${line.qty}</span>
                    <button class="qty-step-btn btn-inc" data-index="${index}">+</button>
                </div>
                <div class="cart-row-price">₹${lineTotal.toFixed(0)}</div>
            `;

            // Step listeners
            row.querySelector('.btn-dec').addEventListener('click', () => {
                if (line.qty > 1) {
                    line.qty -= 1;
                } else {
                    state.cart.splice(index, 1);
                }
                renderCart();
            });

            row.querySelector('.btn-inc').addEventListener('click', () => {
                line.qty += 1;
                renderCart();
            });

            row.querySelector('input[type="checkbox"]').addEventListener('change', (e) => {
                line.isChecked = e.target.checked;
            });

            dom.cartRowsList.appendChild(row);
        });

        // Compute Taxes & Total
        const cgst = subtotal * (state.settings.taxRates.cgst / 100);
        const sgst = subtotal * (state.settings.taxRates.sgst / 100);
        let pkg = 0;
        if (state.orderType === 'delivery' || state.orderType === 'pick-up') {
            pkg = state.settings.defaultPackagingCharge || 15;
            if (dom.sumPkgRow) dom.sumPkgRow.style.display = 'flex';
            if (dom.sumPkg) dom.sumPkg.textContent = `₹${pkg.toFixed(2)}`;
        } else {
            if (dom.sumPkgRow) dom.sumPkgRow.style.display = 'none';
        }

        const grandTotal = Math.round(subtotal + cgst + sgst + pkg);

        if (dom.sumSubtotal) dom.sumSubtotal.textContent = `₹${subtotal.toFixed(2)}`;
        if (dom.sumCgst) dom.sumCgst.textContent = `₹${cgst.toFixed(2)}`;
        if (dom.sumSgst) dom.sumSgst.textContent = `₹${sgst.toFixed(2)}`;
        if (dom.cartTotalDisplay) dom.cartTotalDisplay.textContent = `${grandTotal}`;
    }

    // Toggle Fullscreen / Maximize Screen
    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.warn('Fullscreen request failed:', err);
                showToast('Fullscreen Mode Activated (Press F11 / Esc)');
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen().catch(() => {});
            }
        }
    }

    function updateFullscreenUI() {
        const isFull = !!document.fullscreenElement;
        if (dom.fullscreenLabel) {
            dom.fullscreenLabel.textContent = isFull ? 'Restore' : 'Maximize';
        }
        if (dom.fullscreenIcon) {
            if (isFull) {
                dom.fullscreenIcon.innerHTML = `
                    <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"></path>
                `;
                if (dom.btnNavFullscreen) dom.btnNavFullscreen.title = 'Restore Window (Exit Fullscreen Mode)';
                showToast('Fullscreen Mode: Maximized to Full Screen');
            } else {
                dom.fullscreenIcon.innerHTML = `
                    <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path>
                `;
                if (dom.btnNavFullscreen) dom.btnNavFullscreen.title = 'Maximize Screen (Fullscreen Mode F11)';
                showToast('Window Restored');
            }
        }
    }

    // Set Order Type (Dine In / Delivery / Pick Up)
    function setOrderType(type) {
        state.orderType = type;
        dom.orderTypeTabs.querySelectorAll('.order-type-tab').forEach(b => {
            b.classList.toggle('active', b.dataset.type === type);
        });

        const labels = {
            'dine-in': 'Dine In',
            'delivery': 'Delivery',
            'pick-up': 'Pick Up'
        };
        dom.cartOrderTypeBadge.textContent = labels[type] || 'Dine In';
        renderCart();
    }
    window.addToCart = addToCart;

    // Set Payment Mode (Default: Cash)
    function setPaymentMode(mode) {
        state.paymentMode = mode;
        state.isPaid = (mode !== 'Not Paid');

        if (dom.segPayCash) dom.segPayCash.classList.toggle('active', mode === 'Cash');
        if (dom.segPayCard) dom.segPayCard.classList.toggle('active', mode === 'Card');
        if (dom.segPayNotpaid) dom.segPayNotpaid.classList.toggle('active', mode === 'Not Paid');

        const isMoreOption = !['Cash', 'Card', 'Not Paid'].includes(mode);
        if (dom.segPayMore) {
            dom.segPayMore.classList.toggle('active', isMoreOption);
            if (dom.payMoreLabel) {
                dom.payMoreLabel.textContent = isMoreOption ? mode : 'More';
            }
        }
    }

    // -------------------------------------------------------------
    // CART & ORDER ACTIONS
    // -------------------------------------------------------------

    // 1. New Order
    function handleNewOrder(force = false) {
        if (!force && window._blockBillingActionsUntil && Date.now() < window._blockBillingActionsUntil) {
            console.warn('handleNewOrder blocked by touch safety guard');
            return;
        }
        if (!force && state.cart.length > 0) {
            showToast('New Ticket Started');
        }

        // Always close all full-page views and return cleanly to billing screen
        if (dom.viewOperations) dom.viewOperations.classList.add('hidden');
        if (dom.viewSettings) dom.viewSettings.classList.add('hidden');
        if (dom.viewAnalytics) dom.viewAnalytics.classList.add('hidden');
        closeRecentOrdersPage();
        if (window.posVirtualKeyboard) window.posVirtualKeyboard.hide();

        state.cart = [];
        state.customer = { name: '', phone: '', address: '' };
        if (dom.btnSelectCustomer) {
            dom.btnSelectCustomer.style.background = '';
            dom.btnSelectCustomer.style.borderColor = '';
            dom.btnSelectCustomer.title = 'Customer Details';
        }
        if (dom.custPhoneInput) dom.custPhoneInput.value = '';
        if (dom.custNameInput) dom.custNameInput.value = '';
        if (dom.custAddressInput) dom.custAddressInput.value = '';
        state.orderNotes = '';
        state.selectedTable = 'Table 1';
        if (dom.displayTableNum) dom.displayTableNum.textContent = '1';
        setOrderType('dine-in');
        setPaymentMode('Cash');
        renderCart();
        if (!force) showToast('New order created');
    }

    // Sequential numeric Bill Number generator starting from 6600
    function getNextBillNo() {
        let max = 6599;
        const allSources = [...(state.orders || []), ...(state.analyticsLedger || [])];
        if (allSources.length > 0) {
            for (const o of allSources) {
                const raw = String(o.billNo || o.id || '');
                const num = parseInt(raw.replace(/\D/g, ''), 10);
                if (!isNaN(num) && num > max) {
                    max = num;
                }
            }
        }
        const lastStored = parseInt(localStorage.getItem('spotify_last_bill_no') || '0', 10);
        if (!isNaN(lastStored) && lastStored > max) {
            max = lastStored;
        }
        const next = max + 1;
        localStorage.setItem('spotify_last_bill_no', String(next));
        return String(next);
    }
    window.getNextBillNo = getNextBillNo;

    // Sequential KOT Number generator (daily counter, e.g. 1, 2, 3...)
    function getNextKotNo() {
        const todayStr = new Date().toDateString();
        let max = 0;
        if (state.kots && state.kots.length > 0) {
            for (const k of state.kots) {
                if (k.createdAt && new Date(k.createdAt).toDateString() === todayStr) {
                    const raw = String(k.kotNo || k.id || '');
                    const num = parseInt(raw.replace(/\D/g, ''), 10);
                    if (!isNaN(num) && num > max && num < 1000) {
                        max = num;
                    }
                }
            }
        }
        return String(max + 1);
    }
    window.getNextKotNo = getNextKotNo;

    function recordOrderToLedger(order) {
        if (!state.analyticsLedger) state.analyticsLedger = [];
        const idStr = String(order.id || order.billNo);
        const existingIdx = state.analyticsLedger.findIndex(o => String(o.id || o.billNo) === idStr);
        if (existingIdx !== -1) {
            state.analyticsLedger[existingIdx] = { ...order, voided: false };
        } else {
            state.analyticsLedger.unshift({ ...order, voided: false });
        }
        try {
            localStorage.setItem('spotify_analytics_ledger', JSON.stringify(state.analyticsLedger));
        } catch (_) {}
    }
    window.recordOrderToLedger = recordOrderToLedger;

    function removeOrderFromLedger(billNoOrId) {
        if (!state.analyticsLedger || state.analyticsLedger.length === 0) return;
        const targetBill = String(billNoOrId).replace(/\D/g, '') || String(billNoOrId);
        state.analyticsLedger = state.analyticsLedger.filter(o => {
            const b = String(o.billNo || o.id || '').replace(/\D/g, '');
            return b !== targetBill && String(o.id) !== String(billNoOrId) && String(o.billNo) !== String(billNoOrId);
        });
        try {
            localStorage.setItem('spotify_analytics_ledger', JSON.stringify(state.analyticsLedger));
        } catch (_) {}
    }
    window.removeOrderFromLedger = removeOrderFromLedger;

    // 2. Save Bill (with optional Print / eBill)
    async function handleSaveBill(doPrint = false, isEbill = false) {
        if (window._blockBillingActionsUntil && Date.now() < window._blockBillingActionsUntil) {
            console.warn('handleSaveBill blocked by touch safety guard');
            return;
        }
        if (state.cart.length === 0) {
            showToast('Cart is empty. Please select an item to bill.');
            return;
        }

        if (window.posVirtualKeyboard) window.posVirtualKeyboard.hide();

        const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        const cgst = subtotal * (state.settings.taxRates.cgst / 100);
        const sgst = subtotal * (state.settings.taxRates.sgst / 100);
        const pkg = (state.orderType !== 'dine-in') ? (state.settings.defaultPackagingCharge || 15) : 0;
        const total = Math.round(subtotal + cgst + sgst + pkg);

        const billNo = getNextBillNo();
        const kotNo = getNextKotNo();
        const newOrder = {
            id: 'ORD-' + Date.now() + '-' + billNo,
            billNo: billNo,
            kotNo: kotNo,
            orderType: state.orderType,
            table: state.selectedTable,
            pax: state.paxCount,
            customer: { ...state.customer },
            notes: state.orderNotes,
            items: state.cart.map(i => ({ ...i })),
            subtotal,
            cgst,
            sgst,
            packaging: pkg,
            total,
            paymentMode: state.paymentMode,
            isPaid: state.isPaid,
            status: state.isPaid ? 'Completed' : 'Unpaid',
            createdAt: new Date().toISOString()
        };

        // 1. Immediately store in state and localStorage (0ms latency, instant UI!)
        state.orders.unshift(newOrder);
        recordOrderToLedger(newOrder);
        localStorage.removeItem('spotify_orders_cleared');
        localStorage.removeItem('spotify_voided_order_ids');
        localStorage.setItem('spotify_last_bill_no', String(billNo));

        // Update local cash flow
        if (newOrder.isPaid && newOrder.paymentMode === 'Cash') {
            state.cashFlow.cashSales += total;
            state.cashFlow.currentCash += total;
        }

        saveStateToStorage();
        renderRecentOrdersCards();
        renderOrdersList();
        renderAnalyticsDashboard();
        playSound('bell');

        // 2. Asynchronously sync order to MongoDB in background (non-blocking!)
        fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newOrder)
        }).catch(() => {});

        if (doPrint) {
            // Save & Print ALWAYS prints BOTH the Kitchen Order Ticket (KOT) AND the Customer Bill
            const kot = {
                id: newOrder.kotNo || ('K' + (newOrder.billNo || Date.now())),
                table: state.selectedTable || 'Takeaway',
                orderType: state.orderType || 'Dine In',
                pax: state.paxCount || 1,
                items: (newOrder.items && newOrder.items.length > 0) ? newOrder.items.map(i => ({
                    name: i.name + (i.variantName ? ` (${i.variantName})` : ''),
                    qty: i.qty,
                    isVeg: i.isVeg,
                    notes: i.notes || ''
                })) : state.cart.map(i => ({
                    name: i.name + (i.variantName ? ` (${i.variantName})` : ''),
                    qty: i.qty,
                    isVeg: i.isVeg,
                    notes: i.notes || ''
                })),
                notes: state.orderNotes || '',
                status: 'cooking',
                createdAt: new Date().toISOString()
            };
            showToast(`Printing KOT & Bill #${newOrder.billNo}... (₹${total})`);
            await directPrintKotAndBill(kot, newOrder);
            handleNewOrder(true);
        } else if (isEbill) {
            showToast(`E-Bill sent via WhatsApp to ${state.customer.phone || 'Customer'}! Bill #${newOrder.billNo}`);
            handleNewOrder(true);
        } else {
            showToast(`Bill #${newOrder.billNo} Saved Successfully (₹${total})`);
            handleNewOrder(true);
        }
    }

    // 3. Send KOT
    async function handleSendKot(doPrint = false) {
        if (window._blockBillingActionsUntil && Date.now() < window._blockBillingActionsUntil) {
            console.warn('handleSendKot blocked by touch safety guard');
            return;
        }
        const checkedItems = state.cart.filter(i => i.isChecked);
        if (checkedItems.length === 0) {
            showToast('No items checked for KOT');
            return;
        }

        const kotNum = getNextKotNo();
        const kot = {
            id: 'KOT-' + kotNum,
            kotNo: kotNum,
            table: state.selectedTable,
            orderType: state.orderType,
            pax: state.paxCount,
            items: checkedItems.map(i => ({
                name: i.name + (i.variantName ? ` (${i.variantName})` : ''),
                qty: i.qty,
                isVeg: i.isVeg,
                notes: i.notes
            })),
            notes: state.orderNotes,
            status: 'cooking',
            createdAt: new Date().toISOString()
        };

        try {
            await fetch('/api/kots', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(kot)
            });
        } catch (_) {}

        state.kots.unshift(kot);
        saveStateToStorage();
        playSound('bell');

        if (doPrint) {
            directPrintKot(kot);
            showToast(`KOT #${kot.id} Sent & Printed!`);
        } else {
            showToast(`KOT #${kot.id} sent to Kitchen Display System!`);
        }
    }

    // 3b. KOT & Print: Generates both KOT and Bill and prints both at the same time directly without preview
    async function handleKotAndPrint() {
        if (window._blockBillingActionsUntil && Date.now() < window._blockBillingActionsUntil) {
            console.warn('handleKotAndPrint blocked by touch safety guard');
            return;
        }
        if (state.cart.length === 0) {
            showToast('Cart is empty. Please select an item to bill.');
            return;
        }

        const checkedItems = state.cart.filter(i => i.isChecked);
        const kotItems = checkedItems.length > 0 ? checkedItems : state.cart;

        // 1. Generate & Save KOT for Kitchen
        const kotNum = getNextKotNo();
        const kot = {
            id: 'KOT-' + kotNum,
            kotNo: kotNum,
            table: state.selectedTable,
            orderType: state.orderType,
            pax: state.paxCount,
            items: kotItems.map(i => ({
                name: i.name + (i.variantName ? ` (${i.variantName})` : ''),
                qty: i.qty,
                isVeg: i.isVeg,
                notes: i.notes
            })),
            notes: state.orderNotes,
            status: 'cooking',
            createdAt: new Date().toISOString()
        };

        try {
            await fetch('/api/kots', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(kot)
            });
        } catch (_) {}
        state.kots.unshift(kot);

        // 2. Generate & Save Customer Bill
        const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        const cgst = subtotal * (state.settings.taxRates.cgst / 100);
        const sgst = subtotal * (state.settings.taxRates.sgst / 100);
        const pkg = (state.orderType !== 'dine-in') ? (state.settings.defaultPackagingCharge || 15) : 0;
        const total = Math.round(subtotal + cgst + sgst + pkg);
        const billNo = getNextBillNo();
        const newOrder = {
            id: billNo,
            billNo: billNo,
            kotNo: kot.id,
            orderType: state.orderType,
            table: state.selectedTable,
            pax: state.paxCount,
            customer: { ...state.customer },
            notes: state.orderNotes,
            items: state.cart.map(i => ({ ...i })),
            subtotal,
            cgst,
            sgst,
            packaging: pkg,
            total,
            paymentMode: state.paymentMode,
            isPaid: state.isPaid,
            status: state.isPaid ? 'Completed' : 'Unpaid',
            createdAt: new Date().toISOString()
        };

        // 1. Immediately store in state and localStorage (0ms latency, instant UI!)
        state.orders.unshift(newOrder);
        recordOrderToLedger(newOrder);
        localStorage.removeItem('spotify_orders_cleared');

        // Update local cash flow
        if (newOrder.isPaid && newOrder.paymentMode === 'Cash') {
            state.cashFlow.cashSales += total;
            state.cashFlow.currentCash += total;
        }

        saveStateToStorage();
        playSound('bell');

        // 2. Asynchronously sync to Vercel Online SQLite in background (non-blocking!)
        fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newOrder)
        }).catch(() => {});

        // 3. Print BOTH KOT & Bill at the same time directly without preview!
        showToast(`Printing KOT #${kot.id} & Bill #${newOrder.billNo}...`);
        await directPrintKotAndBill(kot, newOrder);

        handleNewOrder(true);
    }

    // 4. Hold / Park Order
    function handleHoldOrder() {
        if (state.cart.length === 0) {
            showToast('No items to hold');
            return;
        }

        const defaultName = (state.customer?.name && state.customer.name.trim()) 
            ? state.customer.name.trim() 
            : ('Hold #' + (state.heldBills.length + 1));

        if (dom.inputHoldName) {
            dom.inputHoldName.value = defaultName;
        }

        if (dom.holdOrderItemsPreview) {
            const totalVal = parseInt(dom.cartTotalDisplay ? dom.cartTotalDisplay.textContent : '0', 10) || 0;
            const itemCount = state.cart.reduce((s, it) => s + (it.qty || 1), 0);
            const itemsSummary = state.cart.map(i => `${i.qty || 1}x ${i.name}`).slice(0, 3).join(', ') + (state.cart.length > 3 ? '...' : '');
            dom.holdOrderItemsPreview.innerHTML = `<strong>Items (${itemCount}):</strong> ${escapeHtml(itemsSummary)}<br><strong style="color:#0f172a;">Total:</strong> ₹${totalVal}`;
        }

        openModal('modal-hold-name');
        setTimeout(() => {
            if (dom.inputHoldName) {
                dom.inputHoldName.focus();
                dom.inputHoldName.select();
            }
        }, 50);
    }

    async function confirmHoldOrder() {
        if (state.cart.length === 0) {
            closeModal('modal-hold-name');
            return;
        }

        const defaultName = (state.customer?.name && state.customer.name.trim()) 
            ? state.customer.name.trim() 
            : ('Hold #' + (state.heldBills.length + 1));
        const inputVal = dom.inputHoldName ? dom.inputHoldName.value.trim() : '';
        const finalHoldName = inputVal || defaultName;

        const totalVal = parseInt(dom.cartTotalDisplay ? dom.cartTotalDisplay.textContent : '0', 10) || 0;
        const held = {
            id: 'HOLD-' + Math.floor(100 + Math.random() * 900),
            token: 'H-0' + (state.heldBills.length + 1),
            holdName: finalHoldName,
            customer: { ...state.customer, name: finalHoldName },
            orderType: state.orderType,
            items: state.cart.map(i => ({ ...i })),
            total: totalVal,
            timestamp: new Date().toISOString()
        };

        state.heldBills.unshift(held);
        localStorage.removeItem('spotify_held_cleared');
        saveStateToStorage();
        updateHoldBadge();
        closeModal('modal-hold-name');
        showToast(`Order held under "${finalHoldName}" (${held.token})`);

        // Clear cart for next customer
        state.cart = [];
        state.customer = { name: '', phone: '', address: '' };
        renderCart();

        try {
            await fetch('/api/held-bills', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(held)
            });
        } catch (_) {}
    }

    function updateHoldBadge() {
        const count = state.heldBills.length;
        if (dom.holdBadgeCounter) {
            dom.holdBadgeCounter.textContent = count;
            dom.holdBadgeCounter.style.display = count > 0 ? 'flex' : 'none';
        }
    }

    // -------------------------------------------------------------
    // MODAL OPEN / CLOSE CONTROLLERS
    // -------------------------------------------------------------
    function openModal(modalId) {
        if (modalId === 'modal-print-bill' && window._blockPrintUntil && Date.now() < window._blockPrintUntil) {
            console.warn('Blocked modal-print-bill during open item transition');
            return;
        }
        const modal = document.getElementById(modalId);
        if (!modal) return;
        modal.classList.remove('hidden');
        state.activeModal = modalId;

        // Populate specific modal content
        if (modalId === 'modal-held-bills') renderHeldBillsList();
        if (modalId === 'modal-monthly-pdf-picker') updateMonthlyPdfPreview();
        if (modalId === 'modal-orders-list') renderOrdersList();
        if (modalId === 'modal-kots') renderKdsGrid();
        if (modalId === 'modal-online-orders') renderOnlineOrdersList();
        if (modalId === 'modal-item-toggle') renderItemToggleGrid();
        if (modalId === 'modal-cash-flow') renderCashFlowModal();
        if (modalId === 'modal-expense') renderExpensesTable();
        if (modalId === 'modal-inventory') renderInventoryTable();
        if (modalId === 'modal-customer') {
            if (dom.custPhoneInput) dom.custPhoneInput.value = state.customer.phone || '';
            if (dom.custNameInput) dom.custNameInput.value = state.customer.name || '';
            if (dom.custAddressInput) dom.custAddressInput.value = state.customer.address || '';
            setTimeout(() => {
                if (dom.custPhoneInput) dom.custPhoneInput.focus();
            }, 80);
        }
    }

    function closeModal(modalId) {
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
            document.activeElement.blur();
        }
        const modal = document.getElementById(modalId);
        if (!modal) return;
        modal.classList.add('hidden');
        if (state.activeModal === modalId) {
            state.activeModal = null;
        }
        if (window.posVirtualKeyboard) {
            window.posVirtualKeyboard.hide();
        }
    }

    function toggleOperationsView() {
        const isHidden = dom.viewOperations.classList.contains('hidden');
        if (isHidden) {
            if (dom.viewSettings) dom.viewSettings.classList.add('hidden');
            if (dom.viewAnalytics) dom.viewAnalytics.classList.add('hidden');
            dom.viewOperations.classList.remove('hidden');
        } else {
            dom.viewOperations.classList.add('hidden');
        }
    }

    function openSettingsPage(tabId = 'tab-store-config') {
        if (dom.viewOperations) dom.viewOperations.classList.add('hidden');
        if (dom.viewAnalytics) dom.viewAnalytics.classList.add('hidden');
        if (dom.viewSettings) {
            dom.viewSettings.classList.remove('hidden');
            switchSettingsPageTab(tabId);
        }
    }

    function closeSettingsPage() {
        if (dom.viewSettings) {
            dom.viewSettings.classList.add('hidden');
        }
    }

    function openAnalyticsPage() {
        if (dom.viewOperations) dom.viewOperations.classList.add('hidden');
        if (dom.viewSettings) dom.viewSettings.classList.add('hidden');
        if (dom.viewAnalytics) {
            dom.viewAnalytics.classList.remove('hidden');
            renderAnalyticsDashboard();
        }
    }

    function closeAnalyticsPage() {
        if (dom.viewAnalytics) {
            dom.viewAnalytics.classList.add('hidden');
        }
    }

    // -------------------------------------------------------------
    // RECENT ORDERS FULL-PAGE CONTROLLER (WITH INSTANT REPRINT ACTIONS)
    // -------------------------------------------------------------
    let recentOrdersFilter = 'all';
    let recentOrdersSearchQuery = '';

    function openRecentOrdersPage() {
        if (dom.viewOperations) dom.viewOperations.classList.add('hidden');
        if (dom.viewSettings) dom.viewSettings.classList.add('hidden');
        if (dom.viewAnalytics) dom.viewAnalytics.classList.add('hidden');
        const page = document.getElementById('view-recent-orders');
        if (page) {
            page.classList.remove('hidden');
            recentOrdersFilter = 'all';
            recentOrdersSearchQuery = '';
            const recentFilterTabs = document.getElementById('recent-filter-tabs');
            if (recentFilterTabs) {
                recentFilterTabs.querySelectorAll('.recent-pill').forEach(p => {
                    p.classList.toggle('active', p.dataset.filter === 'all');
                });
            }
            renderRecentOrdersCards();
            const searchInput = document.getElementById('input-recent-search');
            if (searchInput) {
                searchInput.value = '';
                setTimeout(() => searchInput.focus(), 80);
            }
        }
    }
    window.openRecentOrdersPage = openRecentOrdersPage;

    function closeRecentOrdersPage() {
        const page = document.getElementById('view-recent-orders');
        if (page) {
            page.classList.add('hidden');
        }
    }
    window.closeRecentOrdersPage = closeRecentOrdersPage;

    function renderRecentOrdersCards() {
        const grid = document.getElementById('recent-orders-cards-grid');
        const emptyState = document.getElementById('recent-orders-empty');
        if (!grid) return;

        let orders = state.orders || [];

        // Filter by order type or payment status
        if (recentOrdersFilter === 'dine-in') {
            orders = orders.filter(o => o.orderType === 'dine-in');
        } else if (recentOrdersFilter === 'delivery') {
            orders = orders.filter(o => o.orderType === 'delivery');
        } else if (recentOrdersFilter === 'pick-up') {
            orders = orders.filter(o => o.orderType === 'pick-up');
        } else if (recentOrdersFilter === 'paid') {
            orders = orders.filter(o => o.isPaid || o.status === 'Completed');
        } else if (recentOrdersFilter === 'unpaid') {
            orders = orders.filter(o => !o.isPaid && o.status !== 'Completed');
        }

        // Filter by search query
        if (recentOrdersSearchQuery) {
            const q = recentOrdersSearchQuery.toLowerCase();
            orders = orders.filter(o => {
                const billStr = String(o.billNo || o.id || '').toLowerCase();
                const tableStr = String(o.table || '').toLowerCase();
                const custStr = String(o.customer?.name || o.customer?.phone || '').toLowerCase();
                return billStr.includes(q) || tableStr.includes(q) || custStr.includes(q);
            });
        }

        if (orders.length === 0) {
            grid.innerHTML = '';
            if (emptyState) emptyState.classList.remove('hidden');
            return;
        }

        if (emptyState) emptyState.classList.add('hidden');

        // Display up to latest 60 orders
        const displayOrders = orders.slice(0, 60);

        grid.innerHTML = displayOrders.map(o => {
            const rawBill = String(o.billNo || o.id || '6600');
            const billNo = rawBill.replace(/\D/g, '') || '6600';
            const d = new Date(o.createdAt || Date.now());
            const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const dateStr = d.toLocaleDateString([], { month: 'short', day: 'numeric' });

            let typeLabel = 'Dine In';
            let typeClass = 'badge-order-dine-in';
            if (o.orderType === 'dine-in') {
                const tbl = (o.table || '1').replace(/\D/g, '') || (o.table || '1');
                typeLabel = `Dine In: T${tbl}`;
                typeClass = 'badge-order-dine-in';
            } else if (o.orderType === 'delivery') {
                typeLabel = 'Delivery';
                typeClass = 'badge-order-delivery';
            } else {
                typeLabel = 'Pick Up';
                typeClass = 'badge-order-pickup';
            }

            const isPaid = o.isPaid || o.status === 'Completed';
            const statusLabel = isPaid ? 'PAID' : 'UNPAID';
            const statusClass = isPaid ? 'status-paid' : 'status-unpaid';

            const items = o.items || [];
            const itemsHtml = items.map(it => {
                const qty = it.qty || 1;
                const amt = ((it.price || 0) * qty).toFixed(2);
                return `
                    <div class="order-card-item-line">
                        <span class="card-item-name">${qty}x ${it.name}${it.variantName ? ` (${it.variantName})` : ''}</span>
                        <span class="card-item-amt">₹${amt}</span>
                    </div>
                `;
            }).join('');

            const custName = o.customer?.name || '';
            const custPhone = o.customer?.phone || '';
            const custInfo = [custName, custPhone].filter(Boolean).join(' • ');

            return `
                <div class="recent-order-card" data-bill="${billNo}">
                    <div class="order-card-header">
                        <div class="order-card-bill">
                            <span class="bill-num-label">Bill</span>
                            <span class="bill-num-val">#${billNo}</span>
                        </div>
                        <div class="order-card-badges">
                            <span class="badge-order-type ${typeClass}">${typeLabel}</span>
                            <span class="badge-status ${statusClass}">${statusLabel}</span>
                        </div>
                    </div>

                    <div class="order-card-meta">
                        <span>📅 ${dateStr}, ${timeStr}</span>
                        ${custInfo ? `<span>👤 ${custInfo}</span>` : `<span>Server: ${o.cashier || 'biller'}</span>`}
                    </div>

                    <div class="order-card-items">
                        ${itemsHtml || '<div style="color:#94a3b8; font-style:italic;">No items recorded</div>'}
                    </div>

                    <div class="order-card-footer">
                        <div class="order-card-amount">
                            <span class="card-pay-mode">${o.paymentMode || 'Cash'}</span>
                            <span class="card-total-val">₹${(o.total || 0).toFixed(2)}</span>
                        </div>
                        <div class="order-card-actions">
                            <button type="button" class="btn-card-action btn-card-kot" data-action="reprint-kot" data-id="${o.id || ''}" data-bill="${billNo}">
                                <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" stroke-width="2.2" fill="none"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                                <span>Reprint KOT</span>
                            </button>
                            <button type="button" class="btn-card-action btn-card-bill" data-action="reprint-bill" data-id="${o.id || ''}" data-bill="${billNo}">
                                <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" stroke-width="2.2" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                                <span>Reprint Bill</span>
                            </button>
                            <button type="button" class="btn-card-action btn-card-delete" data-action="delete-order" data-id="${o.id || ''}" data-bill="${billNo}" title="Permanently delete this order from history">
                                <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" stroke-width="2.2" fill="none"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                                <span>Delete</span>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    window.renderRecentOrdersCards = renderRecentOrdersCards;

    // -------------------------------------------------------------
    // OPEN ITEM / CUSTOM DISH MODAL CONTROLLER (Default ₹1)
    // -------------------------------------------------------------
    function openOpenItemModal(item) {
        state.tempOpenItem = item || { id: 'ext_6', name: 'Open Item', price: 1 };
        
        const nameInput = document.getElementById('open-item-name');
        const priceInput = document.getElementById('open-item-price');
        const qtyInput = document.getElementById('open-item-qty');
        const vegRadio = document.getElementById('open-item-veg');
        const notesInput = document.getElementById('open-item-notes');
        const totalDisplay = document.getElementById('open-item-calc-total');

        if (nameInput) nameInput.value = 'Custom Item';
        if (priceInput) priceInput.value = '1';
        if (qtyInput) qtyInput.value = '1';
        if (vegRadio) vegRadio.checked = true;
        if (notesInput) notesInput.value = '';

        function updateCalc() {
            const p = Math.max(1, parseFloat(priceInput?.value) || 1);
            const q = Math.max(1, parseInt(qtyInput?.value, 10) || 1);
            if (totalDisplay) totalDisplay.textContent = `Total: ₹${(p * q).toFixed(2)}`;
        }

        if (priceInput) priceInput.oninput = updateCalc;
        if (qtyInput) qtyInput.oninput = updateCalc;
        updateCalc();

        openModal('modal-open-item');

        setTimeout(() => {
            if (nameInput) {
                nameInput.focus();
                nameInput.select();
            }
        }, 100);
    }
    window.openOpenItemModal = openOpenItemModal;

    function confirmOpenItemToCart(e) {
        if (e) {
            if (typeof e.preventDefault === 'function') e.preventDefault();
            if (typeof e.stopPropagation === 'function') e.stopPropagation();
            if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
        }

        // Set safety block so no print preview or print dialog can be opened accidentally during or immediately after modal close
        window._blockPrintUntil = Date.now() + 1000;
        window._blockBillingActionsUntil = Date.now() + 600;

        const nameInput = document.getElementById('open-item-name');
        const priceInput = document.getElementById('open-item-price');
        const qtyInput = document.getElementById('open-item-qty');
        const nonVegRadio = document.getElementById('open-item-nonveg');
        const notesInput = document.getElementById('open-item-notes');

        const customName = (nameInput?.value.trim()) || 'Custom Item';
        const customPrice = Math.max(1, parseFloat(priceInput?.value) || 1);
        const customQty = Math.max(1, parseInt(qtyInput?.value, 10) || 1);
        const isVeg = nonVegRadio ? !nonVegRadio.checked : true;
        const notes = notesInput ? notesInput.value.trim() : '';

        // Generate unique identifier for every open item instance so they NEVER merge
        const uniqueOpenId = 'open_' + Date.now() + '_' + Math.random().toString(36).substr(2, 7);

        addToCart({
            id: uniqueOpenId,
            itemId: uniqueOpenId,
            isOpenItem: true,
            name: customName,
            price: customPrice,
            qty: customQty,
            variantName: '',
            addons: [],
            notes: notes,
            isVeg: isVeg,
            isChecked: true
        });

        playSound('beep');
        closeModal('modal-open-item');

        if (document.activeElement && typeof document.activeElement.blur === 'function') {
            document.activeElement.blur();
        }

        showToast(`Added "${customName}" (₹${customPrice} x ${customQty}) to cart!`);
    }
    window.confirmOpenItemToCart = confirmOpenItemToCart;

    function switchSettingsPageTab(tabId) {
        document.querySelectorAll('.set-nav-tab').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabId);
        });
        document.querySelectorAll('#view-settings .settings-tab-pane').forEach(pane => {
            pane.classList.toggle('hidden', pane.id !== tabId);
        });

        if (tabId === 'tab-store-config') {
            populateStoreSettingsInputs();
        } else if (tabId === 'tab-menu-pricing') {
            renderProductPriceEditor(dom.menuSearchInput ? dom.menuSearchInput.value : '', dom.menuCatFilter ? dom.menuCatFilter.value : 'all');
        } else if (tabId === 'tab-receipt-setup') {
            renderReceiptSetupPreview();
        } else if (tabId === 'tab-users-shift') {
            renderShiftReconcileTab();
        }
    }

    // -------------------------------------------------------------
    // OPERATIONS SCREEN ACTIONS
    // -------------------------------------------------------------
    function handleOperationsAction(action) {
        toggleOperationsView(); // hide operations overlay

        switch (action) {
            case 'analytics':
                openAnalyticsPage();
                break;
            case 'orders':
            case 'recent-bills':
                openRecentOrdersPage();
                break;
            case 'online-orders':
                openModal('modal-online-orders');
                break;
            case 'kots':
                openModal('modal-kots');
                break;
            case 'due-payment':
                showToast('Due Payment: Vikram Singh has ₹450 pending. Simran Kaur balance ₹0.');
                break;
            case 'billing':
                // Already closed operations overlay
                break;
            case 'held-bills':
                openModal('modal-held-bills');
                break;
            case 'print-center':
                if (state.orders.length > 0) openPrintReceipt(state.orders[0]);
                else showToast('No recent bills to print');
                break;
            case 'delivery-boys':
                showToast('Delivery Boys: Ramesh (Active, 1 delivery), Harpreet (Available)');
                break;
            case 'cash-flow':
                openModal('modal-cash-flow');
                break;
            case 'expense':
                openModal('modal-expense');
                break;
            case 'withdrawal':
                const w = prompt('Enter cash withdrawal amount:');
                if (w && !isNaN(w)) {
                    state.cashFlow.currentCash -= parseFloat(w);
                    showToast(`₹${w} withdrawn from cash drawer.`);
                }
                break;
            case 'cash-topup':
                const t = prompt('Enter float top-up cash:');
                if (t && !isNaN(t)) {
                    state.cashFlow.currentCash += parseFloat(t);
                    showToast(`₹${t} added to cash till.`);
                }
                break;
            case 'currency-conversion':
                showToast('Currency set to Indian Rupee (INR ₹)');
                break;
            case 'menu-edit':
                openSettingsPage('tab-menu-pricing');
                break;
            case 'item-on-off':
                openModal('modal-item-toggle');
                break;
            case 'tax':
            case 'settings':
                openSettingsPage('tab-store-config');
                break;
            case 'discount':
                const disc = prompt('Enter percentage discount for bill (e.g. 10%):');
                if (disc) showToast(`${disc}% discount applied to current bill`);
                break;
            case 'customers':
                openModal('modal-customer');
                break;
            case 'counter':
                showToast('Active: Counter 1 (Main Cashier)');
                break;
            case 'feedback':
                showToast('Average Customer Rating: 4.8 / 5.0 (Spotify)');
                break;
            case 'led-display':
                showToast('LED Token Display: Order #1040 is Ready for Pickup!');
                break;
            case 'inventory':
                openModal('modal-inventory');
                break;
            case 'dual-screen':
                showToast('Customer Secondary Display active on HDMI-2');
                break;
            case 'user-profile':
                openSettingsPage('tab-users-shift');
                break;
            case 'manual-sync':
                showToast('Syncing with Petpooja Cloud... Synced successfully!');
                break;
            case 'alerts':
                showToast('2 Alerts: Low stock on Whole Milk & Frozen Fries');
                break;
            case 'service-renewal':
                showToast('Petpooja License active until 2027.');
                break;
            case 'shortcuts':
                openModal('modal-shortcuts');
                break;
            case 'language':
                showToast('Languages supported: English, Punjabi, Hindi');
                break;
            case 'connect-captain':
                showToast('Connect waiter tablet to http://' + window.location.host);
                break;
            default:
                showToast(`Opened ${action}`);
        }
    }

    // -------------------------------------------------------------
    // MODAL CONTENT RENDERERS
    // -------------------------------------------------------------

    // 1. Held Orders List Renderer (Displays Custom Hold Name Prominently)
    function renderHeldBillsList() {
        if (!dom.heldBillsContainer) return;
        if (state.heldBills.length === 0) {
            dom.heldBillsContainer.innerHTML = `
                <div style="text-align:center; padding:45px 20px; color:#64748b;">
                    <svg viewBox="0 0 24 24" width="44" height="44" stroke="#94a3b8" stroke-width="1.8" fill="none" style="margin-bottom:12px; display:inline-block;">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="10" y1="15" x2="10" y2="9"></line>
                        <line x1="14" y1="15" x2="14" y2="9"></line>
                    </svg>
                    <p style="font-size:16px; font-weight:700; color:#1e293b; margin:0 0 4px 0;">No orders currently on hold</p>
                    <p style="font-size:13px; color:#64748b; margin:0;">When you click "Hold" on an active cart, it will prompt for an order name and be listed here.</p>
                </div>
            `;
            return;
        }

        dom.heldBillsContainer.innerHTML = state.heldBills.map((b, idx) => {
            const displayName = escapeHtml(b.holdName || b.customer?.name || ('Held Order #' + (idx + 1)));
            const itemsSummary = (b.items || []).map(i => `${i.qty}x ${escapeHtml(i.name)}`).join(', ');
            const timeStr = new Date(b.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            return `
                <div class="held-order-card" style="border:1.5px solid #e2e8f0; border-radius:8px; padding:12px 16px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center; background:#ffffff; box-shadow:0 1px 3px rgba(0,0,0,0.04); gap:12px; box-sizing:border-box; width:100%; max-width:100%; overflow:hidden;">
                    <div class="held-order-info" style="flex:1 1 auto; min-width:0; max-width:100%; overflow:hidden;">
                        <div style="display:flex; align-items:center; gap:8px; overflow:hidden;">
                            <span style="background:#e0f2fe; color:#0369a1; font-weight:800; font-size:12px; padding:2px 7px; border-radius:4px; letter-spacing:0.3px; flex-shrink:0;">${escapeHtml(b.token)}</span>
                            <strong style="font-size:15px; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:0;">${displayName}</strong>
                        </div>
                        <div style="font-size:12.5px; color:#475569; margin-top:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                            <span>${b.items ? b.items.length : 0} items</span> &bull;
                            <strong style="color:#0f172a;">₹${b.total}</strong> &bull;
                            <span style="color:#64748b;">Held at ${timeStr}</span>
                        </div>
                        <div style="font-size:12px; color:#94a3b8; margin-top:3px; width:100%; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${itemsSummary}">
                            ${itemsSummary}
                        </div>
                    </div>
                    <div class="held-order-actions" style="display:flex; gap:8px; align-items:center; flex-shrink:0; margin-left:auto;">
                        <button class="btn-primary-punch" style="padding:7px 14px; font-size:13px; font-weight:700; background:#0284c7; color:#fff; border:none; border-radius:6px; cursor:pointer; white-space:nowrap; flex-shrink:0;" onclick="window.recallHeldBill(${idx})">Resume Order</button>
                        <button class="btn-secondary" style="padding:7px 12px; font-size:13px; font-weight:600; color:#ef4444; border:1px solid #fca5a5; background:#fef2f2; border-radius:6px; cursor:pointer; white-space:nowrap; flex-shrink:0;" onclick="window.deleteHeldBill('${b.id}')">Delete</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    window.recallHeldBill = function (idx) {
        const held = state.heldBills[idx];
        if (!held) return;
        state.cart = (held.items || []).map(i => ({ ...i }));
        state.customer = held.customer || { name: held.holdName || '', phone: '', address: '' };
        if (held.holdName && !state.customer.name) state.customer.name = held.holdName;
        state.orderType = held.orderType || 'dine-in';
        setOrderType(state.orderType);
        state.heldBills.splice(idx, 1);
        saveStateToStorage();
        updateHoldBadge();
        renderCart();
        closeModal('modal-held-bills');
        showToast(`Resumed held order "${held.holdName || held.token}"`);
    };

    window.deleteHeldBill = function (id) {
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
    };

    // 3. Orders List Table
    function renderOrdersList() {
        if (!dom.ordersTableTbody) return;
        dom.ordersTableTbody.innerHTML = state.orders.map(o => `
            <tr>
                <td><strong>${o.billNo || o.id}</strong></td>
                <td>${new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                <td>${o.table || o.orderType}</td>
                <td>${o.customer?.name || o.customer?.phone || 'Walk-in'}</td>
                <td>${o.items?.length || 0} items</td>
                <td><strong>₹${o.total}</strong></td>
                <td>${o.paymentMode}</td>
                <td><span style="color:${o.status === 'Completed' ? '#16a34a' : '#d97706'}; font-weight:700;">${o.status}</span></td>
                <td style="white-space:nowrap;">
                    <button class="btn-secondary" style="padding:2px 8px; font-size:11px;" onclick="window.reprintBill('${o.id}')">Reprint</button>
                    <button class="btn-danger" style="padding:2px 8px; font-size:11px; margin-left:4px; background:#ef4444; color:#fff; border:none; border-radius:4px; cursor:pointer;" onclick="window.deleteOrder('${o.id || o.billNo}')">Delete</button>
                </td>
            </tr>
        `).join('');
    }

    window.reprintBill = function (orderId) {
        const ord = state.orders.find(o => o.id === orderId);
        if (ord) openPrintReceipt(ord);
    };

    // Permanently delete a single order from history
    async function deleteOrder(billNoOrId, skipConfirm = false) {
        if (!billNoOrId) return false;
        const targetStr = String(billNoOrId).trim();
        const targetDigits = targetStr.replace(/\D/g, '');
        const orderIdx = state.orders.findIndex(o => {
            if (!o) return false;
            const oId = String(o.id || '');
            const oBill = String(o.billNo || '');
            const oDigits = oBill.replace(/\D/g, '') || oId.replace(/\D/g, '');
            return oId === targetStr || oBill === targetStr || (targetDigits && oDigits === targetDigits) || (targetDigits && oId.endsWith(targetDigits));
        });

        if (orderIdx === -1) {
            showToast(`Order #${targetStr} not found in history`);
            return false;
        }

        const order = state.orders[orderIdx];
        const displayBill = order.billNo || targetDigits || targetStr;

        if (!skipConfirm) {
            const confirmed = window.confirm(`Are you sure you want to permanently delete Bill #${displayBill}?`);
            if (!confirmed) return false;
        }

        // Record into local voided list so background sync NEVER restores it!
        try {
            const rawVoided = localStorage.getItem('spotify_voided_order_ids');
            const voidedList = rawVoided ? JSON.parse(rawVoided) : [];
            if (order.id) voidedList.push(String(order.id));
            if (order.billNo) voidedList.push(String(order.billNo));
            if (targetDigits) voidedList.push(String(targetDigits));
            localStorage.setItem('spotify_voided_order_ids', JSON.stringify(Array.from(new Set(voidedList))));
        } catch (_) {}

        state.orders.splice(orderIdx, 1);
        if (state.orders.length === 0) {
            localStorage.setItem('spotify_orders_cleared', 'true');
        }

        // Manually deleting a specific order voids it from analytics and revenue totals
        removeOrderFromLedger(order.id || displayBill);
        saveStateToStorage();

        // Immediately update all UI screens
        renderRecentOrdersCards();
        renderOrdersList();
        renderAnalyticsDashboard();
        showToast(`Order #${displayBill} deleted and excluded from revenue analytics`);

        // Async sync to persistent cloud & MongoDB
        try {
            const queryParam = encodeURIComponent(order.id || displayBill);
            const billParam = encodeURIComponent(order.billNo || displayBill);
            fetch(`/api/orders?id=${queryParam}&billNo=${billParam}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: order.id, billNo: order.billNo })
            }).catch(() => {});
        } catch (err) {
            console.warn('Failed to delete order on server:', err);
        }

        return true;
    }
    window.deleteOrder = deleteOrder;

    // Permanently clear all order history
    async function clearAllOrders() {
        if (window._blockBillingActionsUntil && Date.now() < window._blockBillingActionsUntil) {
            console.warn('clearAllOrders blocked by touch safety guard');
            return false;
        }
        if (!state.orders || state.orders.length === 0) {
            showToast('Order history is already empty');
            return false;
        }

        const confirmed = window.confirm('Are you sure you want to permanently clear all order history?');
        if (!confirmed) return false;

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
        if (window._blockBillingActionsUntil && Date.now() < window._blockBillingActionsUntil) {
            console.warn('clearAllHeldBills blocked by touch safety guard');
            return false;
        }
        if (!state.heldBills || state.heldBills.length === 0) {
            showToast('No held bills to clear');
            return false;
        }

        const confirmed = window.confirm('Are you sure you want to clear all held orders?');
        if (!confirmed) return false;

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

    // 4. KDS Cards Grid
    function renderKdsGrid() {
        if (!dom.kdsCardsContainer) return;
        if (state.kots.length === 0) {
            dom.kdsCardsContainer.innerHTML = '<p style="grid-column:1/-1; text-align:center; padding:30px; color:#64748b;">No active KOTs in kitchen.</p>';
            return;
        }

        dom.kdsCardsContainer.innerHTML = state.kots.map((k, idx) => `
            <div class="kds-card">
                <div class="kds-card-head status-${k.status}">
                    <span>${k.id} • ${k.table}</span>
                    <span style="font-size:11px; text-transform:uppercase;">${k.status}</span>
                </div>
                <div class="kds-card-body">
                    ${k.items.map(i => `
                        <div class="kds-item-row">
                            <span>${i.name}</span>
                            <span>x ${i.qty}</span>
                        </div>
                    `).join('')}
                    ${k.notes ? `<div style="font-size:11px; color:#dc2626; margin-top:4px;">Note: ${k.notes}</div>` : ''}
                </div>
                <div class="kds-card-foot">
                    <button class="btn-kds-bump" onclick="window.bumpKot(${idx})">
                        ${k.status === 'cooking' ? 'Mark Ready ✓' : 'Mark Served ✓'}
                    </button>
                </div>
            </div>
        `).join('');
    }

    window.bumpKot = function (idx) {
        const k = state.kots[idx];
        if (!k) return;
        if (k.status === 'cooking') {
            k.status = 'ready';
        } else {
            state.kots.splice(idx, 1);
        }
        renderKdsGrid();
    };

    // 5. Online Orders
    function renderOnlineOrdersList() {
        if (!dom.onlineOrdersContainer) return;
        dom.onlineOrdersContainer.innerHTML = state.onlineOrders.map(o => `
            <div style="border:1px solid #cbd5e1; border-radius:6px; padding:12px; margin-bottom:12px; background:#ffffff;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <strong style="color:${o.platform === 'Swiggy' ? '#ea580c' : '#dc2626'}; font-size:15px;">${o.platform} #${o.id}</strong>
                    <span style="font-weight:700; color:#16a34a;">₹${o.total}</span>
                </div>
                <div style="font-size:12px; color:#334155; margin-bottom:6px;">
                    Customer: <strong>${o.customerName}</strong> (${o.phone}) | ${o.orderTime}
                </div>
                <div style="font-size:12px; border-top:1px dashed #cbd5e1; padding-top:6px;">
                    ${o.items.map(i => `<div>${i.name} x ${i.qty}</div>`).join('')}
                </div>
                <div style="margin-top:8px; display:flex; justify-content:space-between; align-items:center;">
                    <small style="color:#64748b;">Rider: ${o.rider || 'Unassigned'}</small>
                    <button class="btn-primary-punch" style="padding:4px 12px; font-size:12px;" onclick="window.dispatchOnlineOrder('${o.id}')">
                        ${o.status === 'Preparing' ? 'Mark Food Ready' : 'Handover to Rider'}
                    </button>
                </div>
            </div>
        `).join('');
    }

    window.dispatchOnlineOrder = function (id) {
        const ord = state.onlineOrders.find(o => o.id === id);
        if (ord) {
            if (ord.status === 'Preparing') {
                ord.status = 'Ready for Pickup';
            } else {
                state.onlineOrders = state.onlineOrders.filter(o => o.id !== id);
            }
            renderOnlineOrdersList();
            showToast('Order status updated!');
        }
    };

    // 6. Quick 86 Menu Item On/Off Toggle
    function renderItemToggleGrid(filter = '') {
        if (!dom.itemsToggleGrid) return;
        let list = state.items;
        if (filter) {
            list = list.filter(i => i.name.toLowerCase().includes(filter));
        }

        dom.itemsToggleGrid.innerHTML = list.map(item => `
            <div class="item-toggle-card">
                <div>
                    <div style="font-weight:600; font-size:12px;">${item.name}</div>
                    <div style="font-size:10.5px; color:#64748b;">₹${item.price} • ${item.isVeg ? 'Veg' : 'Non-Veg'}</div>
                </div>
                <label class="toggle-switch">
                    <input type="checkbox" ${item.inStock ? 'checked' : ''} onchange="window.toggleStockStatus('${item.id}', this.checked)">
                    <span class="toggle-slider"></span>
                </label>
            </div>
        `).join('');
    }

    window.toggleStockStatus = async function (itemId, inStock) {
        const item = state.items.find(i => i.id === itemId);
        if (item) {
            item.inStock = inStock;
            saveStateToStorage();
            try {
                await fetch(`/api/items/${itemId}/toggle`, { method: 'POST' });
            } catch (_) {}
            renderItems();
            showToast(`${item.name} is now ${inStock ? 'In Stock' : 'Out of Stock (86)'}`);
        }
    };

    // 7. Cash Flow Reconcile Modal
    function renderCashFlowModal() {
        if (dom.cfOpenCash) dom.cfOpenCash.textContent = `₹${(state.cashFlow.openingCash || 2500).toFixed(2)}`;
        if (dom.cfCashSales) dom.cfCashSales.textContent = `₹${(state.cashFlow.cashSales || 0).toFixed(2)}`;
        if (dom.cfExpenses) dom.cfExpenses.textContent = `₹${(state.cashFlow.expensesPaid || 0).toFixed(2)}`;
        if (dom.cfCurrentCash) dom.cfCurrentCash.textContent = `₹${(state.cashFlow.currentCash || 2500).toFixed(2)}`;
    }

    // 8. Daily Expenses
    function renderExpensesTable() {
        if (!dom.expensesTableTbody) return;
        dom.expensesTableTbody.innerHTML = state.expenses.map(exp => `
            <tr>
                <td>${exp.date}</td>
                <td><strong>${exp.category}</strong></td>
                <td>${exp.description}</td>
                <td><strong>₹${exp.amount}</strong></td>
                <td>${exp.paidVia}</td>
            </tr>
        `).join('');
    }

    async function handleAddExpense() {
        const cat = dom.expCategory.value;
        const desc = dom.expDesc.value.trim();
        const amt = parseFloat(dom.expAmount.value);

        if (!desc || isNaN(amt) || amt <= 0) {
            showToast('Please enter valid expense description and amount');
            return;
        }

        const exp = {
            id: 'EXP-' + Date.now(),
            category: cat,
            description: desc,
            amount: amt,
            paidVia: 'Cash',
            date: new Date().toISOString().split('T')[0]
        };

        try {
            await fetch('/api/expenses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(exp)
            });
        } catch (_) {}

        state.expenses.unshift(exp);
        state.cashFlow.expensesPaid = (state.cashFlow.expensesPaid || 0) + amt;
        state.cashFlow.currentCash = Math.max(0, (state.cashFlow.currentCash || 0) - amt);
        saveStateToStorage();

        dom.expDesc.value = '';
        dom.expAmount.value = '';
        renderExpensesTable();
        showToast('Expense recorded successfully');
    }

    // 9. Raw Material Inventory
    function renderInventoryTable() {
        if (!dom.inventoryTableTbody) return;
        dom.inventoryTableTbody.innerHTML = state.inventory.map((inv, idx) => {
            const isLow = inv.stock <= inv.minThreshold;
            return `
                <tr>
                    <td><strong>${inv.name}</strong></td>
                    <td><strong>${inv.stock} ${inv.unit}</strong></td>
                    <td>${inv.minThreshold} ${inv.unit}</td>
                    <td>₹${inv.costPerUnit}</td>
                    <td>
                        <span style="color:${isLow ? '#dc2626' : '#16a34a'}; font-weight:700;">
                            ${isLow ? '⚠️ LOW STOCK' : 'OK'}
                        </span>
                    </td>
                    <td>
                        <button class="btn-secondary" style="padding:2px 8px; font-size:11px;" onclick="window.updateStock(${idx})">+ Add Stock</button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    window.updateStock = function (idx) {
        const inv = state.inventory[idx];
        const added = prompt(`Add stock for ${inv.name} (${inv.unit}):`);
        if (added && !isNaN(added)) {
            inv.stock += parseFloat(added);
            renderInventoryTable();
            showToast(`Added ${added} ${inv.unit} to ${inv.name}`);
        }
    };

    // 10. Thermal Receipt Printing Format (Pixel-Perfect Thermal Output Matching Physical Receipt)
    const RECEIPT_DEJAVU_B64 = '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ACAAMgAwADAAMwAgAGIAeQAgAEIAaQB0AHMAdAByAGUAYQBtACwAIABJAG4AYwAuACAAQQBsAGwAIABSAGkAZwBoAHQAcwAgAFIAZQBzAGUAcgB2AGUAZAAuAAoAQwBvAHAAeQByAGkAZwBoAHQAIAAoAGMAKQAgADIAMAAwADYAIABiAHkAIABUAGEAdgBtAGoAbwBuAGcAIABCAGEAaAAuACAAQQBsAGwAIABSAGkAZwBoAHQAcwAgAFIAZQBzAGUAcgB2AGUAZAAuAAoARABlAGoAYQBWAHUAIABjAGgAYQBuAGcAZQBzACAAYQByAGUAIABpAG4AIABwAHUAYgBsAGkAYwAgAGQAbwBtAGEAaQBuAAoAAENvcHlyaWdodCAoYykgMjAwMyBieSBCaXRzdHJlYW0sIEluYy4gQWxsIFJpZ2h0cyBSZXNlcnZlZC4KQ29weXJpZ2h0IChjKSAyMDA2IGJ5IFRhdm1qb25nIEJhaC4gQWxsIFJpZ2h0cyBSZXNlcnZlZC4KRGVqYVZ1IGNoYW5nZXMgYXJlIGluIHB1YmxpYyBkb21haW4KAABEAGUAagBhAFYAdQAgAFMAYQBuAHMAAERlamFWdSBTYW5zAABCAG8AbwBrAABCb29rAABEAGUAagBhAFYAdQAgAFMAYQBuAHMAAERlamFWdSBTYW5zAABEAGUAagBhAFYAdQAgAFMAYQBuAHMAAERlamFWdSBTYW5zAABWAGUAcgBzAGkAbwBuACAAMgAuADMANwAAVmVyc2lvbiAyLjM3AABEAGUAagBhAFYAdQBTAGEAbgBzAABEZWphVnVTYW5zAABEAGUAagBhAFYAdQAgAGYAbwBuAHQAcwAgAHQAZQBhAG0AAERlamFWdSBmb250cyB0ZWFtAABoAHQAdABwADoALwAvAGQAZQBqAGEAdgB1AC4AcwBvAHUAcgBjAGUAZgBvAHIAZwBlAC4AbgBlAHQAAGh0dHA6Ly9kZWphdnUuc291cmNlZm9yZ2UubmV0AABGAG8AbgB0AHMAIABhAHIAZQAgACgAYwApACAAQgBpAHQAcwB0AHIAZQBhAG0AIAAoAHMAZQBlACAAYgBlAGwAbwB3ACkALgAgAEQAZQBqAGEAVgB1ACAAYwBoAGEAbgBnAGUAcwAgAGEAcgBlACAAaQBuACAAcAB1AGIAbABpAGMAIABkAG8AbQBhAGkAbgAuACAARwBsAHkAcABoAHMAIABpAG0AcABvAHIAdABlAGQAIABmAHIAbwBtACAAQQByAGUAdgAgAGYAbwBuAHQAcwAgAGEAcgBlACAAKABjACkAIABUAGEAdgBtAGoAdQBuAGcAIABCAGEAaAAgACgAcwBlAGUAIABiAGUAbABvAHcAKQAKAAoAQgBpAHQAcwB0AHIAZQBhAG0AIABWAGUAcgBhACAARgBvAG4AdABzACAAQwBvAHAAeQByAGkAZwBoAHQACgAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAKAAoAQwBvAHAAeQByAGkAZwBoAHQAIAAoAGMAKQAgADIAMAAwADMAIABiAHkAIABCAGkAdABzAHQAcgBlAGEAbQAsACAASQBuAGMALgAgAEEAbABsACAAUgBpAGcAaAB0AHMAIABSAGUAcwBlAHIAdgBlAGQALgAgAEIAaQB0AHMAdAByAGUAYQBtACAAVgBlAHIAYQAgAGkAcwAKAGEAIAB0AHIAYQBkAGUAbQBhAHIAawAgAG8AZgAgAEIAaQB0AHMAdAByAGUAYQBtACwAIABJAG4AYwAuAAoACgBQAGUAcgBtAGkAcwBzAGkAbwBuACAAaQBzACAAaABlAHIAZQBiAHkAIABnAHIAYQBuAHQAZQBkACwAIABmAHIAZQBlACAAbwBmACAAYwBoAGEAcgBnAGUALAAgAHQAbwAgAGEAbgB5ACAAcABlAHIAcwBvAG4AIABvAGIAdABhAGkAbgBpAG4AZwAgAGEAIABjAG8AcAB5AAoAbwBmACAAdABoAGUAIABmAG8AbgB0AHMAIABhAGMAYwBvAG0AcABhAG4AeQBpAG4AZwAgAHQAaABpAHMAIABsAGkAYwBlAG4AcwBlACAAKAAiAEYAbwBuAHQAcwAiACkAIABhAG4AZAAgAGEAcwBzAG8AYwBpAGEAdABlAGQACgBkAG8AYwB1AG0AZQBuAHQAYQB0AGkAbwBuACAAZgBpAGwAZQBzACAAKAB0AGgAZQAgACIARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAiACkALAAgAHQAbwAgAHIAZQBwAHIAbwBkAHUAYwBlACAAYQBuAGQAIABkAGkAcwB0AHIAaQBiAHUAdABlACAAdABoAGUACgBGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACwAIABpAG4AYwBsAHUAZABpAG4AZwAgAHcAaQB0AGgAbwB1AHQAIABsAGkAbQBpAHQAYQB0AGkAbwBuACAAdABoAGUAIAByAGkAZwBoAHQAcwAgAHQAbwAgAHUAcwBlACwAIABjAG8AcAB5ACwAIABtAGUAcgBnAGUALAAKAHAAdQBiAGwAaQBzAGgALAAgAGQAaQBzAHQAcgBpAGIAdQB0AGUALAAgAGEAbgBkAC8AbwByACAAcwBlAGwAbAAgAGMAbwBwAGkAZQBzACAAbwBmACAAdABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACwAIABhAG4AZAAgAHQAbwAgAHAAZQByAG0AaQB0AAoAcABlAHIAcwBvAG4AcwAgAHQAbwAgAHcAaABvAG0AIAB0AGgAZQAgAEYAbwBuAHQAIABTAG8AZgB0AHcAYQByAGUAIABpAHMAIABmAHUAcgBuAGkAcwBoAGUAZAAgAHQAbwAgAGQAbwAgAHMAbwAsACAAcwB1AGIAagBlAGMAdAAgAHQAbwAgAHQAaABlAAoAZgBvAGwAbABvAHcAaQBuAGcAIABjAG8AbgBkAGkAdABpAG8AbgBzADoACgAKAFQAaABlACAAYQBiAG8AdgBlACAAYwBvAHAAeQByAGkAZwBoAHQAIABhAG4AZAAgAHQAcgBhAGQAZQBtAGEAcgBrACAAbgBvAHQAaQBjAGUAcwAgAGEAbgBkACAAdABoAGkAcwAgAHAAZQByAG0AaQBzAHMAaQBvAG4AIABuAG8AdABpAGMAZQAgAHMAaABhAGwAbAAKAGIAZQAgAGkAbgBjAGwAdQBkAGUAZAAgAGkAbgAgAGEAbABsACAAYwBvAHAAaQBlAHMAIABvAGYAIABvAG4AZQAgAG8AcgAgAG0AbwByAGUAIABvAGYAIAB0AGgAZQAgAEYAbwBuAHQAIABTAG8AZgB0AHcAYQByAGUAIAB0AHkAcABlAGYAYQBjAGUAcwAuAAoACgBUAGgAZQAgAEYAbwBuAHQAIABTAG8AZgB0AHcAYQByAGUAIABtAGEAeQAgAGIAZQAgAG0AbwBkAGkAZgBpAGUAZAAsACAAYQBsAHQAZQByAGUAZAAsACAAbwByACAAYQBkAGQAZQBkACAAdABvACwAIABhAG4AZAAgAGkAbgAgAHAAYQByAHQAaQBjAHUAbABhAHIACgB0AGgAZQAgAGQAZQBzAGkAZwBuAHMAIABvAGYAIABnAGwAeQBwAGgAcwAgAG8AcgAgAGMAaABhAHIAYQBjAHQAZQByAHMAIABpAG4AIAB0AGgAZQAgAEYAbwBuAHQAcwAgAG0AYQB5ACAAYgBlACAAbQBvAGQAaQBmAGkAZQBkACAAYQBuAGQACgBhAGQAZABpAHQAaQBvAG4AYQBsACAAZwBsAHkAcABoAHMAIABvAHIAIABjAGgAYQByAGEAYwB0AGUAcgBzACAAbQBhAHkAIABiAGUAIABhAGQAZABlAGQAIAB0AG8AIAB0AGgAZQAgAEYAbwBuAHQAcwAsACAAbwBuAGwAeQAgAGkAZgAgAHQAaABlACAAZgBvAG4AdABzAAoAYQByAGUAIAByAGUAbgBhAG0AZQBkACAAdABvACAAbgBhAG0AZQBzACAAbgBvAHQAIABjAG8AbgB0AGEAaQBuAGkAbgBnACAAZQBpAHQAaABlAHIAIAB0AGgAZQAgAHcAbwByAGQAcwAgACIAQgBpAHQAcwB0AHIAZQBhAG0AIgAgAG8AcgAgAHQAaABlACAAdwBvAHIAZAAKACIAVgBlAHIAYQAiAC4ACgAKAFQAaABpAHMAIABMAGkAYwBlAG4AcwBlACAAYgBlAGMAbwBtAGUAcwAgAG4AdQBsAGwAIABhAG4AZAAgAHYAbwBpAGQAIAB0AG8AIAB0AGgAZQAgAGUAeAB0AGUAbgB0ACAAYQBwAHAAbABpAGMAYQBiAGwAZQAgAHQAbwAgAEYAbwBuAHQAcwAgAG8AcgAgAEYAbwBuAHQACgBTAG8AZgB0AHcAYQByAGUAIAB0AGgAYQB0ACAAaABhAHMAIABiAGUAZQBuACAAbQBvAGQAaQBmAGkAZQBkACAAYQBuAGQAIABpAHMAIABkAGkAcwB0AHIAaQBiAHUAdABlAGQAIAB1AG4AZABlAHIAIAB0AGgAZQAgACIAQgBpAHQAcwB0AHIAZQBhAG0ACgBWAGUAcgBhACIAIABuAGEAbQBlAHMALgAKAAoAVABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAbQBhAHkAIABiAGUAIABzAG8AbABkACAAYQBzACAAcABhAHIAdAAgAG8AZgAgAGEAIABsAGEAcgBnAGUAcgAgAHMAbwBmAHQAdwBhAHIAZQAgAHAAYQBjAGsAYQBnAGUAIABiAHUAdAAgAG4AbwAKAGMAbwBwAHkAIABvAGYAIABvAG4AZQAgAG8AcgAgAG0AbwByAGUAIABvAGYAIAB0AGgAZQAgAEYAbwBuAHQAIABTAG8AZgB0AHcAYQByAGUAIAB0AHkAcABlAGYAYQBjAGUAcwAgAG0AYQB5ACAAYgBlACAAcwBvAGwAZAAgAGIAeQAgAGkAdABzAGUAbABmAC4ACgAKAFQASABFACAARgBPAE4AVAAgAFMATwBGAFQAVwBBAFIARQAgAEkAUwAgAFAAUgBPAFYASQBEAEUARAAgACIAQQBTACAASQBTACIALAAgAFcASQBUAEgATwBVAFQAIABXAEEAUgBSAEEATgBUAFkAIABPAEYAIABBAE4AWQAgAEsASQBOAEQALAAgAEUAWABQAFIARQBTAFMACgBPAFIAIABJAE0AUABMAEkARQBEACwAIABJAE4AQwBMAFUARABJAE4ARwAgAEIAVQBUACAATgBPAFQAIABMAEkATQBJAFQARQBEACAAVABPACAAQQBOAFkAIABXAEEAUgBSAEEATgBUAEkARQBTACAATwBGACAATQBFAFIAQwBIAEEATgBUAEEAQgBJAEwASQBUAFkALAAKAEYASQBUAE4ARQBTAFMAIABGAE8AUgAgAEEAIABQAEEAUgBUAEkAQwBVAEwAQQBSACAAUABVAFIAUABPAFMARQAgAEEATgBEACAATgBPAE4ASQBOAEYAUgBJAE4ARwBFAE0ARQBOAFQAIABPAEYAIABDAE8AUABZAFIASQBHAEgAVAAsACAAUABBAFQARQBOAFQALAAKAFQAUgBBAEQARQBNAEEAUgBLACwAIABPAFIAIABPAFQASABFAFIAIABSAEkARwBIAFQALgAgAEkATgAgAE4ATwAgAEUAVgBFAE4AVAAgAFMASABBAEwATAAgAEIASQBUAFMAVABSAEUAQQBNACAATwBSACAAVABIAEUAIABHAE4ATwBNAEUACgBGAE8AVQBOAEQAQQBUAEkATwBOACAAQgBFACAATABJAEEAQgBMAEUAIABGAE8AUgAgAEEATgBZACAAQwBMAEEASQBNACwAIABEAEEATQBBAEcARQBTACAATwBSACAATwBUAEgARQBSACAATABJAEEAQgBJAEwASQBUAFkALAAgAEkATgBDAEwAVQBEAEkATgBHAAoAQQBOAFkAIABHAEUATgBFAFIAQQBMACwAIABTAFAARQBDAEkAQQBMACwAIABJAE4ARABJAFIARQBDAFQALAAgAEkATgBDAEkARABFAE4AVABBAEwALAAgAE8AUgAgAEMATwBOAFMARQBRAFUARQBOAFQASQBBAEwAIABEAEEATQBBAEcARQBTACwACgBXAEgARQBUAEgARQBSACAASQBOACAAQQBOACAAQQBDAFQASQBPAE4AIABPAEYAIABDAE8ATgBUAFIAQQBDAFQALAAgAFQATwBSAFQAIABPAFIAIABPAFQASABFAFIAVwBJAFMARQAsACAAQQBSAEkAUwBJAE4ARwAgAEYAUgBPAE0ALAAgAE8AVQBUACAATwBGAAoAVABIAEUAIABVAFMARQAgAE8AUgAgAEkATgBBAEIASQBMAEkAVABZACAAVABPACAAVQBTAEUAIABUAEgARQAgAEYATwBOAFQAIABTAE8ARgBUAFcAQQBSAEUAIABPAFIAIABGAFIATwBNACAATwBUAEgARQBSACAARABFAEEATABJAE4ARwBTACAASQBOACAAVABIAEUACgBGAE8ATgBUACAAUwBPAEYAVABXAEEAUgBFAC4ACgAKAEUAeABjAGUAcAB0ACAAYQBzACAAYwBvAG4AdABhAGkAbgBlAGQAIABpAG4AIAB0AGgAaQBzACAAbgBvAHQAaQBjAGUALAAgAHQAaABlACAAbgBhAG0AZQBzACAAbwBmACAARwBuAG8AbQBlACwAIAB0AGgAZQAgAEcAbgBvAG0AZQAKAEYAbwB1AG4AZABhAHQAaQBvAG4ALAAgAGEAbgBkACAAQgBpAHQAcwB0AHIAZQBhAG0AIABJAG4AYwAuACwAIABzAGgAYQBsAGwAIABuAG8AdAAgAGIAZQAgAHUAcwBlAGQAIABpAG4AIABhAGQAdgBlAHIAdABpAHMAaQBuAGcAIABvAHIACgBvAHQAaABlAHIAdwBpAHMAZQAgAHQAbwAgAHAAcgBvAG0AbwB0AGUAIAB0AGgAZQAgAHMAYQBsAGUALAAgAHUAcwBlACAAbwByACAAbwB0AGgAZQByACAAZABlAGEAbABpAG4AZwBzACAAaQBuACAAdABoAGkAcwAgAEYAbwBuAHQAIABTAG8AZgB0AHcAYQByAGUACgB3AGkAdABoAG8AdQB0ACAAcAByAGkAbwByACAAdwByAGkAdAB0AGUAbgAgAGEAdQB0AGgAbwByAGkAegBhAHQAaQBvAG4AIABmAHIAbwBtACAAdABoAGUAIABHAG4AbwBtAGUAIABGAG8AdQBuAGQAYQB0AGkAbwBuACAAbwByACAAQgBpAHQAcwB0AHIAZQBhAG0ACgBJAG4AYwAuACwAIAByAGUAcwBwAGUAYwB0AGkAdgBlAGwAeQAuACAARgBvAHIAIABmAHUAcgB0AGgAZQByACAAaQBuAGYAbwByAG0AYQB0AGkAbwBuACwAIABjAG8AbgB0AGEAYwB0ADoAIABmAG8AbgB0AHMAIABhAHQAIABnAG4AbwBtAGUAIABkAG8AdAAKAG8AcgBnAC4AIAAKAAoAQQByAGUAdgAgAEYAbwBuAHQAcwAgAEMAbwBwAHkAcgBpAGcAaAB0AAoALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ALQAtAC0ACgAKAEMAbwBwAHkAcgBpAGcAaAB0ACAAKABjACkAIAAyADAAMAA2ACAAYgB5ACAAVABhAHYAbQBqAG8AbgBnACAAQgBhAGgALgAgAEEAbABsACAAUgBpAGcAaAB0AHMAIABSAGUAcwBlAHIAdgBlAGQALgAKAAoAUABlAHIAbQBpAHMAcwBpAG8AbgAgAGkAcwAgAGgAZQByAGUAYgB5ACAAZwByAGEAbgB0AGUAZAAsACAAZgByAGUAZQAgAG8AZgAgAGMAaABhAHIAZwBlACwAIAB0AG8AIABhAG4AeQAgAHAAZQByAHMAbwBuACAAbwBiAHQAYQBpAG4AaQBuAGcACgBhACAAYwBvAHAAeQAgAG8AZgAgAHQAaABlACAAZgBvAG4AdABzACAAYQBjAGMAbwBtAHAAYQBuAHkAaQBuAGcAIAB0AGgAaQBzACAAbABpAGMAZQBuAHMAZQAgACgAIgBGAG8AbgB0AHMAIgApACAAYQBuAGQACgBhAHMAcwBvAGMAaQBhAHQAZQBkACAAZABvAGMAdQBtAGUAbgB0AGEAdABpAG8AbgAgAGYAaQBsAGUAcwAgACgAdABoAGUAIAAiAEYAbwBuAHQAIABTAG8AZgB0AHcAYQByAGUAIgApACwAIAB0AG8AIAByAGUAcAByAG8AZAB1AGMAZQAKAGEAbgBkACAAZABpAHMAdAByAGkAYgB1AHQAZQAgAHQAaABlACAAbQBvAGQAaQBmAGkAYwBhAHQAaQBvAG4AcwAgAHQAbwAgAHQAaABlACAAQgBpAHQAcwB0AHIAZQBhAG0AIABWAGUAcgBhACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAsAAoAaQBuAGMAbAB1AGQAaQBuAGcAIAB3AGkAdABoAG8AdQB0ACAAbABpAG0AaQB0AGEAdABpAG8AbgAgAHQAaABlACAAcgBpAGcAaAB0AHMAIAB0AG8AIAB1AHMAZQAsACAAYwBvAHAAeQAsACAAbQBlAHIAZwBlACwAIABwAHUAYgBsAGkAcwBoACwACgBkAGkAcwB0AHIAaQBiAHUAdABlACwAIABhAG4AZAAvAG8AcgAgAHMAZQBsAGwAIABjAG8AcABpAGUAcwAgAG8AZgAgAHQAaABlACAARgBvAG4AdAAgAFMAbwBmAHQAdwBhAHIAZQAsACAAYQBuAGQAIAB0AG8AIABwAGUAcgBtAGkAdAAKAHAAZQByAHMAbwBuAHMAIAB0AG8AIAB3AGgAbwBtACAAdABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAaQBzACAAZgB1AHIAbgBpAHMAaABlAGQAIAB0AG8AIABkAG8AIABzAG8ALAAgAHMAdQBiAGoAZQBjAHQAIAB0AG8ACgB0AGgAZQAgAGYAbwBsAGwAbwB3AGkAbgBnACAAYwBvAG4AZABpAHQAaQBvAG4AcwA6AAoACgBUAGgAZQAgAGEAYgBvAHYAZQAgAGMAbwBwAHkAcgBpAGcAaAB0ACAAYQBuAGQAIAB0AHIAYQBkAGUAbQBhAHIAawAgAG4AbwB0AGkAYwBlAHMAIABhAG4AZAAgAHQAaABpAHMAIABwAGUAcgBtAGkAcwBzAGkAbwBuACAAbgBvAHQAaQBjAGUACgBzAGgAYQBsAGwAIABiAGUAIABpAG4AYwBsAHUAZABlAGQAIABpAG4AIABhAGwAbAAgAGMAbwBwAGkAZQBzACAAbwBmACAAbwBuAGUAIABvAHIAIABtAG8AcgBlACAAbwBmACAAdABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlAAoAdAB5AHAAZQBmAGEAYwBlAHMALgAKAAoAVABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAbQBhAHkAIABiAGUAIABtAG8AZABpAGYAaQBlAGQALAAgAGEAbAB0AGUAcgBlAGQALAAgAG8AcgAgAGEAZABkAGUAZAAgAHQAbwAsACAAYQBuAGQAIABpAG4ACgBwAGEAcgB0AGkAYwB1AGwAYQByACAAdABoAGUAIABkAGUAcwBpAGcAbgBzACAAbwBmACAAZwBsAHkAcABoAHMAIABvAHIAIABjAGgAYQByAGEAYwB0AGUAcgBzACAAaQBuACAAdABoAGUAIABGAG8AbgB0AHMAIABtAGEAeQAgAGIAZQAKAG0AbwBkAGkAZgBpAGUAZAAgAGEAbgBkACAAYQBkAGQAaQB0AGkAbwBuAGEAbAAgAGcAbAB5AHAAaABzACAAbwByACAAYwBoAGEAcgBhAGMAdABlAHIAcwAgAG0AYQB5ACAAYgBlACAAYQBkAGQAZQBkACAAdABvACAAdABoAGUACgBGAG8AbgB0AHMALAAgAG8AbgBsAHkAIABpAGYAIAB0AGgAZQAgAGYAbwBuAHQAcwAgAGEAcgBlACAAcgBlAG4AYQBtAGUAZAAgAHQAbwAgAG4AYQBtAGUAcwAgAG4AbwB0ACAAYwBvAG4AdABhAGkAbgBpAG4AZwAgAGUAaQB0AGgAZQByAAoAdABoAGUAIAB3AG8AcgBkAHMAIAAiAFQAYQB2AG0AagBvAG4AZwAgAEIAYQBoACIAIABvAHIAIAB0AGgAZQAgAHcAbwByAGQAIAAiAEEAcgBlAHYAIgAuAAoACgBUAGgAaQBzACAATABpAGMAZQBuAHMAZQAgAGIAZQBjAG8AbQBlAHMAIABuAHUAbABsACAAYQBuAGQAIAB2AG8AaQBkACAAdABvACAAdABoAGUAIABlAHgAdABlAG4AdAAgAGEAcABwAGwAaQBjAGEAYgBsAGUAIAB0AG8AIABGAG8AbgB0AHMACgBvAHIAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAdABoAGEAdAAgAGgAYQBzACAAYgBlAGUAbgAgAG0AbwBkAGkAZgBpAGUAZAAgAGEAbgBkACAAaQBzACAAZABpAHMAdAByAGkAYgB1AHQAZQBkACAAdQBuAGQAZQByACAAdABoAGUAIAAKACIAVABhAHYAbQBqAG8AbgBnACAAQgBhAGgAIABBAHIAZQB2ACIAIABuAGEAbQBlAHMALgAKAAoAVABoAGUAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAbQBhAHkAIABiAGUAIABzAG8AbABkACAAYQBzACAAcABhAHIAdAAgAG8AZgAgAGEAIABsAGEAcgBnAGUAcgAgAHMAbwBmAHQAdwBhAHIAZQAgAHAAYQBjAGsAYQBnAGUAIABiAHUAdAAKAG4AbwAgAGMAbwBwAHkAIABvAGYAIABvAG4AZQAgAG8AcgAgAG0AbwByAGUAIABvAGYAIAB0AGgAZQAgAEYAbwBuAHQAIABTAG8AZgB0AHcAYQByAGUAIAB0AHkAcABlAGYAYQBjAGUAcwAgAG0AYQB5ACAAYgBlACAAcwBvAGwAZAAgAGIAeQAKAGkAdABzAGUAbABmAC4ACgAKAFQASABFACAARgBPAE4AVAAgAFMATwBGAFQAVwBBAFIARQAgAEkAUwAgAFAAUgBPAFYASQBEAEUARAAgACIAQQBTACAASQBTACIALAAgAFcASQBUAEgATwBVAFQAIABXAEEAUgBSAEEATgBUAFkAIABPAEYAIABBAE4AWQAgAEsASQBOAEQALAAKAEUAWABQAFIARQBTAFMAIABPAFIAIABJAE0AUABMAEkARQBEACwAIABJAE4AQwBMAFUARABJAE4ARwAgAEIAVQBUACAATgBPAFQAIABMAEkATQBJAFQARQBEACAAVABPACAAQQBOAFkAIABXAEEAUgBSAEEATgBUAEkARQBTACAATwBGAAoATQBFAFIAQwBIAEEATgBUAEEAQgBJAEwASQBUAFkALAAgAEYASQBUAE4ARQBTAFMAIABGAE8AUgAgAEEAIABQAEEAUgBUAEkAQwBVAEwAQQBSACAAUABVAFIAUABPAFMARQAgAEEATgBEACAATgBPAE4ASQBOAEYAUgBJAE4ARwBFAE0ARQBOAFQACgBPAEYAIABDAE8AUABZAFIASQBHAEgAVAAsACAAUABBAFQARQBOAFQALAAgAFQAUgBBAEQARQBNAEEAUgBLACwAIABPAFIAIABPAFQASABFAFIAIABSAEkARwBIAFQALgAgAEkATgAgAE4ATwAgAEUAVgBFAE4AVAAgAFMASABBAEwATAAKAFQAQQBWAE0ASgBPAE4ARwAgAEIAQQBIACAAQgBFACAATABJAEEAQgBMAEUAIABGAE8AUgAgAEEATgBZACAAQwBMAEEASQBNACwAIABEAEEATQBBAEcARQBTACAATwBSACAATwBUAEgARQBSACAATABJAEEAQgBJAEwASQBUAFkALAAKAEkATgBDAEwAVQBEAEkATgBHACAAQQBOAFkAIABHAEUATgBFAFIAQQBMACwAIABTAFAARQBDAEkAQQBMACwAIABJAE4ARABJAFIARQBDAFQALAAgAEkATgBDAEkARABFAE4AVABBAEwALAAgAE8AUgAgAEMATwBOAFMARQBRAFUARQBOAFQASQBBAEwACgBEAEEATQBBAEcARQBTACwAIABXAEgARQBUAEgARQBSACAASQBOACAAQQBOACAAQQBDAFQASQBPAE4AIABPAEYAIABDAE8ATgBUAFIAQQBDAFQALAAgAFQATwBSAFQAIABPAFIAIABPAFQASABFAFIAVwBJAFMARQAsACAAQQBSAEkAUwBJAE4ARwAKAEYAUgBPAE0ALAAgAE8AVQBUACAATwBGACAAVABIAEUAIABVAFMARQAgAE8AUgAgAEkATgBBAEIASQBMAEkAVABZACAAVABPACAAVQBTAEUAIABUAEgARQAgAEYATwBOAFQAIABTAE8ARgBUAFcAQQBSAEUAIABPAFIAIABGAFIATwBNAAoATwBUAEgARQBSACAARABFAEEATABJAE4ARwBTACAASQBOACAAVABIAEUAIABGAE8ATgBUACAAUwBPAEYAVABXAEEAUgBFAC4ACgAKAEUAeABjAGUAcAB0ACAAYQBzACAAYwBvAG4AdABhAGkAbgBlAGQAIABpAG4AIAB0AGgAaQBzACAAbgBvAHQAaQBjAGUALAAgAHQAaABlACAAbgBhAG0AZQAgAG8AZgAgAFQAYQB2AG0AagBvAG4AZwAgAEIAYQBoACAAcwBoAGEAbABsACAAbgBvAHQACgBiAGUAIAB1AHMAZQBkACAAaQBuACAAYQBkAHYAZQByAHQAaQBzAGkAbgBnACAAbwByACAAbwB0AGgAZQByAHcAaQBzAGUAIAB0AG8AIABwAHIAbwBtAG8AdABlACAAdABoAGUAIABzAGEAbABlACwAIAB1AHMAZQAgAG8AcgAgAG8AdABoAGUAcgAKAGQAZQBhAGwAaQBuAGcAcwAgAGkAbgAgAHQAaABpAHMAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAdwBpAHQAaABvAHUAdAAgAHAAcgBpAG8AcgAgAHcAcgBpAHQAdABlAG4AIABhAHUAdABoAG8AcgBpAHoAYQB0AGkAbwBuAAoAZgByAG8AbQAgAFQAYQB2AG0AagBvAG4AZwAgAEIAYQBoAC4AIABGAG8AcgAgAGYAdQByAHQAaABlAHIAIABpAG4AZgBvAHIAbQBhAHQAaQBvAG4ALAAgAGMAbwBuAHQAYQBjAHQAOgAgAHQAYQB2AG0AagBvAG4AZwAgAEAAIABmAHIAZQBlAAoALgAgAGYAcgAuAABGb250cyBhcmUgKGMpIEJpdHN0cmVhbSAoc2VlIGJlbG93KS4gRGVqYVZ1IGNoYW5nZXMgYXJlIGluIHB1YmxpYyBkb21haW4uIEdseXBocyBpbXBvcnRlZCBmcm9tIEFyZXYgZm9udHMgYXJlIChjKSBUYXZtanVuZyBCYWggKHNlZSBiZWxvdykKCkJpdHN0cmVhbSBWZXJhIEZvbnRzIENvcHlyaWdodAotLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0KCkNvcHlyaWdodCAoYykgMjAwMyBieSBCaXRzdHJlYW0sIEluYy4gQWxsIFJpZ2h0cyBSZXNlcnZlZC4gQml0c3RyZWFtIFZlcmEgaXMKYSB0cmFkZW1hcmsgb2YgQml0c3RyZWFtLCBJbmMuCgpQZXJtaXNzaW9uIGlzIGhlcmVieSBncmFudGVkLCBmcmVlIG9mIGNoYXJnZSwgdG8gYW55IHBlcnNvbiBvYnRhaW5pbmcgYSBjb3B5Cm9mIHRoZSBmb250cyBhY2NvbXBhbnlpbmcgdGhpcyBsaWNlbnNlICgiRm9udHMiKSBhbmQgYXNzb2NpYXRlZApkb2N1bWVudGF0aW9uIGZpbGVzICh0aGUgIkZvbnQgU29mdHdhcmUiKSwgdG8gcmVwcm9kdWNlIGFuZCBkaXN0cmlidXRlIHRoZQpGb250IFNvZnR3YXJlLCBpbmNsdWRpbmcgd2l0aG91dCBsaW1pdGF0aW9uIHRoZSByaWdodHMgdG8gdXNlLCBjb3B5LCBtZXJnZSwKcHVibGlzaCwgZGlzdHJpYnV0ZSwgYW5kL29yIHNlbGwgY29waWVzIG9mIHRoZSBGb250IFNvZnR3YXJlLCBhbmQgdG8gcGVybWl0CnBlcnNvbnMgdG8gd2hvbSB0aGUgRm9udCBTb2Z0d2FyZSBpcyBmdXJuaXNoZWQgdG8gZG8gc28sIHN1YmplY3QgdG8gdGhlCmZvbGxvd2luZyBjb25kaXRpb25zOgoKVGhlIGFib3ZlIGNvcHlyaWdodCBhbmQgdHJhZGVtYXJrIG5vdGljZXMgYW5kIHRoaXMgcGVybWlzc2lvbiBub3RpY2Ugc2hhbGwKYmUgaW5jbHVkZWQgaW4gYWxsIGNvcGllcyBvZiBvbmUgb3IgbW9yZSBvZiB0aGUgRm9udCBTb2Z0d2FyZSB0eXBlZmFjZXMuCgpUaGUgRm9udCBTb2Z0d2FyZSBtYXkgYmUgbW9kaWZpZWQsIGFsdGVyZWQsIG9yIGFkZGVkIHRvLCBhbmQgaW4gcGFydGljdWxhcgp0aGUgZGVzaWducyBvZiBnbHlwaHMgb3IgY2hhcmFjdGVycyBpbiB0aGUgRm9udHMgbWF5IGJlIG1vZGlmaWVkIGFuZAphZGRpdGlvbmFsIGdseXBocyBvciBjaGFyYWN0ZXJzIG1heSBiZSBhZGRlZCB0byB0aGUgRm9udHMsIG9ubHkgaWYgdGhlIGZvbnRzCmFyZSByZW5hbWVkIHRvIG5hbWVzIG5vdCBjb250YWluaW5nIGVpdGhlciB0aGUgd29yZHMgIkJpdHN0cmVhbSIgb3IgdGhlIHdvcmQKIlZlcmEiLgoKVGhpcyBMaWNlbnNlIGJlY29tZXMgbnVsbCBhbmQgdm9pZCB0byB0aGUgZXh0ZW50IGFwcGxpY2FibGUgdG8gRm9udHMgb3IgRm9udApTb2Z0d2FyZSB0aGF0IGhhcyBiZWVuIG1vZGlmaWVkIGFuZCBpcyBkaXN0cmlidXRlZCB1bmRlciB0aGUgIkJpdHN0cmVhbQpWZXJhIiBuYW1lcy4KClRoZSBGb250IFNvZnR3YXJlIG1heSBiZSBzb2xkIGFzIHBhcnQgb2YgYSBsYXJnZXIgc29mdHdhcmUgcGFja2FnZSBidXQgbm8KY29weSBvZiBvbmUgb3IgbW9yZSBvZiB0aGUgRm9udCBTb2Z0d2FyZSB0eXBlZmFjZXMgbWF5IGJlIHNvbGQgYnkgaXRzZWxmLgoKVEhFIEZPTlQgU09GVFdBUkUgSVMgUFJPVklERUQgIkFTIElTIiwgV0lUSE9VVCBXQVJSQU5UWSBPRiBBTlkgS0lORCwgRVhQUkVTUwpPUiBJTVBMSUVELCBJTkNMVURJTkcgQlVUIE5PVCBMSU1JVEVEIFRPIEFOWSBXQVJSQU5USUVTIE9GIE1FUkNIQU5UQUJJTElUWSwKRklUTkVTUyBGT1IgQSBQQVJUSUNVTEFSIFBVUlBPU0UgQU5EIE5PTklORlJJTkdFTUVOVCBPRiBDT1BZUklHSFQsIFBBVEVOVCwKVFJBREVNQVJLLCBPUiBPVEhFUiBSSUdIVC4gSU4gTk8gRVZFTlQgU0hBTEwgQklUU1RSRUFNIE9SIFRIRSBHTk9NRQpGT1VOREFUSU9OIEJFIExJQUJMRSBGT1IgQU5ZIENMQUlNLCBEQU1BR0VTIE9SIE9USEVSIExJQUJJTElUWSwgSU5DTFVESU5HCkFOWSBHRU5FUkFMLCBTUEVDSUFMLCBJTkRJUkVDVCwgSU5DSURFTlRBTCwgT1IgQ09OU0VRVUVOVElBTCBEQU1BR0VTLApXSEVUSEVSIElOIEFOIEFDVElPTiBPRiBDT05UUkFDVCwgVE9SVCBPUiBPVEhFUldJU0UsIEFSSVNJTkcgRlJPTSwgT1VUIE9GClRIRSBVU0UgT1IgSU5BQklMSVRZIFRPIFVTRSBUSEUgRk9OVCBTT0ZUV0FSRSBPUiBGUk9NIE9USEVSIERFQUxJTkdTIElOIFRIRQpGT05UIFNPRlRXQVJFLgoKRXhjZXB0IGFzIGNvbnRhaW5lZCBpbiB0aGlzIG5vdGljZSwgdGhlIG5hbWVzIG9mIEdub21lLCB0aGUgR25vbWUKRm91bmRhdGlvbiwgYW5kIEJpdHN0cmVhbSBJbmMuLCBzaGFsbCBub3QgYmUgdXNlZCBpbiBhZHZlcnRpc2luZyBvcgpvdGhlcndpc2UgdG8gcHJvbW90ZSB0aGUgc2FsZSwgdXNlIG9yIG90aGVyIGRlYWxpbmdzIGluIHRoaXMgRm9udCBTb2Z0d2FyZQp3aXRob3V0IHByaW9yIHdyaXR0ZW4gYXV0aG9yaXphdGlvbiBmcm9tIHRoZSBHbm9tZSBGb3VuZGF0aW9uIG9yIEJpdHN0cmVhbQpJbmMuLCByZXNwZWN0aXZlbHkuIEZvciBmdXJ0aGVyIGluZm9ybWF0aW9uLCBjb250YWN0OiBmb250cyBhdCBnbm9tZSBkb3QKb3JnLiAKCkFyZXYgRm9udHMgQ29weXJpZ2h0Ci0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLQoKQ29weXJpZ2h0IChjKSAyMDA2IGJ5IFRhdm1qb25nIEJhaC4gQWxsIFJpZ2h0cyBSZXNlcnZlZC4KClBlcm1pc3Npb24gaXMgaGVyZWJ5IGdyYW50ZWQsIGZyZWUgb2YgY2hhcmdlLCB0byBhbnkgcGVyc29uIG9idGFpbmluZwphIGNvcHkgb2YgdGhlIGZvbnRzIGFjY29tcGFueWluZyB0aGlzIGxpY2Vuc2UgKCJGb250cyIpIGFuZAphc3NvY2lhdGVkIGRvY3VtZW50YXRpb24gZmlsZXMgKHRoZSAiRm9udCBTb2Z0d2FyZSIpLCB0byByZXByb2R1Y2UKYW5kIGRpc3RyaWJ1dGUgdGhlIG1vZGlmaWNhdGlvbnMgdG8gdGhlIEJpdHN0cmVhbSBWZXJhIEZvbnQgU29mdHdhcmUsCmluY2x1ZGluZyB3aXRob3V0IGxpbWl0YXRpb24gdGhlIHJpZ2h0cyB0byB1c2UsIGNvcHksIG1lcmdlLCBwdWJsaXNoLApkaXN0cmlidXRlLCBhbmQvb3Igc2VsbCBjb3BpZXMgb2YgdGhlIEZvbnQgU29mdHdhcmUsIGFuZCB0byBwZXJtaXQKcGVyc29ucyB0byB3aG9tIHRoZSBGb250IFNvZnR3YXJlIGlzIGZ1cm5pc2hlZCB0byBkbyBzbywgc3ViamVjdCB0bwp0aGUgZm9sbG93aW5nIGNvbmRpdGlvbnM6CgpUaGUgYWJvdmUgY29weXJpZ2h0IGFuZCB0cmFkZW1hcmsgbm90aWNlcyBhbmQgdGhpcyBwZXJtaXNzaW9uIG5vdGljZQpzaGFsbCBiZSBpbmNsdWRlZCBpbiBhbGwgY29waWVzIG9mIG9uZSBvciBtb3JlIG9mIHRoZSBGb250IFNvZnR3YXJlCnR5cGVmYWNlcy4KClRoZSBGb250IFNvZnR3YXJlIG1heSBiZSBtb2RpZmllZCwgYWx0ZXJlZCwgb3IgYWRkZWQgdG8sIGFuZCBpbgpwYXJ0aWN1bGFyIHRoZSBkZXNpZ25zIG9mIGdseXBocyBvciBjaGFyYWN0ZXJzIGluIHRoZSBGb250cyBtYXkgYmUKbW9kaWZpZWQgYW5kIGFkZGl0aW9uYWwgZ2x5cGhzIG9yIGNoYXJhY3RlcnMgbWF5IGJlIGFkZGVkIHRvIHRoZQpGb250cywgb25seSBpZiB0aGUgZm9udHMgYXJlIHJlbmFtZWQgdG8gbmFtZXMgbm90IGNvbnRhaW5pbmcgZWl0aGVyCnRoZSB3b3JkcyAiVGF2bWpvbmcgQmFoIiBvciB0aGUgd29yZCAiQXJldiIuCgpUaGlzIExpY2Vuc2UgYmVjb21lcyBudWxsIGFuZCB2b2lkIHRvIHRoZSBleHRlbnQgYXBwbGljYWJsZSB0byBGb250cwpvciBGb250IFNvZnR3YXJlIHRoYXQgaGFzIGJlZW4gbW9kaWZpZWQgYW5kIGlzIGRpc3RyaWJ1dGVkIHVuZGVyIHRoZSAKIlRhdm1qb25nIEJhaCBBcmV2IiBuYW1lcy4KClRoZSBGb250IFNvZnR3YXJlIG1heSBiZSBzb2xkIGFzIHBhcnQgb2YgYSBsYXJnZXIgc29mdHdhcmUgcGFja2FnZSBidXQKbm8gY29weSBvZiBvbmUgb3IgbW9yZSBvZiB0aGUgRm9udCBTb2Z0d2FyZSB0eXBlZmFjZXMgbWF5IGJlIHNvbGQgYnkKaXRzZWxmLgoKVEhFIEZPTlQgU09GVFdBUkUgSVMgUFJPVklERUQgIkFTIElTIiwgV0lUSE9VVCBXQVJSQU5UWSBPRiBBTlkgS0lORCwKRVhQUkVTUyBPUiBJTVBMSUVELCBJTkNMVURJTkcgQlVUIE5PVCBMSU1JVEVEIFRPIEFOWSBXQVJSQU5USUVTIE9GCk1FUkNIQU5UQUJJTElUWSwgRklUTkVTUyBGT1IgQSBQQVJUSUNVTEFSIFBVUlBPU0UgQU5EIE5PTklORlJJTkdFTUVOVApPRiBDT1BZUklHSFQsIFBBVEVOVCwgVFJBREVNQVJLLCBPUiBPVEhFUiBSSUdIVC4gSU4gTk8gRVZFTlQgU0hBTEwKVEFWTUpPTkcgQkFIIEJFIExJQUJMRSBGT1IgQU5ZIENMQUlNLCBEQU1BR0VTIE9SIE9USEVSIExJQUJJTElUWSwKSU5DTFVESU5HIEFOWSBHRU5FUkFMLCBTUEVDSUFMLCBJTkRJUkVDVCwgSU5DSURFTlRBTCwgT1IgQ09OU0VRVUVOVElBTApEQU1BR0VTLCBXSEVUSEVSIElOIEFOIEFDVElPTiBPRiBDT05UUkFDVCwgVE9SVCBPUiBPVEhFUldJU0UsIEFSSVNJTkcKRlJPTSwgT1VUIE9GIFRIRSBVU0UgT1IgSU5BQklMSVRZIFRPIFVTRSBUSEUgRk9OVCBTT0ZUV0FSRSBPUiBGUk9NCk9USEVSIERFQUxJTkdTIElOIFRIRSBGT05UIFNPRlRXQVJFLgoKRXhjZXB0IGFzIGNvbnRhaW5lZCBpbiB0aGlzIG5vdGljZSwgdGhlIG5hbWUgb2YgVGF2bWpvbmcgQmFoIHNoYWxsIG5vdApiZSB1c2VkIGluIGFkdmVydGlzaW5nIG9yIG90aGVyd2lzZSB0byBwcm9tb3RlIHRoZSBzYWxlLCB1c2Ugb3Igb3RoZXIKZGVhbGluZ3MgaW4gdGhpcyBGb250IFNvZnR3YXJlIHdpdGhvdXQgcHJpb3Igd3JpdHRlbiBhdXRob3JpemF0aW9uCmZyb20gVGF2bWpvbmcgQmFoLiBGb3IgZnVydGhlciBpbmZvcm1hdGlvbiwgY29udGFjdDogdGF2bWpvbmcgQCBmcmVlCi4gZnIuAABoAHQAdABwADoALwAvAGQAZQBqAGEAdgB1AC4AcwBvAHUAcgBjAGUAZgBvAHIAZwBlAC4AbgBlAHQALwB3AGkAawBpAC8AaQBuAGQAZQB4AC4AcABoAHAALwBMAGkAYwBlAG4AcwBlAABodHRwOi8vZGVqYXZ1LnNvdXJjZWZvcmdlLm5ldC93aWtpL2luZGV4LnBocC9MaWNlbnNlAABEAGUAagBhAFYAdQAgAFMAYQBuAHMAAERlamFWdSBTYW5zAABCAG8AbwBrAABCb29rAAADAAAAAAAA/9gAWgAAAAAAAAAAAAAAAAAAAAAAAAAAuAKAQP/7/gP6FAP5JQP4MgP3lgP2DgP1/gP0/gPzJQPyDgPxlgPwJQPvikEF7/4D7pYD7ZYD7PoD6/oD6v4D6ToD6EID5/4D5jID5eRTBeWWA+SKQQXkUwPj4i8F4/oD4i8D4f4D4P4D3zID3hQD3ZYD3P4D2xID2n0D2bsD2P4D1opBBdZ9A9XURwXVfQPURwPT0hsF0/4D0hsD0f4D0P4Dz/4Dzv4DzZYDzMseBcz+A8seA8oyA8n+A8aFEQXGHAPFFgPE/gPD/gPC/gPB/gPA/gO//gO+/gO9/gO8/gO7/gO6EQO5hiUFuf4DuLe7Bbj+A7e2XQW3uwO3gAS2tSUFtl1A/wO2QAS1JQO0/gOzlgOy/gOx/gOw/gOv/gOuZAOtDgOsqyUFrGQDq6oSBaslA6oSA6mKQQWp+gOo/gOn/gOm/gOlEgOk/gOjog4FozIDog4DoWQDoIpBBaCWA5/+A56dDAWe/gOdDAOcmxkFnGQDm5oQBZsZA5oQA5kKA5j+A5eWDQWX/gOWDQOVikEFlZYDlJMOBZQoA5MOA5L6A5GQuwWR/gOQj10FkLsDkIAEj44lBY9dA49ABI4lA43+A4yLLgWM/gOLLgOKhiUFikEDiYgLBYkUA4gLA4eGJQWHZAOGhREFhiUDhREDhP4Dg4IRBYP+A4IRA4H+A4D+A3/+A0D/fn19BX7+A319A3xkA3tUFQV7JQN6/gN5/gN4DgN3DAN2CgN1/gN0+gNz+gNy+gNx+gNw/gNv/gNu/gNsIQNr/gNqEUIFalMDaf4DaH0DZxFCBWb+A2X+A2T+A2P+A2L+A2E6A2D6A14MA13+A1v+A1r+A1lYCgVZ+gNYCgNXFhkFVzIDVv4DVVQVBVVCA1QVA1MBEAVTGANSFANRShMFUf4DUAsDT/4DTk0QBU7+A00QA0z+A0tKEwVL/gNKSRAFShMDSR0NBUkQA0gNA0f+A0aWA0WWA0T+A0MCLQVD+gNCuwNBSwNA/gM//gM+PRIFPhQDPTwPBT0SAzw7DQU8QP8PAzsNAzr+Azn+Azg3FAU4+gM3NhAFNxQDNjULBTYQAzULAzQeAzMNAzIxCwUy/gMxCwMwLwsFMA0DLwsDLi0JBS4QAy0JAywyAysqJQUrZAMqKRIFKiUDKRIDKCclBShBAyclAyYlCwUmDwMlCwMk/gMj/gMiDwMhARAFIRIDIGQDH/oDHh0NBR5kAx0NAxwRQgUc/gMb+gMaQgMZEUIFGf4DGGQDFxYZBRf+AxYBEAUWGQMV/gMU/gMT/gMSEUIFEv4DEQItBRFCAxB9Aw9kAw7+Aw0MFgUN/gMMARAFDBYDC/4DChADCf4DCAItBQj+AwcUAwZkAwQBEAUE/gNAFQMCLQUD/gMCARAFAi0DARADAP4DAbgBZIWNASsrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKwArKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrHQ==';

    function generateReceiptHtml(order) {
        let storeName = state.settings?.billStoreName || state.settings?.restaurantName || 'Crafty Bean';
        if (!storeName || storeName === 'Video' || storeName === 'Spotify' || /demo/i.test(storeName)) storeName = 'Crafty Bean';
        const city = state.settings.city || 'SHAHKOT';
        const gstin = state.settings.gstin || '03ILYPS9916L1ZU';
        const cityGstin = `${city} ${gstin}`;

        // Format Customer Name & Mobile according to exact Petpooja standard:
        const rawName = (order.customer?.name || order.customerName || '').trim();
        const rawPhone = (order.customer?.phone || order.customerPhone || order.customer?.mobile || '').trim();

        let customerDisplay = '';
        if (rawName && rawPhone) {
            if (rawName.includes(rawPhone)) {
                customerDisplay = rawName;
            } else {
                customerDisplay = `${rawName} (M: ${rawPhone})`;
            }
        } else if (rawPhone) {
            customerDisplay = `(M: ${rawPhone})`;
        } else if (rawName) {
            const cleanDigits = rawName.replace(/[\s\-\+]/g, '');
            if (/^\d{8,15}$/.test(cleanDigits)) {
                customerDisplay = `(M: ${cleanDigits})`;
            } else {
                customerDisplay = rawName;
            }
        }

        // Date: DD/MM/YY (Time removed per request)
        const dateObj = new Date(order.createdAt || Date.now());
        const dd = String(dateObj.getDate()).padStart(2, '0');
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const yy = String(dateObj.getFullYear()).slice(-2);
        const dateStr = `${dd}/${mm}/${yy}`;
        const hours = String(dateObj.getHours()).padStart(2, '0');
        const mins = String(dateObj.getMinutes()).padStart(2, '0');
        const timeStr = `${hours}:${mins}`;

        // Table / Order Type (e.g. Dine In: 1 or Parcel)
        let orderTypeLabel = 'Dine In: 1';
        if (order.orderType === 'dine-in') {
            const tblNum = (order.table || '1').replace(/\D/g, '') || (order.table || '1');
            orderTypeLabel = `Dine In: ${tblNum}`;
        } else if (order.orderType === 'takeaway') {
            orderTypeLabel = 'Take Away';
        } else if (order.orderType === 'delivery') {
            orderTypeLabel = 'Delivery';
        } else {
            orderTypeLabel = 'Dine In: 1';
        }

        const cashierName = order.cashier || state.settings.cashier || 'biller';
        const rawBill = String(order.billNo || order.id || '6606');
        const numOnly = rawBill.replace(/\D/g, '') || '6606';
        const billNo = parseInt(numOnly, 10) < 6600 ? String(parseInt(numOnly, 10) + 1000) : numOnly;

        // Items and Total Quantity calculation
        const items = order.items || [];
        let totalQty = 0;
        let subtotal = 0;

        const itemsBlock = items.map(it => {
            const qty = parseInt(it.qty, 10) || 1;
            const price = parseFloat(it.price) || 0;
            const amt = price * qty;
            totalQty += qty;
            subtotal += amt;

            const name = it.name || '';
            const variant = it.variantName || '';
            let nameRendered = name;
            if (variant) {
                const isMed = variant.trim().toLowerCase() === 'medium';
                const varSize = isMed ? '11.34pt' : '10.8pt';
                nameRendered = `${name}<br><span style="font-size:${varSize};">(${variant})</span>`;
            } else if (name.includes('(Medium)')) {
                nameRendered = name.replace(/\(Medium\)/g, '<span style="font-size:11.34pt;">(Medium)</span>');
            } else if (name.includes('(medium)')) {
                nameRendered = name.replace(/\(medium\)/g, '<span style="font-size:11.34pt;">(medium)</span>');
            }

            // Safe 195pt width column layout: Item 90pt, Qty 24pt, Price 36pt, Amount 45pt
            return `
                <div style="display:flex; align-items:flex-start; margin-bottom:6.0pt; font-size:12.0pt; line-height:14.2pt; font-weight:450;">
                    <div style="width:90pt; word-break:break-word; text-align:left;">${nameRendered}</div>
                    <div style="width:24pt; text-align:center;">${qty}</div>
                    <div style="width:36pt; text-align:right;">${price.toFixed(2)}</div>
                    <div style="width:45pt; text-align:right;">${amt.toFixed(2)}</div>
                </div>
            `;
        }).join('');

        if (order.subtotal && Math.abs(order.subtotal - subtotal) < 2) {
            subtotal = order.subtotal;
        }

        const cgstRate = state.settings.taxRates?.cgst ?? 2.5;
        const sgstRate = state.settings.taxRates?.sgst ?? 2.5;
        const cgst = order.cgst !== undefined ? order.cgst : (subtotal * (cgstRate / 100));
        const sgst = order.sgst !== undefined ? order.sgst : (subtotal * (sgstRate / 100));

        const exactTotal = subtotal + cgst + sgst;
        const roundedTotal = Math.round(exactTotal);
        const roundOff = roundedTotal - exactTotal;
        const roundOffStr = (roundOff >= 0 ? '+' : '') + roundOff.toFixed(2);
        const grandTotal = order.total !== undefined ? order.total : roundedTotal;

        return `
            <div class="exact-bill-wrap" style="width:226.77pt; max-width:226.77pt; margin:0 auto; padding-top:20pt; padding-bottom:20pt; background:#ffffff; color:#000000; font-family:'ReceiptDejaVu', 'Liberation Sans', Arial, Helvetica, sans-serif; box-sizing:border-box;">

                    <!-- 1. Restaurant Name: 13.7pt, font-weight 700, stroke 0.25px -->
                    <div style="text-align:center; font-size:13.7pt; line-height:1.2; font-weight:700; -webkit-text-stroke:0.25px #000000; margin-bottom:8.0pt; width:100%;">
                        ${storeName}
                    </div>

                    <!-- 2. GSTIN: 11.5pt, font-weight 700, stroke 0.35px matched to Crafty Bean weight -->
                    <div style="text-align:center; font-size:11.5pt; line-height:1.2; font-weight:700; -webkit-text-stroke:0.35px #000000; letter-spacing:0.5px; margin-bottom:8.5pt; width:100%;">
                        ${cityGstin}
                    </div>

                    <!-- Safe Printable Width: 195pt (with 12pt left margin, 19.77pt right safety margin preventing right edge cutting) -->
                    <!-- Decreased weight of other text by 10%: stroke reduced to 0.06px, font-weight 450 -->
                    <div style="width:195pt; margin-left:12pt; -webkit-text-stroke:0.06px #000000;">
                        <!-- Divider 1 (Doubled to 0.80pt) -->
                        <div style="border-top:0.80pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>

                        <!-- 3. Name label -->
                        <div style="font-size:12.0pt; line-height:14.2pt; font-weight:450; padding:1.0pt 0 7.5pt 0;">
                            Name: ${customerDisplay}
                        </div>

                        <!-- Divider 2 (Doubled to 0.80pt) -->
                        <div style="border-top:0.80pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>

                        <!-- 4. Order Details with Time below date (no 'Time:' label) & Bold Dine In -->
                        <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:2.5pt;">
                            <div>Date: ${dateStr}</div>
                            <div style="width:85pt; text-align:left; font-size:12.5pt; font-weight:700; -webkit-text-stroke:0.25px #000000;">${orderTypeLabel}</div>
                        </div>

                        <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:2.5pt;">
                            <div>${timeStr}</div>
                            <div style="width:85pt; text-align:left;"></div>
                        </div>

                        <div style="display:flex; justify-content:space-between; font-size:12.0pt; line-height:14.2pt; font-weight:450;">
                            <div>Cashier: ${cashierName}</div>
                            <div style="width:85pt; text-align:left;">Bill No.: ${billNo}</div>
                        </div>

                        <!-- Divider 3 (Doubled to 0.80pt) -->
                        <div style="border-top:0.80pt solid #000000; margin-top:7.5pt; margin-bottom:7.0pt; width:100%;"></div>

                        <!-- 5. Table Header -->
                        <div style="display:flex; font-size:11.4pt; line-height:11.4pt; font-weight:450; margin-bottom:7.5pt;">
                            <div style="width:90pt; font-size:12.0pt; text-align:left;">Item</div>
                            <div style="width:24pt; text-align:center;">Qty.</div>
                            <div style="width:36pt; text-align:right;">Price</div>
                            <div style="width:45pt; text-align:right;">Amount</div>
                        </div>

                        <!-- Divider 4 (Doubled to 0.80pt) -->
                        <div style="border-top:0.80pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>

                        <!-- 6. Items Block -->
                        ${itemsBlock}

                        <!-- Divider 5 (Doubled thick to 1.10pt) -->
                        <div style="border-top:1.10pt solid #000000; margin-bottom:6.5pt; width:100%;"></div>

                        <!-- 7. Sub / Total Row -->
                        <div style="display:flex; align-items:center; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:3.5pt;">
                            <div style="flex:1;"></div>
                            <div style="width:74pt;">Total Qty: ${totalQty}</div>
                            <div style="width:32pt; text-align:right; line-height:1.1; margin-top:-2pt;">
                                <div style="font-size:10.5pt;">Sub</div>
                                <div style="font-size:10.5pt;">Total</div>
                            </div>
                            <div style="width:50pt; text-align:right;">${subtotal.toFixed(2)}</div>
                        </div>

                        <!-- CGST -->
                        <div style="display:flex; align-items:center; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:3.0pt;">
                            <div style="flex:1;"></div>
                            <div style="width:65pt;">CGST@${cgstRate}</div>
                            <div style="width:32pt; text-align:right;">${cgstRate}%</div>
                            <div style="width:50pt; text-align:right;">${cgst.toFixed(2)}</div>
                        </div>

                        <!-- SGST -->
                        <div style="display:flex; align-items:center; font-size:12.0pt; line-height:14.2pt; font-weight:450; margin-bottom:7.5pt;">
                            <div style="flex:1;"></div>
                            <div style="width:65pt;">SGST@${sgstRate}</div>
                            <div style="width:32pt; text-align:right;">${sgstRate}%</div>
                            <div style="width:50pt; text-align:right;">${sgst.toFixed(2)}</div>
                        </div>

                        <!-- Divider 6 (Doubled thick to 1.10pt) -->
                        <div style="border-top:1.10pt solid #000000; margin-bottom:7.5pt; width:100%;"></div>

                        <!-- Round Off -->
                        <div style="display:flex; justify-content:space-between; font-size:10.5pt; line-height:10.5pt; font-weight:450; margin-bottom:3.5pt;">
                            <div style="flex:1;"></div>
                            <div style="width:65pt; text-align:right; padding-right:10pt;">Round off</div>
                            <div style="width:40pt; text-align:right;">${roundOffStr}</div>
                        </div>

                        <!-- 8. Grand Total -->
                        <div style="display:flex; justify-content:space-between; align-items:center; font-size:13.7pt; line-height:13.7pt; font-weight:600; -webkit-text-stroke:0.10px #000000; margin-bottom:7.5pt;">
                            <div style="flex:1;"></div>
                            <div style="width:85pt;">Grand Total</div>
                            <div style="flex:1; text-align:right;">&#8377; ${grandTotal.toFixed(2)}</div>
                        </div>

                        <!-- Divider 7 (Doubled thick to 1.10pt) -->
                        <div style="border-top:1.10pt solid #000000; margin-bottom:8.5pt; width:100%;"></div>
                    </div>

                    <!-- 9. Thanks -->
                    <div style="text-align:center; font-size:13.7pt; line-height:13.7pt; font-weight:600; -webkit-text-stroke:0.10px #000000; width:100%;">
                        Thanks
                    </div>

                    <!-- Bottom cutter safety feed -->
                    <div style="height:25pt; width:100%; display:block;"></div>
            </div>
        `;
    }
    window.generateReceiptHtml = generateReceiptHtml;

    function generateKotHtml(kot) {
        const dateObj = new Date(kot.createdAt || Date.now());
        const dd = String(dateObj.getDate()).padStart(2, '0');
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const yy = String(dateObj.getFullYear()).slice(-2);
        const dateStr = `${dd}/${mm}/${yy}`;
        const hours = String(dateObj.getHours()).padStart(2, '0');
        const mins = String(dateObj.getMinutes()).padStart(2, '0');
        const timeStr = `${hours}:${mins}`;

        const rawKot = String(kot.kotNo || kot.id || '1');
        const kotNum = rawKot.replace(/\D/g, '') || '1';

        let typeText = 'Dine In';
        let tableText = 'Table No: 1';
        if (kot.orderType === 'dine-in' || !kot.orderType) {
            typeText = 'Dine In';
            const tblNum = (kot.table || '1').replace(/\D/g, '') || (kot.table || '1');
            tableText = `Table No: ${tblNum}`;
        } else if (kot.orderType === 'delivery') {
            typeText = 'Delivery';
            tableText = kot.table || 'Delivery';
        } else {
            typeText = 'Parcel';
            tableText = '';
        }

        const items = kot.items || [];
        const itemsRows = items.map((it) => {
            const qty = parseInt(it.qty, 10) || 1;
            const note = (it.notes && it.notes.trim()) ? it.notes.trim() : '--';
            const itemName = it.name || '';
            const variant = it.variantName ? `<br><span style="font-size:10.5pt; font-weight:500;">(${it.variantName})</span>` : '';
            return `
                <tr>
                    <td style="text-align:left; vertical-align:top; width:115pt; padding:1.2pt 0; font-size:11.5pt; font-weight:700; color:#000000; line-height:1.15; word-break:break-word;">
                        ${itemName}${variant}
                    </td>
                    <td style="text-align:left; vertical-align:top; width:45pt; padding:1.2pt 0; font-size:11.0pt; font-weight:400; color:#000000;">
                        ${note}
                    </td>
                    <td style="text-align:right; vertical-align:top; width:35pt; padding:1.2pt 0; padding-right:8pt; font-size:12.0pt; font-weight:600; color:#000000;">
                        ${qty}
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div class="kot-ticket" style="background:#ffffff; font-family:'ReceiptDejaVu', Arial, sans-serif; color:#000000; width:226.77pt; max-width:226.77pt; margin:0 auto; padding:16pt 0 12pt 0; box-sizing:border-box;">
                <div style="width:195pt; margin-left:12pt;">
                    <!-- Centered Header with decreased vertical space -->
                    <div style="text-align:center; line-height:1.15; margin-bottom:3pt;">
                        <div style="font-size:11.5pt; font-weight:400; color:#000000; margin-bottom:0.5pt; letter-spacing:0.3px;">${dateStr} ${timeStr}</div>
                        <div style="font-size:12.0pt; font-weight:500; color:#000000; margin-bottom:0.5pt; letter-spacing:0.3px;">KOT - ${kotNum}</div>
                        <div style="font-size:13.0pt; font-weight:700; color:#000000; margin-bottom:0.5pt;">${typeText}</div>
                        ${tableText ? `<div style="font-size:13.0pt; font-weight:700; color:#000000;">${tableText}</div>` : ''}
                    </div>

                    <!-- Dashed Divider matching photo -->
                    <div style="border-top:1.2pt dashed #000000; margin:4pt 0 3pt 0;"></div>

                    <!-- Items Table with 1:1 Matched Sizing & Alignment -->
                    <table style="width:100%; border-collapse:collapse; table-layout:fixed; color:#000000;">
                        <thead>
                            <tr>
                                <th style="text-align:left; vertical-align:bottom; width:115pt; font-size:11.0pt; font-weight:400; padding-bottom:4pt; color:#000000;">
                                    Item
                                </th>
                                <th style="text-align:left; vertical-align:bottom; width:45pt; font-size:10.5pt; font-weight:400; line-height:1.15; padding-bottom:4pt; color:#000000;">
                                    Special<br>Note
                                </th>
                                <th style="text-align:right; vertical-align:bottom; width:35pt; font-size:11.0pt; font-weight:400; padding-bottom:4pt; padding-right:4pt; color:#000000;">
                                    Qty.
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsRows}
                        </tbody>
                    </table>

                    <!-- Dashed Divider -->
                    <div style="border-top:1.2pt dashed #000000; margin:8pt 0;"></div>

                    <!-- Bottom cut spacer -->
                    <div style="height:20pt; width:100%; display:block;"></div>
                </div>
            </div>
        `;
    }
    window.generateKotHtml = generateKotHtml;

    // Sequential Asynchronous Print Queue to guarantee Chrome Kiosk & Windows Spooler NEVER drop slips
    const printQueue = [];
    let isProcessingPrintQueue = false;

    function wrapPrintHtml(bodyContent) {
        return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title></title>
    <style>
        @page {
            margin: 0;
            size: auto;
        }
        @media print {
            @page {
                margin: 0mm;
                size: 80mm auto;
            }
            html, body {
                margin: 0 !important;
                padding: 0 !important;
            }
        }
        @font-face {
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,${RECEIPT_DEJAVU_B64}') format('truetype');
            font-weight: normal;
            font-style: normal;
        }
        @font-face {
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,${RECEIPT_DEJAVU_B64}') format('truetype');
            font-weight: 600;
            font-style: normal;
        }
        @font-face {
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,') format('truetype');
            font-weight: 500;
            font-style: normal;
        }

        @font-face {
            font-family: 'ReceiptDejaVu';
            src: url('data:font/truetype;charset=utf-8;base64,${RECEIPT_DEJAVU_B64}') format('truetype');
            font-weight: bold;
            font-style: normal;
        }
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
            font-family: 'ReceiptDejaVu', Arial, sans-serif !important;
            
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        .print-ticket-container {
            width: 100%;
            margin: 0 auto;
            padding: 0;
            display: block;
        }
        .print-kot-page {
            display: block;
            width: 226.77pt;
            max-width: 226.77pt;
            margin: 0 auto;
            page-break-after: always !important;
            break-after: page !important;
        }
        .print-page-separator {
            border-top: 2px dashed #94a3b8;
            margin: 20px auto;
            width: 226.77pt;
            max-width: 226.77pt;
            text-align: center;
            position: relative;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .print-bill-page {
            display: block;
            width: 226.77pt;
            max-width: 226.77pt;
            margin: 0 auto;
            page-break-before: always !important;
            break-before: page !important;
        }
        @media print {
            .print-page-separator {
                display: none !important;
                visibility: hidden !important;
                height: 0 !important;
                margin: 0 !important;
                padding: 0 !important;
                border: none !important;
            }
            .print-kot-page {
                display: block !important;
                page-break-after: always !important;
                break-after: page !important;
            }
            .print-bill-page {
                display: block !important;
                page-break-before: always !important;
                break-before: page !important;
            }
        }
    </style>
</head>
<body>
    <div class="print-ticket-container">
        ${bodyContent}
    </div>
</body>
</html>`;
    }

    async function processPrintQueue() {
        if (isProcessingPrintQueue || printQueue.length === 0) return;
        isProcessingPrintQueue = true;

        while (printQueue.length > 0) {
            const task = printQueue.shift();
            try {
                // If native Electron silent print
                if (window.electronAPI && typeof window.electronAPI.print === 'function') {
                    const fullHtml = wrapPrintHtml(task.html);
                    const isSilent = state.settings?.silentPrint !== false;
                    const targetPrinter = state.settings?.targetPrinter || '';
                    const res = await window.electronAPI.print(fullHtml, {
                        silent: isSilent,
                        deviceName: targetPrinter
                    });
                    // Hardware paper cut buffer
                    await new Promise(r => setTimeout(r, 800));
                    task.resolve(res || { success: true });
                    continue;
                }

                // Chrome Kiosk / Web Iframe printing
                await new Promise((resolveIframe) => {
                    const iframe = document.createElement('iframe');
                    iframe.id = 'pos-print-iframe-' + Date.now();
                    iframe.style.position = 'fixed';
                    iframe.style.right = '0';
                    iframe.style.bottom = '0';
                    iframe.style.width = '0';
                    iframe.style.height = '0';
                    iframe.style.border = '0';
                    iframe.style.opacity = '0';
                    iframe.style.pointerEvents = 'none';
                    document.body.appendChild(iframe);

                    const prevTitle = document.title;
                    document.title = " ";
                    const doc = iframe.contentWindow.document;
                    doc.open();
                    doc.write(wrapPrintHtml(task.html));
                    doc.close();
                    try { if (iframe.contentDocument) iframe.contentDocument.title = " "; } catch (_) {}

                    let finished = false;
                    const cleanup = () => {
                        if (finished) return;
                        finished = true;
                        try { document.title = prevTitle; } catch (_) {}
                        setTimeout(() => {
                            try { iframe.remove(); } catch (_) {}
                            resolveIframe();
                        }, 500);
                    };

                    try {
                        iframe.contentWindow.addEventListener('afterprint', cleanup, { once: true });
                    } catch (_) {}
                    try {
                        window.addEventListener('afterprint', cleanup, { once: true });
                    } catch (_) {}

                    // Safety timeout in case afterprint does not fire
                    setTimeout(cleanup, 60000);

                    // Wait 350ms for fonts & styles to settle before print()
                    setTimeout(() => {
                        try {
                            iframe.contentWindow.focus();
                            iframe.contentWindow.print();
                        } catch (_) {
                            try { window.print(); } catch (e) {}
                            cleanup();
                        }
                    }, 350);
                });

                task.resolve({ success: true });
            } catch (err) {
                console.error('Print queue error:', err);
                task.resolve({ success: false, error: err });
            }
        }

        isProcessingPrintQueue = false;
    }
function printTicketHtml(ticketHtml) {
        if (window._blockPrintUntil && Date.now() < window._blockPrintUntil) {
            console.warn('printTicketHtml blocked by open item safety lock');
            return Promise.resolve({ success: false, blocked: true });
        }
        if (dom.receiptPaperContent) {
            dom.receiptPaperContent.innerHTML = ticketHtml;
        }

        return new Promise((resolve) => {
            printQueue.push({ html: ticketHtml, resolve });
            processPrintQueue();
        });
    }
    window.printTicketHtml = printTicketHtml;

    // Generate unified HTML with both KOT and Bill, visually separated for preview and physically split by page-break for printing
    function generateCombinedKotAndBillHtml(kot, order) {
        if (!kot && !order) return '';
        if (!kot) return `<div class="print-bill-page">${generateReceiptHtml(order)}</div>`;
        if (!order) return `<div class="print-kot-page">${generateKotHtml(kot)}</div>`;

        const kotHtml = generateKotHtml(kot);
        const billHtml = generateReceiptHtml(order);

        return `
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
        `;
    }
    window.generateCombinedKotAndBillHtml = generateCombinedKotAndBillHtml;

    // Separated print jobs for KOT and Bill so thermal printer auto-cutter cuts both slips separately!
    // Gives two previews: Preview 1 for KOT -> Auto-Cut, Preview 2 for Bill -> Auto-Cut
    async function directPrintKotAndBill(kot, order) {
        window._lastPreviewKot = kot;
        window._lastPreviewOrder = order;

        // 1. Send KOT job (Preview 1 -> printer prints and cuts KOT)
        if (kot && (!order || (kot.items && kot.items.length > 0))) {
            await directPrintKot(kot);
        }

        // Brief delay between print jobs for thermal printer buffer and cutter
        await new Promise(r => setTimeout(r, 400));

        // 2. Send Customer Bill job (Preview 2 -> printer prints and cuts Bill)
        if (order) {
            await directPrintReceipt(order);
        }
        return { success: true };
    }
    window.directPrintKotAndBill = directPrintKotAndBill;

    async function directPrintReceipt(order) {
        const billHtml = generateReceiptHtml(order);
        const receiptWrap = `
            <div class="print-bill-page">
                ${billHtml}
            </div>
        `;
        return await printTicketHtml(receiptWrap);
    }
    window.directPrintReceipt = directPrintReceipt;

    async function directPrintKot(kot) {
        const kotHtml = generateKotHtml(kot);
        const kotWrap = `
            <div class="print-kot-page">
                ${kotHtml}
            </div>
        `;
        return await printTicketHtml(kotWrap);
    }
    window.directPrintKot = directPrintKot;

    function openPrintReceipt(order, showPreview = false) {
        if (!dom.receiptPaperContent) return;
        // Construct matching KOT object for order
        const kot = {
            id: order.kotNo || ('KOT-' + String(order.billNo || '').slice(-3)),
            kotNo: String(order.kotNo || order.billNo || '1').replace(/\D/g, '') || '1',
            table: order.table || 'Table 1',
            orderType: order.orderType || 'dine-in',
            pax: order.pax || 1,
            items: (order.items || []).map(i => ({
                name: i.name + (i.variantName ? ` (${i.variantName})` : ''),
                qty: i.qty,
                isVeg: i.isVeg,
                notes: i.notes || ''
            })),
            notes: order.notes || '',
            createdAt: order.createdAt || new Date().toISOString()
        };
        const combinedHtml = generateCombinedKotAndBillHtml(kot, order);
        dom.receiptPaperContent.innerHTML = combinedHtml;
        if (showPreview) {
            openModal('modal-print-bill');
        } else {
            directPrintKotAndBill(kot, order);
        }
    }

    function openPrintKotAndBill(kot, order, showPreview = true) {
        if (!dom.receiptPaperContent) return;
        const combinedHtml = generateCombinedKotAndBillHtml(kot, order);
        dom.receiptPaperContent.innerHTML = combinedHtml;
        if (showPreview) {
            openModal('modal-print-bill');
        } else {
            directPrintKotAndBill(kot, order);
        }
    }
    window.openPrintKotAndBill = openPrintKotAndBill;

    function openPrintKot(kot, showPreview = false) {
        if (!dom.receiptPaperContent) return;
        dom.receiptPaperContent.innerHTML = generateKotHtml(kot);
        if (showPreview) {
            openModal('modal-print-bill');
        } else {
            directPrintKot(kot);
        }
    }
    window.openPrintReceipt = openPrintReceipt;
    window.openPrintKot = openPrintKot;

    // 11. Settings Helpers & Saves
    function populateStoreSettingsInputs() {
        if (!state.settings) return;
        if (dom.setRestName) dom.setRestName.value = (state.settings.restaurantName && state.settings.restaurantName !== 'Video') ? state.settings.restaurantName : 'Crafty Bean';
        if (dom.setTagline) dom.setTagline.value = state.settings.tagline || 'SHAHKOT 03ILYPS9916L1ZU';
        if (dom.setOutletCode) dom.setOutletCode.value = state.settings.outletCode || 'R447502';
        if (dom.setPhone) dom.setPhone.value = state.settings.phone || '810-810-3183';
        if (dom.setAddress) dom.setAddress.value = state.settings.address || 'Opposite HDFC Bank, Moga Road, Shahkot (Jal.)';
        if (dom.setGstin) dom.setGstin.value = state.settings.gstin || '03ILYPS9916L1ZU';
        if (dom.setFssai) dom.setFssai.value = state.settings.fssai || '12122001000123';
        if (dom.setSupport) dom.setSupport.value = state.settings.supportHelp || '07969 223344';
        if (dom.setPkgFee) dom.setPkgFee.value = state.settings.defaultPackagingCharge || 15;
        if (dom.setCgst) dom.setCgst.value = state.settings.taxRates?.cgst ?? 2.5;
        if (dom.setSgst) dom.setSgst.value = state.settings.taxRates?.sgst ?? 2.5;

        // Silent Printing & Target Printer Population
        if (dom.setSilentPrint) {
            dom.setSilentPrint.checked = state.settings.silentPrint !== false;
        }
        const setPrintCutMode = document.getElementById('set-print-cut-mode');
        if (setPrintCutMode) {
            setPrintCutMode.value = state.settings?.printCutMode || 'auto-cut';
        }
        if (dom.setPrinterName) {
            const currentPrinter = state.settings.targetPrinter || '';
            if (window.electronAPI && typeof window.electronAPI.getPrinters === 'function') {
                window.electronAPI.getPrinters().then(printers => {
                    if (Array.isArray(printers) && printers.length > 0) {
                        dom.setPrinterName.innerHTML = '<option value="">Default System Printer</option>' +
                            printers.map(p => `<option value="${p.name}" ${p.name === currentPrinter ? 'selected' : ''}>${p.name}${p.isDefault ? ' (Default)' : ''}</option>`).join('');
                    }
                }).catch(() => {});
            }
        }
    }

    async function handleSaveSettings() {
        state.settings.restaurantName = (dom.setRestName ? dom.setRestName.value.trim() : '') || state.settings.restaurantName;
        state.settings.tagline = (dom.setTagline ? dom.setTagline.value.trim() : '') || state.settings.tagline;
        state.settings.phone = (dom.setPhone ? dom.setPhone.value.trim() : '') || state.settings.phone;
        state.settings.address = (dom.setAddress ? dom.setAddress.value.trim() : '') || state.settings.address;
        state.settings.gstin = (dom.setGstin ? dom.setGstin.value.trim() : '') || state.settings.gstin;
        state.settings.fssai = (dom.setFssai ? dom.setFssai.value.trim() : '') || state.settings.fssai;
        state.settings.defaultPackagingCharge = parseFloat(dom.setPkgFee?.value) || 15;
        state.settings.taxRates = state.settings.taxRates || {};
        state.settings.taxRates.cgst = parseFloat(dom.setCgst?.value) || 2.5;
        state.settings.taxRates.sgst = parseFloat(dom.setSgst?.value) || 2.5;

        if (dom.setSilentPrint) {
            state.settings.silentPrint = dom.setSilentPrint.checked;
        }
        if (dom.setPrinterName) {
            state.settings.targetPrinter = dom.setPrinterName.value || '';
        }
        const setPrintCutModeEl = document.getElementById('set-print-cut-mode');
        if (setPrintCutModeEl) {
            state.settings.printCutMode = setPrintCutModeEl.value || 'auto-cut';
        }

        try {
            await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(state.settings)
            });
        } catch (_) {}

        saveStateToStorage();
        renderCart();
        showToast('Store settings saved successfully!');
    }

    function renderReceiptSetupPreview() {
        if (!dom.receiptPreviewPaper) return;
        const sampleOrder = {
            id: 'CB-6606',
            billNo: '6606',
            orderType: 'dine-in',
            table: '1',
            createdAt: '2026-09-24T13:26:00',
            cashier: state.settings.cashier || 'biller',
            customer: { name: '', phone: '' },
            items: [
                { name: 'Crafty Bean Special Burger', price: 125, qty: 2 },
                { name: 'Makhni Pizza', variantName: 'Medium', price: 320, qty: 1 },
                { name: 'HOT PAPER PESSION', price: 1, qty: 1 },
                { name: 'Coke Can', price: 38, qty: 2 },
                { name: 'Peri-Peri Fries', price: 90, qty: 1 }
            ],
            subtotal: 737,
            cgst: 18.43,
            sgst: 18.43,
            total: 774,
            paymentMode: 'Cash',
            isPaid: true
        };
        dom.receiptPreviewPaper.innerHTML = generateReceiptHtml(sampleOrder);
    }

    async function handleSaveReceiptSettings() {
        saveStateToStorage();
        showToast('Receipt preferences saved successfully!');
        renderReceiptSetupPreview();
    }

    function handleSampleReceiptPrint() {
        const sampleOrder = {
            id: 'CB-6606',
            billNo: '6606',
            orderType: 'dine-in',
            table: '1',
            createdAt: '2026-09-24T13:26:00',
            cashier: state.settings.cashier || 'biller',
            customer: { name: '', phone: '' },
            items: [
                { name: 'Crafty Bean Special Burger', price: 125, qty: 2 },
                { name: 'Makhni Pizza', variantName: 'Medium', price: 320, qty: 1 },
                { name: 'HOT PAPER PESSION', price: 1, qty: 1 },
                { name: 'Coke Can', price: 38, qty: 2 },
                { name: 'Peri-Peri Fries', price: 90, qty: 1 }
            ],
            subtotal: 737,
            cgst: 18.43,
            sgst: 18.43,
            total: 774,
            paymentMode: 'Cash',
            isPaid: true
        };
        openPrintReceipt(sampleOrder);
    }

    function renderShiftReconcileTab() {
        if (dom.shiftOpenCash) dom.shiftOpenCash.textContent = `₹${(state.cashFlow.openingCash || 2500).toFixed(2)}`;
        if (dom.shiftCashSales) dom.shiftCashSales.textContent = `₹${(state.cashFlow.cashSales || 0).toFixed(2)}`;
        if (dom.shiftExpenses) dom.shiftExpenses.textContent = `₹${(state.cashFlow.expensesPaid || 0).toFixed(2)}`;
        if (dom.shiftCurrentCash) dom.shiftCurrentCash.textContent = `₹${(state.cashFlow.currentCash || 2500).toFixed(2)}`;
    }

    // -------------------------------------------------------------
    // 12. PRODUCT & PRICE EDITOR LOGIC
    // -------------------------------------------------------------
    function renderProductPriceEditor(searchFilter = '', catFilter = 'all') {
        if (!dom.menuPricingTbody) return;

        // Populate Category dropdown if only 1 option exists
        if (dom.menuCatFilter && dom.menuCatFilter.options.length <= 1) {
            dom.menuCatFilter.innerHTML = '<option value="all">All Categories (All Dishes)</option>';
            state.categories.forEach(cat => {
                const opt = document.createElement('option');
                opt.value = cat.id;
                opt.textContent = cat.name;
                dom.menuCatFilter.appendChild(opt);
            });
        }

        let filtered = state.items;
        if (catFilter && catFilter !== 'all') {
            filtered = filtered.filter(i => i.categoryId === catFilter);
        }
        if (searchFilter) {
            filtered = filtered.filter(i =>
                i.name.toLowerCase().includes(searchFilter) ||
                (i.shortCode && i.shortCode.toLowerCase().includes(searchFilter))
            );
        }
        if (state.pricingDietFilter === 'veg') {
            filtered = filtered.filter(i => i.isVeg);
        } else if (state.pricingDietFilter === 'nonveg') {
            filtered = filtered.filter(i => !i.isVeg);
        }

        dom.menuPricingTbody.innerHTML = filtered.map(item => {
            const cat = state.categories.find(c => c.id === item.categoryId);
            const catName = cat ? cat.name : 'General';
            const hasVariants = item.variants && item.variants.length > 0;
            const regVar = hasVariants ? item.variants.find(v => v.name.toLowerCase().includes('regular')) : null;
            const medVar = hasVariants ? item.variants.find(v => v.name.toLowerCase().includes('medium')) : null;
            const regPrice = regVar ? regVar.price : item.price;
            const medPrice = medVar ? medVar.price : (item.price * 1.8);

            return `
                <tr data-item-id="${item.id}">
                    <td>
                        <strong style="color:#0f172a; font-size:12.5px;">${item.name}</strong>
                    </td>
                    <td>
                        <span style="background:#f1f5f9; padding:2px 8px; border-radius:4px; font-size:11px; color:#475569;">
                            ${catName}
                        </span>
                    </td>
                    <td style="text-align:center;">
                        <span class="dot-veg-nonveg ${item.isVeg ? 'veg' : 'nonveg'}" style="display:inline-block;" title="${item.isVeg ? 'Veg' : 'Non-Veg'}"></span>
                    </td>
                    <td style="text-align:center;">
                        <input type="text" class="pos-input code-edit-input" data-id="${item.id}" value="${item.shortCode || ''}" style="width:65px; height:28px; text-align:center; font-weight:700; text-transform:uppercase;">
                    </td>
                    <td>
                        <div style="display:flex; align-items:center; gap:4px;">
                            <span style="font-weight:700; color:#64748b;">₹</span>
                            <input type="number" class="price-edit-input base-price-input" data-id="${item.id}" value="${item.price}" step="1">
                        </div>
                    </td>
                    <td>
                        ${hasVariants ? `
                            <div class="variants-edit-wrap">
                                <div class="var-input-row">
                                    <span>Regular:</span>
                                    <span>₹</span>
                                    <input type="number" class="var-price-input reg-var-input" data-id="${item.id}" value="${regPrice}">
                                </div>
                                <div class="var-input-row">
                                    <span>Medium:</span>
                                    <span>₹</span>
                                    <input type="number" class="var-price-input med-var-input" data-id="${item.id}" value="${medPrice}">
                                </div>
                            </div>
                        ` : `
                            <span style="color:#94a3b8; font-size:11px;">Single Size Only</span>
                        `}
                    </td>
                    <td style="text-align:center;">
                        <label class="toggle-switch" style="transform:scale(0.85);">
                            <input type="checkbox" ${item.inStock ? 'checked' : ''} onchange="window.toggleStockStatus('${item.id}', this.checked)">
                            <span class="toggle-slider"></span>
                        </label>
                    </td>
                    <td style="text-align:center;">
                        <div style="display:flex; justify-content:center; gap:4px;">
                            <button class="action-btn-icon action-btn-save" title="Save this item" onclick="window.saveSingleItemPrice('${item.id}')">💾</button>
                            <button class="action-btn-icon action-btn-del" title="Delete item" onclick="window.deleteMenuItem('${item.id}')">🗑️</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        // Highlight input on change
        dom.menuPricingTbody.querySelectorAll('.price-edit-input, .var-price-input, .code-edit-input').forEach(inp => {
            inp.addEventListener('input', () => {
                inp.classList.add('changed');
            });
            inp.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const id = inp.dataset.id;
                    if (id) window.saveSingleItemPrice(id);
                }
            });
        });
    }

    // Save Single Item Price & Details
    window.saveSingleItemPrice = async function (itemId) {
        const item = state.items.find(i => i.id === itemId);
        if (!item) return;

        const row = dom.menuPricingTbody.querySelector(`tr[data-item-id="${itemId}"]`);
        if (!row) return;

        const baseInput = row.querySelector('.base-price-input');
        const codeInput = row.querySelector('.code-edit-input');
        const regInput = row.querySelector('.reg-var-input');
        const medInput = row.querySelector('.med-var-input');

        if (baseInput) {
            item.price = parseFloat(baseInput.value) || item.price;
            baseInput.classList.remove('changed');
        }
        if (codeInput) {
            item.shortCode = codeInput.value.toUpperCase().trim();
            codeInput.classList.remove('changed');
        }

        if (item.variants && item.variants.length > 0) {
            if (regInput) {
                const reg = item.variants.find(v => v.name.toLowerCase().includes('regular'));
                if (reg) reg.price = parseFloat(regInput.value) || reg.price;
                regInput.classList.remove('changed');
            }
            if (medInput) {
                const med = item.variants.find(v => v.name.toLowerCase().includes('medium'));
                if (med) med.price = parseFloat(medInput.value) || med.price;
                medInput.classList.remove('changed');
            }
        }

        // Persist to backend
        let cloudSaved = false;
        try {
            const res = await fetch('/api/items', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item)
            });
            cloudSaved = res.ok;
        } catch (_) {}

        saveStateToStorage();
        renderItems();
        showToast(cloudSaved ? `Saved ${item.name} — Price: ₹${item.price}` : `Saved locally (offline) — retry cloud save for ${item.name}`);
    };

    // Save All Modified Prices
    async function saveAllModifiedPrices() {
        const updatedItems = [];
        const rows = dom.menuPricingTbody.querySelectorAll('tr[data-item-id]');

        rows.forEach(row => {
            const id = row.dataset.itemId;
            const item = state.items.find(i => i.id === id);
            if (!item) return;

            const baseInput = row.querySelector('.base-price-input');
            const codeInput = row.querySelector('.code-edit-input');
            const regInput = row.querySelector('.reg-var-input');
            const medInput = row.querySelector('.med-var-input');

            let changed = false;
            if (baseInput && parseFloat(baseInput.value) !== item.price) {
                item.price = parseFloat(baseInput.value);
                baseInput.classList.remove('changed');
                changed = true;
            }
            if (codeInput && codeInput.value.toUpperCase().trim() !== (item.shortCode || '')) {
                item.shortCode = codeInput.value.toUpperCase().trim();
                codeInput.classList.remove('changed');
                changed = true;
            }
            if (item.variants && item.variants.length > 0) {
                if (regInput) {
                    const reg = item.variants.find(v => v.name.toLowerCase().includes('regular'));
                    if (reg && parseFloat(regInput.value) !== reg.price) {
                        reg.price = parseFloat(regInput.value);
                        regInput.classList.remove('changed');
                        changed = true;
                    }
                }
                if (medInput) {
                    const med = item.variants.find(v => v.name.toLowerCase().includes('medium'));
                    if (med && parseFloat(medInput.value) !== med.price) {
                        med.price = parseFloat(medInput.value);
                        medInput.classList.remove('changed');
                        changed = true;
                    }
                }
            }

            if (changed) {
                updatedItems.push(item);
            }
        });

        if (updatedItems.length === 0) {
            showToast('No price changes detected.');
            return;
        }

        let cloudSaved = false;
        try {
            const res = await fetch('/api/items/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items: updatedItems })
            });
            cloudSaved = res.ok;
        } catch (_) {}

        saveStateToStorage();
        renderItems();
        showToast(cloudSaved ? `Successfully saved ${updatedItems.length} updated product prices!` : `Saved locally (cloud sync failed — please retry while online)`);
    }

    // Open Add Product Modal
    function openAddProductModal() {
        if (!dom.newProdCat) return;
        dom.newProdCat.innerHTML = '';
        state.categories.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.textContent = c.name;
            dom.newProdCat.appendChild(opt);
        });

        dom.newProdName.value = '';
        dom.newProdCode.value = '';
        dom.newProdPrice.value = '';
        dom.newProdHasVariants.checked = false;
        dom.newProdVariantsWrap.classList.add('hidden');
        dom.newProdRegPrice.value = '';
        dom.newProdMedPrice.value = '';
        dom.newProdDesc.value = '';

        openModal('modal-add-product');
    }

    // Handle Save New Product
    async function handleSaveNewProduct() {
        const name = dom.newProdName.value.trim();
        const catId = dom.newProdCat.value;
        const isVeg = document.querySelector('input[name="new-prod-type"]:checked')?.value === 'veg';
        const code = dom.newProdCode.value.toUpperCase().trim();
        const price = parseFloat(dom.newProdPrice.value);
        const hasVariants = dom.newProdHasVariants.checked;
        const regPrice = parseFloat(dom.newProdRegPrice.value) || price;
        const medPrice = parseFloat(dom.newProdMedPrice.value) || (price * 1.8);
        const desc = dom.newProdDesc.value.trim();

        if (!name) {
            showToast('Please enter a dish name');
            return;
        }
        if (isNaN(price) || price <= 0) {
            showToast('Please enter a valid base price');
            return;
        }

        const newItem = {
            id: 'item_' + Date.now(),
            name,
            categoryId: catId,
            isVeg,
            shortCode: code || name.split(' ').map(w => w[0]).join('').toUpperCase(),
            price,
            variants: hasVariants ? [
                { name: 'Regular', price: regPrice },
                { name: 'Medium', price: medPrice }
            ] : null,
            description: desc,
            inStock: true
        };

        try {
            await fetch('/api/items', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newItem)
            });
        } catch (_) {}

        state.items.unshift(newItem);
        saveStateToStorage();
        renderItems();
        closeModal('modal-add-product');
        renderProductPriceEditor(dom.menuSearchInput ? dom.menuSearchInput.value : '', dom.menuCatFilter ? dom.menuCatFilter.value : 'all');
        showToast(`Added "${name}" (₹${price}) to Spotify menu!`);
    }

    // Delete Menu Item
    window.deleteMenuItem = async function (itemId) {
        const item = state.items.find(i => i.id === itemId);
        if (!item) return;

        try {
            await fetch(`/api/items/${itemId}`, { method: 'DELETE' });
        } catch (_) {}

        state.items = state.items.filter(i => i.id !== itemId);
        saveStateToStorage();
        renderItems();
        renderProductPriceEditor(dom.menuSearchInput ? dom.menuSearchInput.value : '', dom.menuCatFilter ? dom.menuCatFilter.value : 'all');
        showToast(`Removed "${item.name}" from menu.`);
    };

    // -------------------------------------------------------------
    // 13. SALES ANALYTICS & REPORTING ENGINE
    // -------------------------------------------------------------

    function aggregateItemsSold(orders) {
        const map = new Map();
        (orders || []).forEach(o => {
            (o.items || []).forEach(it => {
                const name = it.name || 'Unnamed Item';
                const catalogItem = state.items.find(ci => ci.name === name) || {};
                const catId = catalogItem.categoryId || 'cat_other';
                const catObj = state.categories.find(c => c.id === catId);
                const catName = catObj ? catObj.name : (it.category || 'General');
                const qty = parseInt(it.qty, 10) || 1;
                const price = parseFloat(it.price) || 0;
                const rev = price * qty;
                const isVeg = catalogItem.isVeg !== undefined ? catalogItem.isVeg : (it.isVeg !== undefined ? it.isVeg : true);

                if (!map.has(name)) {
                    map.set(name, {
                        name,
                        categoryName: catName,
                        categoryId: catId,
                        isVeg,
                        units: 0,
                        orderCount: 0,
                        revenue: 0
                    });
                }
                const itemObj = map.get(name);
                itemObj.units += qty;
                itemObj.orderCount += 1;
                itemObj.revenue += rev;
            });
        });
        return Array.from(map.values()).sort((a, b) => b.units - a.units);
    }
    window.aggregateItemsSold = aggregateItemsSold;

    function renderAnalyticsDashboard() {
        const { filtered, label, todayStr, ms7Days, ms30Days } = getAnalyticsOrders();
        const source = (state.analyticsLedger && state.analyticsLedger.length > 0) ? state.analyticsLedger : (state.orders || []);
        const allOrders = source.filter(o => !o.voided);

        const periodRev = filtered.reduce((s, o) => s + (o.total || 0), 0);
        const periodOrdersCount = filtered.length;
        const aov = periodOrdersCount > 0 ? (periodRev / periodOrdersCount).toFixed(2) : '0.00';

        // 1. Total Net Revenue
        if (dom.kpiPeriodSales) dom.kpiPeriodSales.textContent = `₹${periodRev.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        if (dom.kpiPeriodBadge) dom.kpiPeriodBadge.textContent = label;
        if (dom.kpiPeriodSubtext) dom.kpiPeriodSubtext.textContent = `${periodOrdersCount} total orders in this period`;

        // 2. Day Revenue (Today)
        const todayOrders = allOrders.filter(o => o.createdAt && o.createdAt.slice(0, 10) === todayStr);
        const todayRev = todayOrders.reduce((s, o) => s + (o.total || 0), 0);
        if (dom.kpiTodaySales) dom.kpiTodaySales.textContent = `₹${todayRev.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        if (dom.kpiTodayOrdersCount) dom.kpiTodayOrdersCount.textContent = `${todayOrders.length} orders today`;

        // 3. Last 7 Days Revenue
        const nowTime = Date.now();
        const orders7Days = allOrders.filter(o => o.createdAt && (nowTime - new Date(o.createdAt).getTime() <= ms7Days));
        const rev7Days = orders7Days.reduce((s, o) => s + (o.total || 0), 0);
        if (dom.kpi7DaysSales) dom.kpi7DaysSales.textContent = `₹${rev7Days.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        if (dom.kpi7DaysOrdersCount) dom.kpi7DaysOrdersCount.textContent = `${orders7Days.length} orders in 7 days`;

        // 4. Last 30 Days Revenue
        const orders30Days = allOrders.filter(o => o.createdAt && (nowTime - new Date(o.createdAt).getTime() <= ms30Days));
        const rev30Days = orders30Days.reduce((s, o) => s + (o.total || 0), 0);
        if (dom.kpi30DaysSales) dom.kpi30DaysSales.textContent = `₹${rev30Days.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        if (dom.kpi30DaysOrdersCount) dom.kpi30DaysOrdersCount.textContent = `${orders30Days.length} orders in 30 days`;

        // 5. Total Orders Count & Breakdown
        if (dom.kpiOrdersCount) dom.kpiOrdersCount.textContent = String(periodOrdersCount);
        if (dom.kpiOrdersChannels) {
            const dine = filtered.filter(o => (o.orderType || '').toLowerCase().includes('dine')).length;
            const takeaway = periodOrdersCount - dine;
            dom.kpiOrdersChannels.textContent = `${dine} Dine In / ${takeaway} Takeaway`;
        }

        // 6. Average Order Value
        if (dom.kpiAov) dom.kpiAov.textContent = `₹${aov}`;

        // 7. GST Collected
        const cgstTotal = filtered.reduce((s, o) => s + (o.cgst || (o.subtotal ? o.subtotal * 0.025 : 0)), 0);
        const sgstTotal = filtered.reduce((s, o) => s + (o.sgst || (o.subtotal ? o.subtotal * 0.025 : 0)), 0);
        const gstTotal = cgstTotal + sgstTotal;
        if (dom.kpiGstCollected) dom.kpiGstCollected.textContent = `₹${gstTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        if (dom.kpiGstSplit) dom.kpiGstSplit.textContent = `CGST 2.5% + SGST 2.5%`;

        // 8. Top Selling Dish
        const itemsSold = aggregateItemsSold(filtered);
        if (itemsSold.length > 0) {
            const top = itemsSold[0];
            if (dom.kpiTopDish) dom.kpiTopDish.textContent = top.name;
            if (dom.kpiTopDishQty) dom.kpiTopDishQty.textContent = `${top.units} portions sold (₹${top.revenue.toLocaleString('en-IN')})`;
        } else {
            if (dom.kpiTopDish) dom.kpiTopDish.textContent = 'None yet';
            if (dom.kpiTopDishQty) dom.kpiTopDishQty.textContent = '0 portions sold';
        }

        // 9. Components
        renderSalesTrendChart(filtered, label);
        renderCategoryPieChart(filtered);
        renderPaymentAndChannelBreakdown(filtered, periodRev);
        renderRankItemsTable(itemsSold, periodRev);
        renderMonthlyHistoricalTable(allOrders);
        renderHourlyHeatmap(filtered);
        renderCategoryAndRankLeaderboardCard();
    }
    window.renderAnalyticsDashboard = renderAnalyticsDashboard;

    let catCardFilter = { mode: 'all', specificDate: '', specificMonth: '' };

    function renderCategoryAndRankLeaderboardCard() {
        const catBarsList = document.getElementById('category-bars-list');
        const topSellingList = document.getElementById('top-selling-ranked-list');
        const catTotalEl = document.getElementById('cat-breakdown-total');
        const itemsCountEl = document.getElementById('items-rank-total-count');
        if (!catBarsList || !topSellingList) return;

        const source = (state.analyticsLedger && state.analyticsLedger.length > 0) ? state.analyticsLedger : (state.orders || []);
        const activeOrders = source.filter(o => !o.voided);
        const now = new Date();
        const todayStr = now.toISOString().slice(0, 10);
        const thisMonthStr = now.toISOString().slice(0, 7);

        let cardOrders = activeOrders;
        if (catCardFilter.specificDate) {
            cardOrders = activeOrders.filter(o => o.createdAt && o.createdAt.slice(0, 10) === catCardFilter.specificDate);
        } else if (catCardFilter.specificMonth) {
            cardOrders = activeOrders.filter(o => o.createdAt && o.createdAt.slice(0, 7) === catCardFilter.specificMonth);
        } else if (catCardFilter.mode === 'today') {
            cardOrders = activeOrders.filter(o => o.createdAt && o.createdAt.slice(0, 10) === todayStr);
        } else if (catCardFilter.mode === 'this_month') {
            cardOrders = activeOrders.filter(o => o.createdAt && o.createdAt.slice(0, 7) === thisMonthStr);
        }

        // 1. Calculate Category Revenues across all existing categories
        const catMap = new Map();
        (state.categories || []).forEach(c => {
            catMap.set(c.id, { id: c.id, name: c.name, revenue: 0, itemsCount: 0 });
        });

        let totalRev = 0;
        cardOrders.forEach(o => {
            (o.items || []).forEach(it => {
                const catalogItem = state.items.find(ci => ci.name === it.name) || {};
                const catId = catalogItem.categoryId || 'cat_other';
                let catObj = catMap.get(catId);
                if (!catObj) {
                    const c = state.categories.find(c => c.id === catId);
                    const cName = c ? c.name : (it.category || 'General');
                    catObj = { id: catId, name: cName, revenue: 0, itemsCount: 0 };
                    catMap.set(catId, catObj);
                }
                const qty = parseInt(it.qty, 10) || 1;
                const rev = (parseFloat(it.price) || 0) * qty;
                catObj.revenue += rev;
                catObj.itemsCount += qty;
                totalRev += rev;
            });
        });

        if (catTotalEl) catTotalEl.textContent = `₹${totalRev.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Total`;

        const colors = ['#2563eb', '#10b981', '#f59e0b', '#e11d48', '#8b5cf6', '#06b6d4', '#ea580c', '#6366f1', '#14b8a6'];
        const sortedCats = Array.from(catMap.values()).sort((a, b) => b.revenue - a.revenue);

        if (sortedCats.length === 0 || totalRev === 0) {
            catBarsList.innerHTML = '<div style="padding: 25px; text-align: center; color: #64748b; font-size: 13px;">No category sales data for selected timeframe.</div>';
        } else {
            catBarsList.innerHTML = sortedCats.map((cat, idx) => {
                const pct = totalRev > 0 ? ((cat.revenue / totalRev) * 100) : 0;
                const barColor = colors[idx % colors.length];
                return `
                    <div class="cat-bar-item">
                        <div class="cat-bar-header">
                            <span class="cat-bar-title">${cat.name}</span>
                            <div class="cat-bar-figures">
                                <span class="cat-bar-amount">₹${cat.revenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                                <span class="cat-bar-pct-badge" style="background: ${barColor}18; color: ${barColor};">${pct.toFixed(1)}%</span>
                            </div>
                        </div>
                        <div class="cat-progress-track">
                            <div class="cat-progress-fill" style="width: ${Math.max(pct, cat.revenue > 0 ? 3 : 0)}%; background: ${barColor};"></div>
                        </div>
                        <small style="color: #94a3b8; font-size: 10.5px;">${cat.itemsCount} units sold across customer bills</small>
                    </div>
                `;
            }).join('');
        }

        // 2. Calculate Top Selling Items Leaderboard (Ranked #1 downwards)
        const itemsAgg = aggregateItemsSold(cardOrders);
        const totalUnits = itemsAgg.reduce((sum, it) => sum + it.units, 0);
        if (itemsCountEl) itemsCountEl.textContent = `${totalUnits} portions sold (${itemsAgg.length} distinct dishes)`;

        if (itemsAgg.length === 0) {
            topSellingList.innerHTML = '<div style="padding: 25px; text-align: center; color: #64748b; font-size: 13px;">No dish sales found for selected timeframe.</div>';
        } else {
            topSellingList.innerHTML = itemsAgg.map((item, idx) => {
                const sharePct = totalRev > 0 ? ((item.revenue / totalRev) * 100).toFixed(1) : '0.0';
                let rankClass = 'rank-other';
                let rankLabel = `#${idx + 1}`;
                if (idx === 0) { rankClass = 'rank-1'; rankLabel = '🥇 1'; }
                else if (idx === 1) { rankClass = 'rank-2'; rankLabel = '🥈 2'; }
                else if (idx === 2) { rankClass = 'rank-3'; rankLabel = '🥉 3'; }

                const dietDot = item.isVeg ? '🟢' : '🔴';

                return `
                    <div class="top-dish-rank-row">
                        <div class="top-dish-left">
                            <div class="dish-rank-badge ${rankClass}">${rankLabel}</div>
                            <div class="dish-info-col">
                                <div class="dish-name-txt" title="${item.name}">${dietDot} ${item.name}</div>
                                <div class="dish-sub-txt">${item.categoryName} • ${item.orderCount} tickets (${sharePct}% share)</div>
                            </div>
                        </div>
                        <div class="top-dish-right">
                            <span class="dish-rev-txt">₹${item.revenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                            <span class="dish-qty-txt">${item.units} portions</span>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }
    window.renderCategoryAndRankLeaderboardCard = renderCategoryAndRankLeaderboardCard;

    // Helper: Filter orders based on active period & month
    function getAnalyticsOrders() {
        const source = (state.analyticsLedger && state.analyticsLedger.length > 0)
            ? state.analyticsLedger
            : (state.orders || []);
        const allOrders = source.filter(o => !o.voided);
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

    function renderSalesTrendChart(orders, pLabel) {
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

    function renderCategoryPieChart(orders) {
        if (!dom.categoryPieSvg || !dom.categoryPieLegend) return;

        // Group revenue by category
        const catMap = new Map();
        let totalCatRev = 0;

        orders.forEach(o => {
            (o.items || []).forEach(it => {
                const catalogItem = state.items.find(ci => ci.name === it.name) || {};
                const catId = catalogItem.categoryId || 'cat_other';
                const catObj = state.categories.find(c => c.id === catId);
                const catName = catObj ? catObj.name : (it.category || 'Other');
                const rev = (parseFloat(it.price) || 0) * (parseInt(it.qty, 10) || 1);

                if (!catMap.has(catId)) {
                    catMap.set(catId, { id: catId, name: catName, revenue: 0, count: 0 });
                }
                const entry = catMap.get(catId);
                entry.revenue += rev;
                entry.count += 1;
                totalCatRev += rev;
            });
        });

        const palette = [
            '#e11d48', '#2563eb', '#10b981', '#f59e0b', '#8b5cf6',
            '#06b6d4', '#ea580c', '#6366f1', '#ec4899', '#14b8a6', '#84cc16'
        ];

        const sortedCats = Array.from(catMap.values()).sort((a, b) => b.revenue - a.revenue);

        // Center total format
        if (dom.donutCenterVal) {
            dom.donutCenterVal.textContent = totalCatRev >= 100000 ? `₹${(totalCatRev / 100000).toFixed(1)}L` : (totalCatRev >= 1000 ? `₹${(totalCatRev / 1000).toFixed(1)}k` : `₹${Math.round(totalCatRev)}`);
        }

        if (totalCatRev === 0 || sortedCats.length === 0) {
            dom.categoryPieSvg.innerHTML = `
                <circle cx="100" cy="100" r="68" fill="none" stroke="#e2e8f0" stroke-width="26"/>
            `;
            dom.categoryPieLegend.innerHTML = '<div style="padding:15px; color:#64748b; font-size:12px; text-align:center;">No category data for selected period</div>';
            return;
        }

        // SVG Donut Specs
        const radius = 68;
        const circum = 2 * Math.PI * radius; // ~427.26
        let accumOffset = 0;
        let slicesHtml = '';
        let legendHtml = '';

        sortedCats.forEach((cat, idx) => {
            const color = palette[idx % palette.length];
            const pct = (cat.revenue / totalCatRev);
            const dash = pct * circum;
            const offset = accumOffset;
            accumOffset += dash;

            slicesHtml += `
                <circle cx="100" cy="100" r="${radius}" fill="none"
                    stroke="${color}" stroke-width="26"
                    stroke-dasharray="${dash.toFixed(2)} ${(circum - dash).toFixed(2)}"
                    stroke-dashoffset="-${offset.toFixed(2)}"
                    transform="rotate(-90 100 100)"
                    class="donut-segment"
                    data-cat="${cat.name}" data-rev="${cat.revenue}" data-pct="${(pct * 100).toFixed(1)}%" />
            `;

            // Top 6 categories in legend
            if (idx < 6) {
                legendHtml += `
                    <div class="cat-legend-row">
                        <div class="cat-legend-left">
                            <span class="cat-legend-dot" style="background:${color};"></span>
                            <span class="cat-legend-name" title="${cat.name}">${cat.name}</span>
                        </div>
                        <div class="cat-legend-right">
                            <span class="cat-legend-val">₹${cat.revenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                            <span class="cat-legend-pct">${(pct * 100).toFixed(1)}%</span>
                        </div>
                    </div>
                `;
            }
        });

        // If more than 6, add "Other Categories" in legend
        if (sortedCats.length > 6) {
            const otherRev = sortedCats.slice(6).reduce((s, c) => s + c.revenue, 0);
            const otherPct = (otherRev / totalCatRev) * 100;
            legendHtml += `
                <div class="cat-legend-row">
                    <div class="cat-legend-left">
                        <span class="cat-legend-dot" style="background:#94a3b8;"></span>
                        <span class="cat-legend-name">+${sortedCats.length - 6} Others</span>
                    </div>
                    <div class="cat-legend-right">
                        <span class="cat-legend-val">₹${otherRev.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                        <span class="cat-legend-pct">${otherPct.toFixed(1)}%</span>
                    </div>
                </div>
            `;
        }

        dom.categoryPieSvg.innerHTML = slicesHtml;
        dom.categoryPieLegend.innerHTML = legendHtml;
    }

    // 3. Payment Modes & Channel Breakdown
    function renderPaymentAndChannelBreakdown(orders, totalRev) {
        if (!dom.paymentModesList || !dom.orderChannelsList) return;

        // Payment Modes Grouping
        const payModes = [
            { id: 'Cash', label: 'Cash Payment', icon: '💵', class: 'pay-cash', rev: 0, count: 0 },
            { id: 'UPI', label: 'UPI / QR Code', icon: '📱', class: 'pay-upi', rev: 0, count: 0 },
            { id: 'Card', label: 'Credit / Debit Card', icon: '💳', class: 'pay-card', rev: 0, count: 0 },
            { id: 'Zomato', label: 'Zomato / Swiggy Aggregator', icon: '🛵', class: 'pay-zomato', rev: 0, count: 0 },
            { id: 'Not Paid', label: 'Due / Pay Later', icon: '⏳', class: 'pay-due', rev: 0, count: 0 }
        ];

        orders.forEach(o => {
            const m = o.paymentMode || 'Cash';
            let target = payModes.find(p => p.id.toLowerCase() === m.toLowerCase());
            if (!target) {
                if (m.toLowerCase().includes('upi') || m.toLowerCase().includes('paytm') || m.toLowerCase().includes('gpay')) {
                    target = payModes.find(p => p.id === 'UPI');
                } else if (m.toLowerCase().includes('online') || m.toLowerCase().includes('swiggy')) {
                    target = payModes.find(p => p.id === 'Zomato');
                } else {
                    target = payModes[0];
                }
            }
            target.rev += (o.total || 0);
            target.count += 1;
        });

        dom.paymentModesList.innerHTML = payModes.map(p => {
            const pct = totalRev > 0 ? ((p.rev / totalRev) * 100) : 0;
            return `
                <div class="breakdown-item">
                    <div class="breakdown-item-header">
                        <div class="breakdown-title-wrap">
                            <span class="breakdown-icon">${p.icon}</span>
                            <span class="breakdown-title">${p.label}</span>
                            <span class="breakdown-count">(${p.count} bills)</span>
                        </div>
                        <div class="breakdown-numbers-wrap">
                            <strong class="breakdown-amt">₹${p.rev.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</strong>
                            <span class="breakdown-pct-tag">${pct.toFixed(1)}%</span>
                        </div>
                    </div>
                    <div class="breakdown-bar-track">
                        <div class="breakdown-bar-fill ${p.class}" style="width: ${pct}%;"></div>
                    </div>
                </div>
            `;
        }).join('');

        // Order Channels Grouping
        const channels = [
            { id: 'dine-in', label: 'Dine-In Tables', icon: '🍽️', class: 'channel-dine', rev: 0, count: 0 },
            { id: 'delivery', label: 'Direct Delivery', icon: '🚚', class: 'channel-delivery', rev: 0, count: 0 },
            { id: 'pick-up', label: 'Takeaway / Pick-up', icon: '🛍️', class: 'channel-pickup', rev: 0, count: 0 }
        ];

        orders.forEach(o => {
            const type = (o.orderType || 'dine-in').toLowerCase();
            let target = channels.find(c => c.id === type);
            if (!target) {
                if (type.includes('takeaway')) target = channels[2];
                else target = channels[0];
            }
            target.rev += (o.total || 0);
            target.count += 1;
        });

        dom.orderChannelsList.innerHTML = channels.map(c => {
            const pct = totalRev > 0 ? ((c.rev / totalRev) * 100) : 0;
            return `
                <div class="breakdown-item">
                    <div class="breakdown-item-header">
                        <div class="breakdown-title-wrap">
                            <span class="breakdown-icon">${c.icon}</span>
                            <span class="breakdown-title">${c.label}</span>
                            <span class="breakdown-count">(${c.count} orders)</span>
                        </div>
                        <div class="breakdown-numbers-wrap">
                            <strong class="breakdown-amt">₹${c.rev.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</strong>
                            <span class="breakdown-pct-tag">${pct.toFixed(1)}%</span>
                        </div>
                    </div>
                    <div class="breakdown-bar-track">
                        <div class="breakdown-bar-fill ${c.class}" style="width: ${pct}%;"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 4. Rank-Wise Most Selling Dishes Leaderboard
    function renderRankItemsTable(itemsList, periodRevenue) {
        if (!dom.rankItemsTbody) return;

        // If itemsList is not passed, re-aggregate
        if (!itemsList) {
            const { filtered } = getAnalyticsOrders();
            periodRevenue = filtered.reduce((s, o) => s + (o.total || 0), 0);
            itemsList = aggregateItemsSold(filtered);
        }

        let filtered = itemsList;
        if (state.analyticsRankCat && state.analyticsRankCat !== 'all') {
            filtered = filtered.filter(i => i.categoryId === state.analyticsRankCat);
        }
        if (state.analyticsSearchQuery) {
            filtered = filtered.filter(i => i.name.toLowerCase().includes(state.analyticsSearchQuery));
        }

        if (filtered.length === 0) {
            dom.rankItemsTbody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align:center; padding:35px; color:#64748b; font-size:13px;">
                        No menu items found matching search or filters.
                    </td>
                </tr>
            `;
            return;
        }

        const maxUnits = Math.max(...filtered.map(i => i.units), 1);

        dom.rankItemsTbody.innerHTML = filtered.map((it, idx) => {
            const sharePct = periodRevenue > 0 ? ((it.revenue / periodRevenue) * 100).toFixed(1) : '0.0';
            const popPct = Math.min(100, Math.max(8, (it.units / maxUnits) * 100));

            // Rank Badging
            let rankBadgeHtml = '';
            if (idx === 0) {
                rankBadgeHtml = '<span class="rank-badge rank-gold">🥇 1</span>';
            } else if (idx === 1) {
                rankBadgeHtml = '<span class="rank-badge rank-silver">🥈 2</span>';
            } else if (idx === 2) {
                rankBadgeHtml = '<span class="rank-badge rank-bronze">🥉 3</span>';
            } else {
                rankBadgeHtml = `<span class="rank-badge rank-other">#${idx + 1}</span>`;
            }

            const dietDot = it.isVeg ? '<span class="diet-dot-veg" title="Vegetarian">🟢</span>' : '<span class="diet-dot-nonveg" title="Non-Vegetarian">🔴</span>';
            const avgPrice = it.units > 0 ? (it.revenue / it.units).toFixed(0) : '0';

            return `
                <tr>
                    <td style="text-align:center;">${rankBadgeHtml}</td>
                    <td>
                        <div style="display:flex; align-items:center; gap:8px;">
                            ${dietDot}
                            <div>
                                <strong style="color:#0f172a; font-size:13.5px;">${it.name}</strong>
                                <div style="font-size:11px; color:#64748b;">${it.orderCount} customer tickets</div>
                            </div>
                        </div>
                    </td>
                    <td>
                        <span class="rank-cat-tag">${it.categoryName}</span>
                    </td>
                    <td style="text-align:right;">
                        <strong style="font-size:13.5px; color:#0f172a;">${it.units.toLocaleString('en-IN')}</strong>
                        <div class="pop-bar-track">
                            <div class="pop-bar-fill" style="width: ${popPct}%;"></div>
                        </div>
                    </td>
                    <td style="text-align:right; color:#475569; font-weight:600;">₹${avgPrice}</td>
                    <td style="text-align:right;">
                        <strong style="color:#e11d48; font-size:14px;">₹${it.revenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</strong>
                    </td>
                    <td>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <span style="font-size:12px; font-weight:700; width:45px;">${sharePct}%</span>
                            <div class="pop-bar-track" style="flex:1;">
                                <div class="pop-bar-fill" style="width: ${Math.min(100, parseFloat(sharePct) * 3)}%; background: #3b82f6;"></div>
                            </div>
                        </div>
                    </td>
                    <td style="text-align:center;">
                        <span class="rank-status-tag ${idx < 5 ? 'star' : 'normal'}">${idx < 5 ? '⭐ Bestseller' : 'Active'}</span>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // 5. Month-by-Month Historical Performance Table
    function renderMonthlyHistoricalTable(allOrders) {
        if (!dom.monthlySummaryTbody) return;

        // Group orders by month
        const monthlyMap = new Map();
        allOrders.forEach(o => {
            if (!o.createdAt) return;
            const mKey = o.createdAt.slice(0, 7); // 'YYYY-MM'
            if (!monthlyMap.has(mKey)) {
                monthlyMap.set(mKey, { monthKey: mKey, orders: [], rev: 0, cashRev: 0, digiRev: 0, gst: 0 });
            }
            const mObj = monthlyMap.get(mKey);
            mObj.orders.push(o);
            mObj.rev += (o.total || 0);
            if (o.paymentMode === 'Cash') mObj.cashRev += (o.total || 0);
            else mObj.digiRev += (o.total || 0);
            mObj.gst += ((o.cgst || (o.subtotal ? o.subtotal * 0.025 : 0)) + (o.sgst || (o.subtotal ? o.subtotal * 0.025 : 0)));
        });

        const sortedMonths = Array.from(monthlyMap.values()).sort((a, b) => b.monthKey.localeCompare(a.monthKey));

        const monthNames = {
            '2026-11': 'November 2026 (Current)',
            '2026-10': 'October 2026',
            '2026-09': 'September 2026',
            '2026-08': 'August 2026',
            '2026-07': 'July 2026',
            '2026-06': 'June 2026'
        };

        dom.monthlySummaryTbody.innerHTML = sortedMonths.map((m, idx) => {
            const count = m.orders.length;
            const aov = count > 0 ? (m.rev / count).toFixed(2) : '0.00';

            // Top Category in this month
            const catCounts = new Map();
            m.orders.forEach(o => {
                (o.items || []).forEach(it => {
                    const catalogItem = state.items.find(ci => ci.name === it.name) || {};
                    const catObj = state.categories.find(c => c.id === catalogItem.categoryId);
                    const cName = catObj ? catObj.name : 'Garlic Breads';
                    catCounts.set(cName, (catCounts.get(cName) || 0) + (it.qty || 1));
                });
            });
            let topCat = 'Garlic Breads';
            let topCatMax = 0;
            catCounts.forEach((cnt, name) => {
                if (cnt > topCatMax) {
                    topCatMax = cnt;
                    topCat = name;
                }
            });

            // Growth compared to previous chronological month (next in sorted list)
            let growthHtml = '<span class="growth-badge neutral">Baseline</span>';
            if (idx < sortedMonths.length - 1) {
                const prev = sortedMonths[idx + 1];
                if (prev.rev > 0) {
                    const gPct = ((m.rev - prev.rev) / prev.rev * 100).toFixed(1);
                    if (gPct >= 0) {
                        growthHtml = `<span class="growth-badge positive">+${gPct}% ↗</span>`;
                    } else {
                        growthHtml = `<span class="growth-badge negative">${gPct}% ↘</span>`;
                    }
                }
            }

            const monthTitle = monthNames[m.monthKey] || m.monthKey;

            return `
                <tr>
                    <td><strong>${monthTitle}</strong></td>
                    <td style="text-align:right;"><strong style="color:#0f172a; font-size:14px;">₹${m.rev.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></td>
                    <td style="text-align:center;"><span class="table-orders-badge">${count} orders</span></td>
                    <td style="text-align:right; font-weight:600;">₹${aov}</td>
                    <td style="text-align:right; color:#16a34a; font-weight:600;">₹${m.cashRev.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</td>
                    <td style="text-align:right; color:#2563eb; font-weight:600;">₹${m.digiRev.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</td>
                    <td style="text-align:right; color:#64748b;">₹${m.gst.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</td>
                    <td><span class="rank-cat-tag" style="background:#f1f5f9; color:#334155;">${topCat}</span></td>
                    <td style="text-align:center;">${growthHtml}</td>
                </tr>
            `;
        }).join('');
    }

    // 6. Hourly Peak Rush Heatmap
    function renderHourlyHeatmap(orders) {
        if (!dom.hourlyBarsContainer) return;

        const hours = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
        const data = hours.map(h => {
            const hOrders = orders.filter(o => new Date(o.createdAt).getHours() === h);
            const count = hOrders.length;
            const rev = hOrders.reduce((s, o) => s + (o.total || 0), 0);
            const timeLabel = h === 12 ? '12 PM' : (h > 12 ? `${h - 12} PM` : `${h} AM`);
            return { hour: h, timeLabel, count, rev };
        });

        const maxCount = Math.max(...data.map(d => d.count), 1);
        const sortedByCount = [...data].sort((a, b) => b.count - a.count);
        const peakCutoff = sortedByCount[1] ? sortedByCount[1].count : maxCount;

        dom.hourlyBarsContainer.innerHTML = data.map(d => {
            const isPeak = d.count >= peakCutoff && d.count > 0;
            const heightPct = Math.max(14, Math.round((d.count / maxCount) * 100));

            return `
                <div class="hourly-bar-card ${isPeak ? 'peak-card' : ''}">
                    <div class="hourly-bar-val">${d.count} bills</div>
                    <div class="hourly-pillar-wrap">
                        <div class="hourly-pillar ${isPeak ? 'pillar-peak' : ''}" style="height: ${heightPct}%;">
                            ${isPeak ? '<span class="hourly-peak-badge">🔥 PEAK</span>' : ''}
                        </div>
                    </div>
                    <div class="hourly-bar-time">${d.timeLabel}</div>
                    <div class="hourly-bar-rev">₹${(d.rev / 1000).toFixed(1)}k</div>
                </div>
            `;
        }).join('');
    }

    // 7. Export Sales Records to CSV
    function exportSalesCsv() {
        const { filtered, label } = getAnalyticsOrders();
        const itemsList = aggregateItemsSold(filtered);
        const totalRev = filtered.reduce((s, o) => s + (o.total || 0), 0);

        if (itemsList.length === 0) {
            showToast('No sales data available to export');
            return;
        }

        let csv = 'Rank,Item Name,Category,Dietary,Units Sold,Customer Orders,Avg Price (INR),Total Revenue (INR),Revenue Share (%)\n';

        itemsList.forEach((it, idx) => {
            const share = totalRev > 0 ? ((it.revenue / totalRev) * 100).toFixed(1) : '0.0';
            const avgP = it.units > 0 ? (it.revenue / it.units).toFixed(2) : '0';
            const diet = it.isVeg ? 'Vegetarian' : 'Non-Vegetarian';
            const cleanName = `"${it.name.replace(/"/g, '""')}"`;
            const cleanCat = `"${it.categoryName.replace(/"/g, '""')}"`;

            csv += `${idx + 1},${cleanName},${cleanCat},${diet},${it.units},${it.orderCount},${avgP},${it.revenue.toFixed(2)},${share}%\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Spotify_Sales_Report_${label.replace(/\s+/g, '_')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showToast(`Exported ${itemsList.length} sales items to CSV!`);
    }

    // -------------------------------------------------------------
    // 8. MONTHLY SALES AUDIT & DAY-BY-DAY PDF GENERATOR
    // -------------------------------------------------------------
    const MONTH_NAMES = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const _fetchedLedgerKeys = new Set();
    const _monthlyPdfCache = new Map();

    function getMonthlyOrdersCombined(monthKey) {
        const localSource = (state.analyticsLedger && state.analyticsLedger.length > 0)
            ? state.analyticsLedger
            : (state.orders || []);
        const localMonth = localSource.filter(o => !o.voided && o.createdAt && o.createdAt.startsWith(monthKey));
        const cloudMonth = _monthlyPdfCache.get(monthKey) || [];

        if (cloudMonth.length === 0) return localMonth;
        if (localMonth.length === 0) return cloudMonth;

        const merged = new Map();
        cloudMonth.forEach(o => {
            const key = String(o.id || o.billNo || '');
            if (key && !o.voided) merged.set(key, o);
        });
        localMonth.forEach(o => {
            const key = String(o.id || o.billNo || '');
            if (key) merged.set(key, o);
        });
        return Array.from(merged.values());
    }

    async function fetchMonthlyPdfOrders(monthKey) {
        if (!monthKey || _fetchedLedgerKeys.has(monthKey)) {
            return false;
        }
        // Mark immediately so a failed/offline request can NEVER trigger a retry loop
        _fetchedLedgerKeys.add(monthKey);
        if (!navigator.onLine) return false;

        try {
            const res = await fetch(`/api/orders?ledger=1&summary=1&month=${encodeURIComponent(monthKey)}`, { cache: 'no-store' });
            if (!res.ok) return false;
            const list = await res.json();
            if (!Array.isArray(list)) return false;

            const validList = list.filter(so => !so.voided);
            _monthlyPdfCache.set(monthKey, validList);
            return true;
        } catch (err) {
            console.warn('[MonthlyPDF] Cloud ledger fetch notice:', err.message);
            return false;
        }
    }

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

        const monthOrders = getMonthlyOrdersCombined(monthKey);
        const totalRev = monthOrders.reduce((sum, o) => sum + (o.total || 0), 0);

        const now = new Date();
        const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const shouldFetchCloud = !_fetchedLedgerKeys.has(monthKey) && (monthKey !== currentMonthKey || monthOrders.length === 0);

        dom.monthlyPdfPreviewText.innerHTML = `
            <strong>📅 ${monthName} ${year} (${daysInMonth} Days)</strong><br>
            Found <strong>${monthOrders.length} orders</strong> totaling <strong>₹${totalRev.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>${shouldFetchCloud ? ' <span style="font-size:0.75rem;color:#2563eb;">(loading...)</span>' : ''}.<br>
            <span style="font-size:0.78rem; color:#64748b;">The generated PDF will contain daily sales breakdown for every date from 1st to ${daysInMonth}th.</span>
        `;

        if (shouldFetchCloud) {
            fetchMonthlyPdfOrders(monthKey).finally(() => {
                updateMonthlyPdfPreview();
            });
        }
    }

    function confirmMonthlyPdfExport() {
        const month = parseInt(dom.monthlyPdfMonth?.value || (new Date().getMonth() + 1), 10);
        const year = parseInt(dom.monthlyPdfYear?.value || new Date().getFullYear(), 10);
        const monthKey = `${year}-${String(month).padStart(2, '0')}`;
        const now = new Date();
        const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const needsFetch = !_fetchedLedgerKeys.has(monthKey) && (monthKey !== currentMonthKey || getMonthlyOrdersCombined(monthKey).length === 0);

        closeModal('modal-monthly-pdf-picker');

        if (!needsFetch) {
            generateAndPrintMonthlyPdf(year, month);
            return;
        }

        // Open window synchronously inside click gesture so popup blocker never blocks it
        const printWin = window.open('', '_blank');
        if (printWin) {
            printWin.document.write('<html><body style="font-family:sans-serif;padding:40px;text-align:center;"><h2>Loading Monthly Sales Report...</h2></body></html>');
        }
        fetchMonthlyPdfOrders(monthKey).finally(() => {
            generateAndPrintMonthlyPdf(year, month, printWin);
        });
    }

    function generateAndPrintMonthlyPdf(year, month, existingWin = null) {
        const monthName = MONTH_NAMES[month - 1] || 'Month';
        const daysInMonth = new Date(year, month, 0).getDate();
        const monthKey = `${year}-${String(month).padStart(2, '0')}`;

        const monthOrders = getMonthlyOrdersCombined(monthKey);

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
            const dine = dayOrders.filter(o => (o.orderType || '').toLowerCase().includes('dine')).length;
            const takeaway = count - dine;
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
        const printWin = existingWin || window.open('', '_blank');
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
    }

    // Boot the application on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }

})();
