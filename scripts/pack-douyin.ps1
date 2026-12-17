# PowerShell 7. This command never uploads or submits a work.
[CmdletBinding()]
param(
 [string]$Root = $PSScriptRoot,
 [string]$Cli,
 [string]$Browser,
 [ValidateSet('main','wife','guess','pig','today','tarot','genshin')][string]$Only,
 [string]$PreviewScript,
 [switch]$Login,
 [switch]$VerifyOnly
)
$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path -LiteralPath $Root).Path
$manifest = Get-Content -LiteralPath (Join-Path $Root 'manifest.json') -Raw -Encoding utf8 | ConvertFrom-Json
$packs = @($manifest | Where-Object { $_.name -match '^douyin-canvas/(main|pig|today|tarot|genshin|guess|wife)\.zip$' })
if (($packs.name | Sort-Object -Unique).Count -ne 7) {throw 'Expected seven Canvas projects'}
foreach ($pack in $packs) {
 $source = Join-Path $Root $pack.name
 if ((Get-FileHash -LiteralPath $source).Hash -ne $pack.sha256) {throw "Mismatched SHA256 $source"}
 $archive=[IO.Compression.ZipFile]::OpenRead($source)
 try{
   if(!$archive.GetEntry('index.html') -or !$archive.GetEntry('main.js')){throw 'Missing Canvas entry'}
   foreach($item in $archive.Entries){
     if($item.FullName -match '(^[/\\]|:|\\|(^|/)\.\.(/|$))'){throw 'Unsafe ZIP path'}
   }
 } finally {$archive.Dispose()}
 Write-Output "Verified $($pack.name)"
}
if($VerifyOnly){return}
if(!$Cli){
 $Cli = (Get-Command douyin-interact-bridge-cli -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1).Source
 if(!$Cli){
   $Cli=Join-Path $HOME 'code/aiwork/toy-publish-tools/douyin-interact-bridge-cli.exe'
   if((Get-FileHash -LiteralPath $Cli).Hash -ne 'D169A173DCCA14909415778564D0FAC2987D74ACA5ED3B25CD8AA33914CB61B2'){throw 'Pass the official Douyin CLI path via -Cli'}
 }
}
if($IsWindows -and !$PreviewScript){
 $PreviewScript=Join-Path $PSScriptRoot 'douyin-preview.mjs'
 if(!(Test-Path -LiteralPath $PreviewScript)){$PreviewScript=Join-Path $PSScriptRoot '../../scripts/douyin-preview.mjs'}
 if(!(Test-Path -LiteralPath $PreviewScript)){$PreviewScript=Join-Path $HOME 'code/aiwork/playpocket/scripts/douyin-preview.mjs'}
 if(!(Test-Path -LiteralPath $PreviewScript)){throw 'Pass -PreviewScript pointing to scripts/douyin-preview.mjs in the installed PlayPocket project'}
}
if(!$Browser){$Browser = Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Microsoft/Edge/Application/msedge.exe'}
if(!(Test-Path -LiteralPath $Browser)){throw 'Set -Browser to your Chrome/Chromium executable'}
& $Cli auth status --json | Out-Null
if($LASTEXITCODE -ne 0){
 if(!$Login){throw 'Douyin authorization required. Use -Login for interactive login.'}
 & $Cli login --wait
 if($LASTEXITCODE -ne 0){throw 'Login incomplete'}
}
$work=Join-Path ([IO.Path]::GetTempPath()) ('playpocket-'+[guid]::NewGuid().ToString('N'))
$template=Join-Path $work 'template'
New-Item -ItemType Directory -Path $work | Out-Null
Write-Output "Reports in $work"
& $Cli template $template --engine canvas --json | Out-Null
if($LASTEXITCODE){throw 'Official template generation failed'}
$target=Join-Path $Root 'douyin'
New-Item -ItemType Directory -Force -Path $target | Out-Null
function Invoke-PocketCheck([string]$Log,[string[]]$Options){
 $raw = & $Cli @Options --json
 $code = $LASTEXITCODE
 $raw | Set-Content -LiteralPath $Log -Encoding utf8
 if($code -or !(($raw -join [Environment]::NewLine | ConvertFrom-Json).ok)){throw "CLI check failed. See $Log"}
}
foreach ($pack in ($packs | Sort-Object {if($_.name -match 'guess'){0}else{1}})) {
 $id = [IO.Path]::GetFileNameWithoutExtension($pack.name)
 if($Only -and $id -ne $Only){continue}
 $dir = Join-Path $work $id
 [IO.Compression.ZipFile]::ExtractToDirectory((Join-Path $Root $pack.name), $dir)
 Copy-Item -LiteralPath (Join-Path $template 'douyin-interact-bridge-sdk.js') -Destination $dir
 $html = Join-Path $dir 'index.html'
 $index = Get-Content -LiteralPath $html -Raw -Encoding utf8
 $index.Replace('</head>','<script src="douyin-interact-bridge-sdk.js"></script></head>') | Set-Content -LiteralPath $html -Encoding utf8NoBOM
 $candidate=Join-Path $work "$id.zip"
 Invoke-PocketCheck (Join-Path $work "$id-check.json") @('check',$dir)
 Invoke-PocketCheck (Join-Path $work "$id-pack.json") @('pack',$dir,'--out',$candidate)
 $archive=[IO.Compression.ZipFile]::OpenRead($candidate)
 try{
   if(!$archive.GetEntry('game.js') -or (Get-Item $candidate).Length -ge 50000000){throw "Invalid game entry or oversize package $id"}
 } finally {$archive.Dispose()}
 foreach($scene in 'feed','detail'){
   if($IsWindows){
     & node $PreviewScript $Cli $candidate $scene $Browser (Join-Path $work "$id-$scene")
     if($LASTEXITCODE){throw "Simulator failed, see $work / $id-$scene"}
     continue
   }
   Invoke-PocketCheck (Join-Path $work "$id-$scene.json") @('preview',$candidate,'--scene',$scene,'--selftest-browser',$Browser,'--dpr','both','--evidence',(Join-Path $work "$id-$scene"))
 }
 Copy-Item -LiteralPath $candidate -Destination $target -Force
 Write-Output "Checked $id.zip"
}
Write-Output "Reports in $work"
Write-Output "Packages in $target"
