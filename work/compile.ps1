param([switch]$QA)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$out=Join-Path $root 'outputs'
$dest=if($QA){Join-Path $PSScriptRoot 'window_check'}else{$out}
$lib=Join-Path $dest '游戏组件'
New-Item -ItemType Directory -Path $lib -Force | Out-Null
foreach($file in @('LICENSE.txt','NOTICE.txt','Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll')){
 Copy-Item -LiteralPath (Join-Path $PSScriptRoot "wv2/$file") -Destination $lib
}
$exe=Join-Path $dest '桃灯夜行.exe'
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$opts=@('/nologo','/optimize+','/target:winexe','/platform:x64','/codepage:65001','/reference:System.Windows.Forms.dll','/reference:System.Drawing.dll',"/reference:$lib\Microsoft.Web.WebView2.Core.dll","/reference:$lib\Microsoft.Web.WebView2.WinForms.dll","/out:$exe")
if($QA){
 Copy-Item -LiteralPath (Join-Path $out '桃灯夜行.html') -Destination $dest
 $opts+='/define:QA'
}
$opts+=Join-Path $PSScriptRoot 'GameWindow.cs'
if($QA){$opts+=Join-Path $PSScriptRoot 'CheckWindow.cs'}
& $compiler @opts
if($LASTEXITCODE -ne 0){throw '构建失败'}
Get-Item -LiteralPath $exe | Select-Object FullName,Length
