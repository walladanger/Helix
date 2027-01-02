# FLUX Hub File Move Script
# Run this PowerShell script to move FLUX.1-schnell hub files and update configurations

# Define paths
$sourcePath = "D:\IMAGE and VIDEO MODELS\FLUX.1-schnell\hub"
$targetPath = "D:\MODELS\hub"
$githubPath = "D:\GitHub"
$workspacePath = "D:\workspace"

# Check if source exists
Write-Host "Checking source directory..." -ForegroundColor Cyan
if (-not (Test-Path $sourcePath)) {
    Write-Host "ERROR: Source directory not found: $sourcePath" -ForegroundColor Red
    Write-Host "Please create it first or check the path." -ForegroundColor Yellow
    exit 1
}

# Create target directory if it doesn't exist
Write-Host "Creating target directory..." -ForegroundColor Cyan
if (-not (Test-Path $targetPath)) {
    New-Item -ItemType Directory -Path $targetPath -Force | Out-Null
    Write-Host "Created: $targetPath" -ForegroundColor Green
}

# Count files to move
$fileCount = (Get-ChildItem -Path $sourcePath -File).Count
Write-Host "Found $fileCount files to move" -ForegroundColor Cyan

# Move files
Write-Host "Moving files..." -ForegroundColor Cyan
Move-Item -Path "$sourcePath\*" -Destination $targetPath -Force -ErrorAction Stop
Write-Host "Successfully moved all files!" -ForegroundColor Green

# Update configuration files in GitHub directory
Write-Host "Updating configuration files in GitHub directories..." -ForegroundColor Cyan
$configFiles = @("config.json", ".env", ".env.local", ".env.production", "package.json", "settings.json")

if (Test-Path $githubPath) {
    Write-Host "Checking GitHub directory for config files..." -ForegroundColor Yellow
    $gitHubFiles = Get-ChildItem -Path $githubPath -Recurse -Include $configFiles -File
    
    $updatedCount = 0
    foreach ($file in $gitHubFiles) {
        try {
            $content = Get-Content $file -Raw -ErrorAction Stop
            if ($content -match 'IMAGE and VIDEO MODELS\\FLUX.1-schnell') {
                $newContent = $content -replace 'IMAGE and VIDEO MODELS\\FLUX.1-schnell', 'MODELS'
                Set-Content $file $newContent -NoNewline
                Write-Host "Updated: $($file.FullName)" -ForegroundColor Green
                $updatedCount++
            }
        }
        catch {
            Write-Host "Could not update: $($file.FullName)" -ForegroundColor Yellow
        }
    }
    Write-Host "Updated $updatedCount configuration files" -ForegroundColor Green
}

# Update workspace directory configs
if (Test-Path $workspacePath) {
    Write-Host "Checking workspace directory for config files..." -ForegroundColor Yellow
    $workspaceFiles = Get-ChildItem -Path $workspacePath -Recurse -Include $configFiles -File
    
    $updatedCount = 0
    foreach ($file in $workspaceFiles) {
        try {
            $content = Get-Content $file -Raw -ErrorAction Stop
            if ($content -match 'IMAGE and VIDEO MODELS\\FLUX.1-schnell') {
                $newContent = $content -replace 'IMAGE and VIDEO MODELS\\FLUX.1-schnell', 'MODELS'
                Set-Content $file $newContent -NoNewline
                Write-Host "Updated: $($file.FullName)" -ForegroundColor Green
                $updatedCount++
            }
        }
        catch {
            Write-Host "Could not update: $($file.FullName)" -ForegroundColor Yellow
        }
    }
    Write-Host "Updated $updatedCount configuration files" -ForegroundColor Green
}

# Summary
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "FLUX Hub File Move Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Source: $sourcePath" -ForegroundColor White
Write-Host "Target: $targetPath" -ForegroundColor White
Write-Host "Files moved: $fileCount" -ForegroundColor White
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. Check if your applications need additional configuration updates" -ForegroundColor White
Write-Host "2. Restart any services that use FLUX models" -ForegroundColor White
Write-Host "3. Update any hardcoded paths in documentation" -ForegroundColor White