Add-Type -AssemblyName System.Drawing

$bmp = New-Object System.Drawing.Bitmap(128, 128)
$graphics = [System.Drawing.Graphics]::FromImage($bmp)
$graphics.SmoothingMode = 'AntiAlias'

# Red background
$redBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(220, 40, 40))
$graphics.FillRectangle($redBrush, 0, 0, 128, 128)

# Draw rounded corners effect - fill corners with transparency
# Draw speaker symbol in white
$whiteBrush = [System.Drawing.Brushes]::White
$whiteFont = New-Object System.Drawing.Font('Segoe UI Emoji', 50, [System.Drawing.FontStyle]::Regular)
$sf = New-Object System.Drawing.StringFormat
$sf.Alignment = 'Center'
$sf.LineAlignment = 'Center'
$rect = New-Object System.Drawing.RectangleF(0, 5, 128, 128)
$graphics.DrawString('!!', $whiteFont, $whiteBrush, $rect, $sf)

# Yellow exclamation
$yellowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 215, 0))
$excFont = New-Object System.Drawing.Font('Segoe UI', 28, [System.Drawing.FontStyle]::Bold)
$graphics.DrawString('ERR', $excFont, $yellowBrush, 14, 2)

$graphics.Dispose()
$bmp.Save('d:\project\vs-code-extension\media\icon.png', [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
Write-Host 'Icon created successfully'
