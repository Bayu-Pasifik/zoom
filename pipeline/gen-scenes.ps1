# Membuat gambar adegan dengan Z-Image Turbo lewat ComfyUI API.
# Pakai: .\pipeline\gen-scenes.ps1 [-Scenes s01,s02] [-Seeds 101,102,103]
param(
  [string[]]$Scenes,
  [int[]]$Seeds = @(101, 102, 103),
  [string]$Api = 'http://127.0.0.1:8188',
  [string]$OutRoot = 'D:/Comfy-Desktop/ComfyUI-Shared/output'
)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$cfg = Get-Content "$PSScriptRoot/scenes.json" -Raw | ConvertFrom-Json
$tplText = Get-Content "$PSScriptRoot/workflows/zimage_turbo_t2i.json" -Raw
$outDir = Join-Path $root 'pipeline/work/scenes'
New-Item -ItemType Directory -Force $outDir | Out-Null

foreach ($s in $cfg.scenes) {
  if ($Scenes -and ($Scenes -notcontains $s.id)) { continue }
  foreach ($seed in $Seeds) {
    $name = "$($s.id)_$($s.name)_$seed"
    if (Test-Path "$outDir/$name.png") { Write-Host "skip $name"; continue }
    $g = $tplText | ConvertFrom-Json
    $text = "$($s.prompt), $($cfg.style)"
    $g.'5'.inputs.text = $text
    $g.'7'.inputs.width = $cfg.width
    $g.'7'.inputs.height = $cfg.height
    $g.'8'.inputs.seed = $seed
    $g.'10'.inputs.filename_prefix = "zoom/$name"
    $r = Invoke-RestMethod "$Api/prompt" -Method Post -ContentType 'application/json' -Body (@{ prompt = $g } | ConvertTo-Json -Depth 9)
    $id = $r.prompt_id
    do { Start-Sleep 2; $h = Invoke-RestMethod "$Api/history/$id" } until ($h.$id)
    if ($h.$id.status.status_str -ne 'success') { throw "gagal: $name" }
    $img = $h.$id.outputs.'10'.images[0]
    Copy-Item "$OutRoot/$($img.subfolder)/$($img.filename)" "$outDir/$name.png"
    @{ scene = $s.id; prompt = $text; seed = $seed; width = $cfg.width; height = $cfg.height; steps = 8; cfg = 1; sampler = 'res_multistep'; scheduler = 'simple'; shift = 3; model = 'z_image_turbo_bf16' } |
      ConvertTo-Json | Set-Content "$outDir/$name.json" -Encoding utf8
    Write-Host "ok $name"
  }
}
