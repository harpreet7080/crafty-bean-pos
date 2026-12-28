import json
import os
import shutil
import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

# Register TrueType Fonts for native Unicode & Indian Rupee (₹) support
pdfmetrics.registerFont(TTFont('SegoeUI', r'C:\Windows\Fonts\segoeui.ttf'))
pdfmetrics.registerFont(TTFont('SegoeUI-Bold', r'C:\Windows\Fonts\segoeuib.ttf'))
pdfmetrics.registerFont(TTFont('SegoeUI-Italic', r'C:\Windows\Fonts\segoeuii.ttf'))
pdfmetrics.registerFont(TTFont('SegoeUI-BoldItalic', r'C:\Windows\Fonts\segoeuiz.ttf'))
pdfmetrics.registerFontFamily(
    'SegoeUI',
    normal='SegoeUI',
    bold='SegoeUI-Bold',
    italic='SegoeUI-Italic',
    boldItalic='SegoeUI-BoldItalic'
)

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("SegoeUI", 8)
        self.setFillColor(colors.HexColor("#64748b"))
        
        # Footer dividing line
        self.setStrokeColor(colors.HexColor("#e2e8f0"))
        self.setLineWidth(0.6)
        self.line(28, 28, A4[0] - 28, 28)
        
        # Footer branding & page numbering
        self.drawString(28, 17, "Crafty Bean POS • Official Menu & Variant Price Catalog")
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(A4[0] - 28, 17, page_str)
        
        # Running top header for subsequent pages
        if self._pageNumber > 1:
            self.drawString(28, A4[1] - 22, "Crafty Bean • Full Item Catalog & Sizing Breakdown")
            date_str = datetime.datetime.now().strftime("%d %b %Y")
            self.drawRightString(A4[0] - 28, A4[1] - 22, f"Active Price List • {date_str}")
            self.line(28, A4[1] - 25, A4[0] - 28, A4[1] - 25)
            
        self.restoreState()

def build_pdf(output_path):
    with open('categories_dump.json', 'r', encoding='utf-8') as f:
        categories = json.load(f)

    with open('items_dump.json', 'r', encoding='utf-8') as f:
        items = json.load(f)

    # Group items by category
    grouped = {c['id']: [] for c in categories}
    for item in items:
        cid = item.get('categoryId')
        if cid == 'cat_extra':
            cid = 'cat_extras'
        if cid in grouped:
            grouped[cid].append(item)
        elif 'cat_extras' in grouped:
            grouped['cat_extras'].append(item)
        else:
            grouped.setdefault('other', []).append(item)

    # Sort items within category
    for cid in grouped:
        grouped[cid].sort(key=lambda x: (x.get('order', 999), x.get('name', '')))

    # Typography Styles
    title_style = ParagraphStyle(
        'DocTitle',
        fontName='SegoeUI-Bold',
        fontSize=18,
        leading=22,
        textColor=colors.HexColor('#0f172a')
    )
    
    meta_style = ParagraphStyle(
        'MetaBox',
        fontName='SegoeUI',
        fontSize=8.5,
        leading=12.5,
        textColor=colors.HexColor('#334155'),
        alignment=TA_RIGHT
    )

    cat_title_style = ParagraphStyle(
        'CatTitle',
        fontName='SegoeUI-Bold',
        fontSize=10.5,
        leading=13,
        textColor=colors.white
    )

    cat_badge_style = ParagraphStyle(
        'CatBadge',
        fontName='SegoeUI-Bold',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#93c5fd'),
        alignment=TA_RIGHT
    )

    col_header_style = ParagraphStyle(
        'ColHeader',
        fontName='SegoeUI-Bold',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor('#1e293b')
    )
    col_header_center = ParagraphStyle(
        'ColHeaderC',
        parent=col_header_style,
        alignment=TA_CENTER
    )

    item_idx_style = ParagraphStyle(
        'ItemIdx',
        fontName='SegoeUI',
        fontSize=8,
        leading=10,
        textColor=colors.HexColor('#64748b'),
        alignment=TA_CENTER
    )

    item_code_style = ParagraphStyle(
        'ItemCode',
        fontName='SegoeUI-Bold',
        fontSize=8,
        leading=10,
        textColor=colors.HexColor('#0284c7'),
        alignment=TA_CENTER
    )

    item_name_style = ParagraphStyle(
        'ItemName',
        fontName='SegoeUI-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor('#0f172a')
    )

    price_style = ParagraphStyle(
        'ItemPrice',
        fontName='SegoeUI',
        fontSize=8.5,
        leading=11.5,
        textColor=colors.HexColor('#0f172a')
    )

    stock_badge_style = ParagraphStyle(
        'StockBadge',
        fontName='SegoeUI-Bold',
        fontSize=8,
        leading=10,
        alignment=TA_CENTER
    )

    story = []

    # 1. Document Header Banner
    today_str = datetime.datetime.now().strftime("%A, %d %B %Y")
    total_items = len(items)
    items_with_var = sum(1 for i in items if i.get('variants'))

    header_table = Table([
        [
            Paragraph("<b>CRAFTY BEAN</b><br/><font size='13' color='#0284c7'><b>Full Menu, Sizing & Variant Price Catalog</b></font><br/><font size='8' color='#64748b'>Detailed breakdown of all categories, base prices, variant sizes & optional add-ons</font>", title_style),
            Paragraph(f"<b>Catalog Date:</b> {today_str}<br/><b>Total Dishes:</b> {total_items} Items<br/><b>Items with Sizing:</b> {items_with_var} Items<br/><b>Currency:</b> INR (₹)", meta_style)
        ]
    ], colWidths=[335, 204])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 6))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#0284c7"), spaceAfter=10))

    global_counter = 1

    # 2. Category Sections
    for cat in categories:
        cid = cat['id']
        cat_items = grouped.get(cid, [])
        if not cat_items:
            continue

        cat_name = cat['name']
        cat_banner = Table([
            [
                Paragraph(f"&nbsp;<b>{cat_name.upper()}</b>", cat_title_style),
                Paragraph(f"{len(cat_items)} Items&nbsp;", cat_badge_style)
            ]
        ], colWidths=[420, 119])
        cat_banner.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#0f172a')),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('TOPPADDING', (0, 0), (-1, -1), 3.5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 3.5),
            ('LEFTPADDING', (0, 0), (-1, -1), 3),
            ('RIGHTPADDING', (0, 0), (-1, -1), 3),
        ]))

        # Table rows: Col 0: # (22), Col 1: Code (40), Col 2: Name/Desc (222), Col 3: Price/Variants (210), Col 4: Status (45) -> Total 539pt
        table_rows = [
            [
                Paragraph("<b>#</b>", col_header_center),
                Paragraph("<b>Code</b>", col_header_center),
                Paragraph("<b>Dish Name & Description</b>", col_header_style),
                Paragraph("<b>Pricing, Variants & Sizes</b>", col_header_style),
                Paragraph("<b>Status</b>", col_header_center)
            ]
        ]

        for it in cat_items:
            idx_flow = Paragraph(str(global_counter), item_idx_style)
            code_flow = Paragraph(it.get('shortCode') or '-', item_code_style)
            global_counter += 1

            # Veg / Non-Veg tag
            is_veg = it.get('isVeg', True)
            type_tag = "<font color='#16a34a'><b>[VEG]</b></font>" if is_veg else "<font color='#dc2626'><b>[NON-VEG]</b></font>"
            name_text = f"{it.get('name', 'Unnamed')} &nbsp;{type_tag}"
            
            desc_text = it.get('description', '').strip()
            if desc_text:
                name_cell = f"{name_text}<br/><font color='#64748b' size='7.5'><i>{desc_text}</i></font>"
            else:
                name_cell = name_text
            name_flow = Paragraph(name_cell, item_name_style)

            # Pricing, variants & add-ons
            variants = it.get('variants')
            base_price = it.get('price', 0)
            addons = it.get('addons', [])

            price_blocks = []
            if variants and isinstance(variants, list) and len(variants) > 0:
                var_strs = []
                for v in variants:
                    v_name = v.get('name', 'Standard')
                    v_price = v.get('price', 0)
                    var_strs.append(f"<b>{v_name}:</b> <font color='#0284c7'>₹{v_price}</font>")
                price_blocks.append(" &nbsp;&bull;&nbsp; ".join(var_strs))
            else:
                price_blocks.append(f"<font size='9.5' color='#0284c7'><b>₹{base_price}</b></font>")

            # Addons
            if addons and isinstance(addons, list) and len(addons) > 0:
                addon_strs = []
                for a in addons:
                    a_name = a.get('name', '')
                    a_price = a.get('price', 0)
                    m_price = a.get('mediumPrice')
                    if m_price and m_price != a_price:
                        addon_strs.append(f"{a_name} (+₹{a_price} / +₹{m_price})")
                    else:
                        addon_strs.append(f"{a_name} (+₹{a_price})")
                price_blocks.append(f"<font size='7' color='#475569'><b>Addons:</b> {', '.join(addon_strs)}</font>")

            price_flow = Paragraph("<br/>".join(price_blocks), price_style)

            # Status
            in_stock = it.get('inStock', True)
            if in_stock:
                status_flow = Paragraph("<font color='#16a34a'><b>In Stock</b></font>", stock_badge_style)
            else:
                status_flow = Paragraph("<font color='#ef4444'><b>Out (86)</b></font>", stock_badge_style)

            table_rows.append([idx_flow, code_flow, name_flow, price_flow, status_flow])

        items_table = Table(table_rows, colWidths=[22, 40, 222, 210, 45], repeatRows=1)
        
        t_style = [
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f1f5f9')),
            ('LINEBELOW', (0, 0), (-1, 0), 1, colors.HexColor('#cbd5e1')),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('TOPPADDING', (0, 0), (-1, -1), 3.5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 3.5),
            ('LEFTPADDING', (0, 0), (-1, -1), 3),
            ('RIGHTPADDING', (0, 0), (-1, -1), 3),
            ('INNERGRID', (0, 0), (-1, -1), 0.3, colors.HexColor('#e2e8f0')),
            ('BOX', (0, 0), (-1, -1), 0.7, colors.HexColor('#cbd5e1')),
        ]
        
        for r_idx in range(1, len(table_rows)):
            bg = colors.white if r_idx % 2 == 1 else colors.HexColor('#f8fafc')
            t_style.append(('BACKGROUND', (0, r_idx), (-1, r_idx), bg))

        items_table.setStyle(TableStyle(t_style))

        # Add category banner & table
        story.append(cat_banner)
        story.append(items_table)
        story.append(Spacer(1, 9))

    doc = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        leftMargin=28,
        rightMargin=28,
        topMargin=32,
        bottomMargin=36
    )
    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"Generated PDF successfully at: {output_path} ({os.path.getsize(output_path)} bytes)")

if __name__ == '__main__':
    local_pdf = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\Crafty_Bean_Complete_Menu_Catalog.pdf'
    artifact_pdf = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\Crafty_Bean_Complete_Menu_Catalog.pdf'
    build_pdf(local_pdf)
    shutil.copyfile(local_pdf, artifact_pdf)
    print(f"Copied to artifact path: {artifact_pdf} ({os.path.getsize(artifact_pdf)} bytes)")
