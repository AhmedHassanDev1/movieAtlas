# Exports the deck to PDF with PowerPoint. -Png <dir> also writes one image per slide for review.
param([string]$Png)
$ErrorActionPreference = 'Stop'
$out = Join-Path (Split-Path $PSScriptRoot -Parent) 'out'
$app = New-Object -ComObject PowerPoint.Application
$wasOpen = $app.Presentations.Count -gt 0
$deck = $app.Presentations.Open((Join-Path $out 'Movie-Atlas-Presentation.pptx'), -1, 0, 0)
try {
  $deck.SaveAs((Join-Path $out 'Movie-Atlas-Presentation.pdf'), 32)
  if ($Png) { $deck.Export($Png, 'PNG', 1600, 900) }
  "exported $($deck.Slides.Count) slides"
} finally {
  $deck.Close()
  if (-not $wasOpen) { $app.Quit() }
}
