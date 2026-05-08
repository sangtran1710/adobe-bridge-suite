param(
    [string]$ProjectSlug = "current-project"
)

$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$workspaceRoot = Split-Path -Parent $scriptDir
$projectRoot = Join-Path $workspaceRoot "project-output\$ProjectSlug"
$appsRoot = Join-Path $projectRoot "apps"
$refPacksRoot = Join-Path $projectRoot "ref-packs"

$appNames = @(
    "after-effects",
    "premiere",
    "photoshop",
    "illustrator",
    "substance-designer"
)

$leafDirs = @("exports", "reviews", "qa", "notes", "diagnostics")

New-Item -ItemType Directory -Force -Path $projectRoot, $appsRoot, $refPacksRoot | Out-Null

foreach ($appName in $appNames) {
    $appRoot = Join-Path $appsRoot $appName
    New-Item -ItemType Directory -Force -Path $appRoot | Out-Null
    foreach ($leafDir in $leafDirs) {
        New-Item -ItemType Directory -Force -Path (Join-Path $appRoot $leafDir) | Out-Null
    }
}

New-Item -ItemType Directory -Force -Path (Join-Path $projectRoot "notes"), (Join-Path $projectRoot "reviews"), (Join-Path $projectRoot "qa") | Out-Null

$templateReadme = Join-Path $workspaceRoot "templates\project-output\README.md"
if (Test-Path $templateReadme) {
    Copy-Item -Force $templateReadme (Join-Path $projectRoot "README.md")
}

$shotTemplateSource = Join-Path $workspaceRoot "templates\shot-ref-pack"
$shotTemplateTarget = Join-Path $refPacksRoot "_template"
if (Test-Path $shotTemplateSource) {
    Copy-Item -Recurse -Force $shotTemplateSource $shotTemplateTarget
}

[pscustomobject]@{
    ok = $true
    project_slug = $ProjectSlug
    project_root = $projectRoot
    ref_pack_template = $shotTemplateTarget
} | ConvertTo-Json -Depth 4
