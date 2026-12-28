with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Update itemsRows padding from 3.5pt to 1.2pt and line-height from 1.25 to 1.15
old_row = """                <tr>
                    <td style="text-align:left; vertical-align:top; width:115pt; padding:3.5pt 0; font-size:11.5pt; font-weight:700; color:#000000; line-height:1.25; word-break:break-word;">
                        ${itemName}${variant}
                    </td>
                    <td style="text-align:left; vertical-align:top; width:45pt; padding:3.5pt 0; font-size:11.0pt; font-weight:400; color:#000000;">
                        ${note}
                    </td>
                    <td style="text-align:right; vertical-align:top; width:35pt; padding:3.5pt 0; padding-right:8pt; font-size:12.0pt; font-weight:600; color:#000000;">
                        ${qty}
                    </td>
                </tr>"""

new_row = """                <tr>
                    <td style="text-align:left; vertical-align:top; width:115pt; padding:1.2pt 0; font-size:11.5pt; font-weight:700; color:#000000; line-height:1.15; word-break:break-word;">
                        ${itemName}${variant}
                    </td>
                    <td style="text-align:left; vertical-align:top; width:45pt; padding:1.2pt 0; font-size:11.0pt; font-weight:400; color:#000000;">
                        ${note}
                    </td>
                    <td style="text-align:right; vertical-align:top; width:35pt; padding:1.2pt 0; padding-right:8pt; font-size:12.0pt; font-weight:600; color:#000000;">
                        ${qty}
                    </td>
                </tr>"""

# 2. Update centered header line-height and margin-bottom
old_header = """                    <!-- Centered Header matching sample KOT slip -->
                    <div style="text-align:center; line-height:1.25; margin-bottom:5pt;">
                        <div style="font-size:11.5pt; font-weight:400; color:#000000; margin-bottom:2pt; letter-spacing:0.3px;">${dateStr} ${timeStr}</div>
                        <div style="font-size:12.0pt; font-weight:500; color:#000000; margin-bottom:2pt; letter-spacing:0.3px;">KOT - ${kotNum}</div>
                        <div style="font-size:13.0pt; font-weight:700; color:#000000; margin-bottom:1.5pt;">${typeText}</div>
                        ${tableText ? `<div style="font-size:13.0pt; font-weight:700; color:#000000;">${tableText}</div>` : ''}
                    </div>

                    <!-- Dashed Divider matching photo -->
                    <div style="border-top:1.2pt dashed #000000; margin:5pt 0 5pt 0;"></div>"""

new_header = """                    <!-- Centered Header with decreased vertical space -->
                    <div style="text-align:center; line-height:1.15; margin-bottom:3pt;">
                        <div style="font-size:11.5pt; font-weight:400; color:#000000; margin-bottom:0.5pt; letter-spacing:0.3px;">${dateStr} ${timeStr}</div>
                        <div style="font-size:12.0pt; font-weight:500; color:#000000; margin-bottom:0.5pt; letter-spacing:0.3px;">KOT - ${kotNum}</div>
                        <div style="font-size:13.0pt; font-weight:700; color:#000000; margin-bottom:0.5pt;">${typeText}</div>
                        ${tableText ? `<div style="font-size:13.0pt; font-weight:700; color:#000000;">${tableText}</div>` : ''}
                    </div>

                    <!-- Dashed Divider matching photo -->
                    <div style="border-top:1.2pt dashed #000000; margin:4pt 0 3pt 0;"></div>"""

assert old_row in code, "old_row not found"
assert old_header in code, "old_header not found"

code = code.replace(old_row, new_row)
code = code.replace(old_header, new_header)

with open(r'C:\Users\PC\.gemini\antigravity\scratch\crafty-bean-pos\app.js', 'w', encoding='utf-8') as f:
    f.write(code)

print("Updated app.js with compact KOT spacing successfully!")
