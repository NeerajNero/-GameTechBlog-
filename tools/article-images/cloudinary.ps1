param([ValidateSet("setup","check","upload")][string]$Action = "setup", [string]$Slug, [string]$Approval, [string]$SelectedFile)
$ErrorActionPreference = "Stop"
if ($env:OS -ne "Windows_NT") { throw "Requires Windows user encryption." }
$store = Join-Path ([Environment]::GetFolderPath("LocalApplicationData")) "GameTechGuides"
$file = Join-Path $store "cloudinary.xml"
if ($Action -eq "setup") {
    $id = Read-Host "Cloudinary API key for dmnkwzic2"
    if ($id -notmatch '^[0-9]+$') { throw "Expected a numeric API key." }
    $secret = Read-Host "Cloudinary API secret (hidden)" -AsSecureString
    if (!$secret.Length) { throw "Empty secret." }
    $auth = @{ api_key=$id; api_secret=([PSCredential]::new($id, $secret)).GetNetworkCredential().Password } | ConvertTo-Json -Compress
} else {
    if (!(Test-Path -LiteralPath $file)) { throw "Run cloudinary.ps1 setup first." }
    $protected = Import-Clixml -LiteralPath $file
    $auth = ([PSCredential]::new("cloudinary", $protected)).GetNetworkCredential().Password
}
# Pass credentials only through the child process input stream.
if ($Action -eq "upload") {
    $auth | node "$PSScriptRoot/images.mjs" upload $Slug $Approval $SelectedFile
} else {
    $auth | node "$PSScriptRoot/images.mjs" check
}
if ($LASTEXITCODE -ne 0) { throw "Cloudinary operation failed." }
if ($Action -eq "setup") {
    New-Item -ItemType Directory -Force -Path $store | Out-Null
    ConvertTo-SecureString $auth -AsPlainText -Force | Export-Clixml -LiteralPath $file
    Write-Host "Saved with Windows user encryption. You can close this window."
}
