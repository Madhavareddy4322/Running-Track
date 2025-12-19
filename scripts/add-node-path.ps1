# Adds C:\Program Files to the user PATH and updates the current session
$nodeDir = 'C:\Program Files'

# Add to user PATH if missing
$userPath = [Environment]::GetEnvironmentVariable('PATH','User')
if ($userPath -notlike "*$nodeDir*") {
  setx PATH "$env:Path;$nodeDir" | Out-Null
  Write-Output "Added to user PATH"
} else {
  Write-Output "Already in user PATH"
}

# Update current session
if ($env:Path -notlike "*$nodeDir*") {
  $env:Path = "$env:Path;$nodeDir"
  Write-Output "Updated current session PATH"
} else {
  Write-Output "Current session PATH already contains it"
}

Write-Output "--- Verification ---"
Write-Output "where node:"; where.exe node
Write-Output "node -v:"; try { node -v } catch { Write-Output "node not found in current session" }
Write-Output "where npm:"; where.exe npm
Write-Output "npm -v:"; try { npm -v } catch { Write-Output "npm not found" }
Write-Output "corepack --version:"; try { corepack --version } catch { Write-Output "corepack not found" }
Write-Output "Preparing pnpm via corepack (if available)..."; try { corepack prepare pnpm@latest --activate } catch { Write-Output "skipped corepack prepare" }
Write-Output "pnpm -v:"; try { pnpm -v } catch { Write-Output "pnpm not found" }
