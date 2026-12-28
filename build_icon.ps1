Add-Type -AssemblyName System.Drawing

$sourcePath = Join-Path $PSScriptRoot 'logo.png'
$outPngPath = Join-Path $PSScriptRoot 'icon.png'
$outLogoPath = Join-Path $PSScriptRoot 'logo.png'
$outIcoPath = Join-Path $PSScriptRoot 'icon.ico'

# 1. Load source image
$srcImg = [System.Drawing.Image]::FromFile($sourcePath)

# Save high-res master icon.png (512x512)
$masterSize = 512
$masterBmp = New-Object System.Drawing.Bitmap($masterSize, $masterSize)
$mg = [System.Drawing.Graphics]::FromImage($masterBmp)
$mg.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$mg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$mg.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$mg.DrawImage($srcImg, 0, 0, $masterSize, $masterSize)
$masterBmp.Save($outPngPath, [System.Drawing.Imaging.ImageFormat]::Png)
$masterBmp.Save($outLogoPath, [System.Drawing.Imaging.ImageFormat]::Png)
$mg.Dispose()
$masterBmp.Dispose()
Write-Host "Saved high-res icon.png and logo.png ($masterSize x $masterSize)"

# 2. Build multi-resolution ICO with sizes: 256, 128, 64, 48, 32, 24, 16
$sizes = @(256, 128, 64, 48, 32, 24, 16)
$pngDataList = New-Object System.Collections.ArrayList

foreach ($sz in $sizes) {
    $bmp = New-Object System.Drawing.Bitmap($sz, $sz)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($srcImg, 0, 0, $sz, $sz)
    $ms = New-Object System.IO.MemoryStream
    $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $bytes = $ms.ToArray()
    
    $obj = New-Object PSObject -Property @{
        Size = $sz
        Data = $bytes
    }
    $null = $pngDataList.Add($obj)
    
    $ms.Dispose()
    $g.Dispose()
    $bmp.Dispose()
}

$srcImg.Dispose()

# Write ICO file
$fs = [System.IO.File]::Create($outIcoPath)
$bw = New-Object System.IO.BinaryWriter($fs)

# Header: 6 bytes
$bw.Write([UInt16]0) # Reserved
$bw.Write([UInt16]1) # Icon type
$bw.Write([UInt16]$pngDataList.Count) # Count of images

# Calculate offset for first image data:
# header = 6 bytes, each directory entry = 16 bytes
$currentOffset = 6 + (16 * $pngDataList.Count)

# Write Directory Entries
foreach ($entry in $pngDataList) {
    $sz = $entry.Size
    $data = $entry.Data
    
    $wByte = if ($sz -ge 256) { [Byte]0 } else { [Byte]$sz }
    $hByte = if ($sz -ge 256) { [Byte]0 } else { [Byte]$sz }
    
    $bw.Write($wByte)
    $bw.Write($hByte)
    $bw.Write([Byte]0) # Color count
    $bw.Write([Byte]0) # Reserved
    $bw.Write([UInt16]1) # Planes
    $bw.Write([UInt16]32) # Bit depth
    $bw.Write([UInt32]$data.Length) # Data length
    $bw.Write([UInt32]$currentOffset) # Offset
    
    $currentOffset += $data.Length
}

# Write Image Payloads
foreach ($entry in $pngDataList) {
    $bw.Write($entry.Data)
}

$bw.Flush()
$bw.Close()
$fs.Close()

Write-Host "Generated multi-resolution icon.ico successfully! File size: $((Get-Item $outIcoPath).Length) bytes"
