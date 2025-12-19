# Ensure 'C:\Program Files' is an exact PATH entry and update current session
$nodeDir = 'C:\Program Files'
$userEntries = ([Environment]::GetEnvironmentVariable('PATH','User') -split ';') -ne ''
if (!($userEntries -contains $nodeDir)) {
  setx PATH "$env:Path;$nodeDir" | Out-Null
  Write-Output "Added '$nodeDir' to user PATH"
} else {
  Write-Output "'$nodeDir' already in user PATH"
}

$processEntries = ([Environment]::GetEnvironmentVariable('PATH','Process') -split ';') -ne ''
if (!($processEntries -contains $nodeDir)) {
  $env:Path = "$env:Path;$nodeDir"
  Write-Output "Updated current session PATH to include '$nodeDir'"
} else {
  Write-Output "Current session PATH already contains '$nodeDir'"
}

Write-Output '--- Verification after update ---'
Write-Output 'where node:'; where.exe node
Write-Output 'node -v:'; try { node -v } catch { Write-Output 'node not found in current session' }
Write-Output 'where npm:'; where.exe npm
Write-Output 'npm -v:'; try { npm -v } catch { Write-Output 'npm not found' }
Write-Output 'corepack --version:'; try { corepack --version } catch { Write-Output 'corepack not found' }
Write-Output 'Preparing pnpm via corepack (if available)...'; try { corepack prepare pnpm@latest --activate } catch { Write-Output 'skipped corepack prepare' }
Write-Output 'pnpm -v:'; try { pnpm -v } catch { Write-Output 'pnpm not found' }
