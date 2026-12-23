#Requires -Version 7
[CmdletBinding()]
param(
  [ValidatePattern('^[0-9]+\.[0-9]+\.[0-9]+$')][string] $Version='2.3.0',
  [string] $Source=(Join-Path $PSScriptRoot '..\..\outputs'),
  [string] $Destination=$Source,
  [string] $WixZip=(Join-Path ([IO.Path]::GetTempPath()) 'Taodeng-WiX3141\wix.zip')
)
Set-StrictMode -Version Latest
$ErrorActionPreference='Stop'
$Source=(Resolve-Path -LiteralPath $Source).Path
$Destination=[IO.Path]::GetFullPath($Destination,$PWD.Path)
$WixZip=[IO.Path]::GetFullPath($WixZip,$PWD.Path)
$ver=[Version]::Parse($Version)
if ($ver.Major -gt 255 -or $ver.Minor -gt 255 -or $ver.Build -gt 65535) {throw 'MSI version must not exceed 255.255.65535.'}
# Keep the same product identity for rebuilds, while new versions get new ProductCodes.
$productCode='8345C6E2-CBD7-4749-94B7-C423{0:X2}{1:X2}{2:X4}' -f $ver.Major,$ver.Minor,$ver.Build
$inputFiles=Get-Content -LiteralPath (Join-Path $PSScriptRoot 'payload.txt')
foreach ($name in $inputFiles) {
  if (!(Test-Path -LiteralPath (Join-Path $Source $name) -PathType Leaf)) {throw "缺少文件 $name"}
}
$archiveHash='6AC824E1642D6F7277D0ED7EA09411A508F6116BA6FAE0AA5F2C7DAA2FF43D31'
if (!(Test-Path -LiteralPath $WixZip -PathType Leaf)) {
  $null=New-Item -ItemType Directory -Force -Path (Split-Path $WixZip -Parent)
  Write-Host 'Downloading WiX 3.14.1 binary build tools to the local cache'
  $tmpFile=$WixZip+'.'+([Guid]::NewGuid().ToString('N'))+'.tmp'
  Invoke-WebRequest 'https://github.com/wixtoolset/wix3/releases/download/wix3141rtm/wix314-binaries.zip' -OutFile $tmpFile -TimeoutSec 300 -MaximumRetryCount 2
  if ((Get-FileHash -LiteralPath $tmpFile).Hash -ne $archiveHash) {throw 'WiX 下载文件校验失败'}
  Move-Item -LiteralPath $tmpFile -Destination $WixZip
}
if ((Get-FileHash -LiteralPath $WixZip).Hash -ne $archiveHash) {throw 'WiX 3.14.1 文件校验失败，请使用官方 wix314-binaries.zip。'}
$null=New-Item -ItemType Directory -Path $Destination -Force
$stage=Join-Path ([IO.Path]::GetTempPath()) ('taodeng-build-'+[Guid]::NewGuid().ToString('N'))
$null=New-Item -ItemType Directory -Path $stage
$tools=Join-Path $stage 'wix'
$filename="TaodengYX-$Version-windows-x64.msi"
try {
  [IO.Compression.ZipFile]::ExtractToDirectory($WixZip,$tools)
  $obj=Join-Path $stage 'Game.wixobj'
  $tempMsi=Join-Path $stage $filename
  & (Join-Path $tools 'candle.exe') -nologo -arch x64 "-dVersion=$Version" "-dProductCode=$productCode" "-dSource=$Source" -out $obj (Join-Path $PSScriptRoot 'Game.wxs')
  if ($LASTEXITCODE) {throw 'WiX candle failed'}
  # ICE91 concerns machine-wide provisioning. This package is intentionally per-user only.
  & (Join-Path $tools 'light.exe') -nologo -spdb -sice:ICE91 -ext (Join-Path $tools 'WixUIExtension.dll') -cultures:zh-CN -out $tempMsi $obj
  if ($LASTEXITCODE) {throw 'WiX light failed'}
  Copy-Item -LiteralPath $tempMsi -Destination (Join-Path $Destination $filename) -Force
  Get-Item -LiteralPath (Join-Path $Destination $filename)
} finally {
  $tmpPath=[IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\')
  if (((Split-Path $stage -Parent) -eq $tmpPath) -and ((Split-Path $stage -Leaf) -match '^taodeng-build-[0-9a-f]{32}$')) {
    Remove-Item -LiteralPath $stage -Recurse -Force
  }
}
