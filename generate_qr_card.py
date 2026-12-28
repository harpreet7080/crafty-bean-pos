import os
import shutil
import qrcode
from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image as RLImage, KeepTogether, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

# Register fonts
pdfmetrics.registerFont(TTFont('SegoeUI', r'C:\Windows\Fonts\segoeui.ttf'))
pdfmetrics.registerFont(TTFont('SegoeUI-Bold', r'C:\Windows\Fonts\segoeuib.ttf'))
pdfmetrics.registerFont(TTFont('SegoeUI-Italic', r'C:\Windows\Fonts\segoeuii.ttf'))

MENU_URL = "https://crafty-bean-qr-menu.vercel.app"

def generate_qr_assets():
    qr_path = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\menu_qr.png'
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=12,
        border=2,
    )
    qr.add_data(MENU_URL)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0f172a", back_color="white")
    img.save(qr_path)
    print(f"Generated QR Code image at {qr_path}")
    return qr_path

def build_qr_stand_pdf(qr_image_path, output_paths):
    styles = getSampleStyleSheet()

    brand_style = ParagraphStyle(
        'QRBrand',
        fontName='SegoeUI-Bold',
        fontSize=26,
        leading=30,
        textColor=colors.HexColor('#0f172a'),
        alignment=TA_CENTER
    )

    tagline_style = ParagraphStyle(
        'QRTagline',
        fontName='SegoeUI',
        fontSize=11,
        leading=15,
        textColor=colors.HexColor('#64748b'),
        alignment=TA_CENTER
    )

    headline_style = ParagraphStyle(
        'QRHeadline',
        fontName='SegoeUI-Bold',
        fontSize=18,
        leading=22,
        textColor=colors.HexColor('#0284c7'),
        alignment=TA_CENTER
    )

    subhead_style = ParagraphStyle(
        'QRSubhead',
        fontName='SegoeUI',
        fontSize=10.5,
        leading=15,
        textColor=colors.HexColor('#334155'),
        alignment=TA_CENTER
    )

    badge_style = ParagraphStyle(
        'QRBadge',
        fontName='SegoeUI-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.white,
        alignment=TA_CENTER
    )

    box_label_style = ParagraphStyle(
        'QRBoxLabel',
        fontName='SegoeUI-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor('#64748b'),
        alignment=TA_CENTER
    )

    box_val_style = ParagraphStyle(
        'QRBoxVal',
        fontName='SegoeUI-Bold',
        fontSize=13,
        leading=16,
        textColor=colors.HexColor('#0f172a'),
        alignment=TA_CENTER
    )

    url_style = ParagraphStyle(
        'QRUrl',
        fontName='SegoeUI',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor('#0284c7'),
        alignment=TA_CENTER
    )

    story = []

    # Outer decorative frame table (card layout)
    # A4 printable area width ~530pt, height ~760pt
    # Let's create two side-by-side or stacked tent cards on one A4 page, or one prominent tabletop card
    
    # We will build a gorgeous Table Tent Card (width: 380pt, centered)
    card_elements = []

    # 1. Top pill badge
    badge_table = Table([[Paragraph("DIGITAL MENU & ORDERING", badge_style)]], colWidths=[180])
    badge_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#0f172a')),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    
    # Centering container for badge
    card_elements.append(Table([[badge_table]], colWidths=[380], style=[('ALIGN', (0,0), (-1,-1), 'CENTER')]))
    card_elements.append(Spacer(1, 10))

    # 2. Brand Name
    card_elements.append(Paragraph("AMERICAN BRO", brand_style))
    card_elements.append(Paragraph("Café &amp; Pizza &bull; Fresh Dough Pizzas &bull; Burgers &bull; Shakes", tagline_style))
    card_elements.append(Spacer(1, 14))

    # 3. Divider
    card_elements.append(HRFlowable(width="80%", thickness=1, color=colors.HexColor("#e2e8f0"), spaceAfter=14))

    # 4. Action Headline
    card_elements.append(Paragraph("SCAN TO VIEW DIGITAL MENU", headline_style))
    card_elements.append(Spacer(1, 4))
    card_elements.append(Paragraph("Point your phone's camera at the QR code below to browse all items, prices, sizes & add-ons.", subhead_style))
    card_elements.append(Spacer(1, 14))

    # 5. QR Code Image with Border
    qr_img = RLImage(qr_image_path, width=170, height=170)
    qr_wrapper = Table([[qr_img]], colWidths=[186])
    qr_wrapper.setStyle(TableStyle([
        ('BOX', (0, 0), (-1, -1), 1.5, colors.HexColor('#0284c7')),
        ('BACKGROUND', (0, 0), (-1, -1), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('RIGHTPADDING', (0, 0), (-1, -1), 8),
    ]))
    card_elements.append(Table([[qr_wrapper]], colWidths=[380], style=[('ALIGN', (0,0), (-1,-1), 'CENTER')]))
    card_elements.append(Spacer(1, 8))

    # 6. Direct link fallback
    card_elements.append(Paragraph(f"or visit: <u>{MENU_URL}</u>", url_style))
    card_elements.append(Spacer(1, 14))

    # 7. Bottom Table Info Boxes (Table Number + Wi-Fi)
    info_table_data = [
        [
            Paragraph("TABLE NUMBER", box_label_style),
            Paragraph("FREE WI-FI", box_label_style)
        ],
        [
            Paragraph("TABLE # ____", box_val_style),
            Paragraph("AmericanBro_Guest", box_val_style)
        ]
    ]
    info_table = Table(info_table_data, colWidths=[160, 160])
    info_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f8fafc')),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#cbd5e1')),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e2e8f0')),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    card_elements.append(Table([[info_table]], colWidths=[380], style=[('ALIGN', (0,0), (-1,-1), 'CENTER')]))
    card_elements.append(Spacer(1, 14))

    # 8. Bottom Note
    card_elements.append(Paragraph("100% Contactless &bull; Always Updated &bull; No App Required", tagline_style))

    # Wrap the entire card in an elegant border box
    outer_card = Table([[card_elements]], colWidths=[420])
    outer_card.setStyle(TableStyle([
        ('BOX', (0, 0), (-1, -1), 2, colors.HexColor('#0f172a')),
        ('BACKGROUND', (0, 0), (-1, -1), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('TOPPADDING', (0, 0), (-1, -1), 22),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 20),
        ('LEFTPADDING', (0, 0), (-1, -1), 20),
        ('RIGHTPADDING', (0, 0), (-1, -1), 20),
    ]))

    story.append(Spacer(1, 20))
    story.append(Table([[outer_card]], colWidths=[539], style=[('ALIGN', (0,0), (-1,-1), 'CENTER')]))

    for p in output_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        doc = SimpleDocTemplate(
            p,
            pagesize=A4,
            leftMargin=28,
            rightMargin=28,
            topMargin=28,
            bottomMargin=28
        )
        doc.build(story)
        print(f"Generated Table Tent Card PDF at {p}")

if __name__ == '__main__':
    qr_img = generate_qr_assets()
    local_pdf = r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\Crafty_Bean_Table_QR_Stand.pdf'
    artifact_pdf = r'C:\Users\PC\.gemini\antigravity\brain\71c18a57-7ef6-4922-a67e-da7aabbd455d\Crafty_Bean_Table_QR_Stand.pdf'
    build_qr_stand_pdf(qr_img, [local_pdf])
    shutil.copyfile(local_pdf, artifact_pdf)
    print("Copied to artifact directory.")
