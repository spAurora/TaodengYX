#Requires -Version 7
[CmdletBinding()]
param(
  [string] $Version='2.5.0',
  [string] $Source=(Join-Path $PSScriptRoot '..\..\outputs'),
  [string] $Package=(Join-Path $Source "TaodengYX-$Version-windows-x64.msi")
)
Set-StrictMode -Version Latest
$ErrorActionPreference='Stop'
$Source=(Resolve-Path -LiteralPath $Source).Path
$Package=(Resolve-Path -LiteralPath $Package).Path
$installer=New-Object -ComObject WindowsInstaller.Installer
$database=$installer.GetType().InvokeMember('OpenDatabase','InvokeMethod',$null,$installer,@([string]$Package,0))
function Read-InstallerColumn([string] $Query) {
  $view=$database.GetType().InvokeMember('OpenView','InvokeMethod',$null,$database,@([string]$Query))
  $null=$view.GetType().InvokeMember('Execute','InvokeMethod',$null,$view,$null)
  while ($null -ne ($record=$view.GetType().InvokeMember('Fetch','InvokeMethod',$null,$view,$null))) {
    $record.GetType().InvokeMember('StringData','GetProperty',$null,$record,@(1))
  }
  $null=$view.GetType().InvokeMember('Close','InvokeMethod',$null,$view,$null)
}
$expected=Get-Content -LiteralPath (Join-Path $PSScriptRoot 'payload.txt')
if ((Read-InstallerColumn "SELECT Value FROM Property WHERE Property = 'ProductName'") -ne '桃灯夜行') {throw 'Unexpected product'}
if ((Read-InstallerColumn "SELECT Value FROM Property WHERE Property = 'ProductVersion'") -ne $Version) {throw 'Version mismatch'}
if ((Read-InstallerColumn "SELECT Value FROM Property WHERE Property = 'UpgradeCode'") -ne '{807608FB-9FE3-41EC-A1C4-97C9FCA5E449}') {throw 'Upgrade identity mismatch'}
if ((Read-InstallerColumn "SELECT Value FROM Property WHERE Property = 'ALLUSERS'")) {throw 'Machine installation is not expected'}
if (@(Read-InstallerColumn "SELECT ActionProperty FROM Upgrade").Count -lt 2) {throw 'Missing upgrade or downgrade safeguard'}
$shortcuts=@(Read-InstallerColumn "SELECT Target FROM Shortcut")
if ($shortcuts.Count -ne 3 -or $shortcuts -notcontains '[GameHome]桃灯夜行.exe' -or $shortcuts -notcontains '[GameHome]攻略研究与单机设计手册.html') {throw 'Shortcut validation failed'}
if (@(Read-InstallerColumn "SELECT FileName FROM File").Count -ne $expected.Count) {throw 'MSI file count mismatch'}
if (@(Read-InstallerColumn "SELECT Directory FROM Directory") -contains 'Player2') {throw 'Unexpected save directory'}
if (@(Read-InstallerColumn "SELECT Dialog FROM Dialog") -notcontains 'Overview') {throw 'Install overview dialog missing'}
if (@(Read-InstallerColumn "SELECT FileName FROM RemoveFile" | Where-Object {$_})) {throw 'Unexpected explicit file deletion'}
$summary=$database.GetType().InvokeMember('SummaryInformation','GetProperty',$null,$database,@(0))
$template=$summary.GetType().InvokeMember('Property','GetProperty',$null,$summary,@(7))
if ($template -ne 'x64;2052') {throw "Unexpected MSI target $template"}
Write-Host "MSI metadata verified ($Version, $template, per-user, three shortcuts, upgrade and downgrade conditions)."

# Administrative image only. Do not install or register the product on this computer.
$stage=Join-Path ([IO.Path]::GetTempPath()) ('taodeng-verify-'+[Guid]::NewGuid().ToString('N'))
$null=New-Item -ItemType Directory -Path $stage
try {
  $options='/a "'+$Package+'" /qn /norestart TARGETDIR="'+$stage+'"'
  $process=Start-Process -FilePath "$env:SystemRoot\System32\msiexec.exe" -ArgumentList $options -WindowStyle Hidden -PassThru -Wait
  if ($process.ExitCode -ne 0) {throw "MSI extraction failed with code $($process.ExitCode)"}
  $dir=Join-Path $stage 'Programs\TaodengYX'
  if (@(Get-ChildItem -LiteralPath $dir -Recurse -File).Count -ne $expected.Count) {throw 'Extracted file count mismatch'}
  foreach ($name in $expected) {
    $actual=(Get-FileHash -LiteralPath (Join-Path $dir $name)).Hash
    if ($actual -ne (Get-FileHash -LiteralPath (Join-Path $Source $name)).Hash) {throw "Installed file differs from its source: $name"}
  }
  Write-Host "PASS  $($expected.Count) of $($expected.Count) extracted files matched by SHA-256."
  Get-FileHash -LiteralPath $Package -Algorithm SHA256
} finally {
  $tmpPath=[IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\')
  if (((Split-Path $stage -Parent) -eq $tmpPath) -and ((Split-Path $stage -Leaf) -match '^taodeng-verify-[0-9a-f]{32}$')) {
    Remove-Item -LiteralPath $stage -Recurse -Force
  }
}
