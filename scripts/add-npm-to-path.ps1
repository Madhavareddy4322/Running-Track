# Ensure 'C:\Program Files\npm' is in User PATH and update current session
$npmDir = 'C:\Program Files\npm'
$userEntries = ([Environment]::GetEnvironmentVariable('PATH','User') -split ';') -ne ''
if (!($userEntries -contains $npmDir)) {
  setx PATH "$env:Path;$npmDir" | Out-Null
  Write-Output "Added '$npmDir' to user PATH"
} else {
  Write-Output "'$npmDir' already in user PATH"
}

$processEntries = ([Environment]::GetEnvironmentVariable('PATH','Process') -split ';') -ne ''
if (!($processEntries -contains $npmDir)) {
  $env:Path = "$env:Path;$npmDir"
  Write-Output "Updated current session PATH to include '$npmDir'"
} else {
  Write-Output "Current session PATH already contains '$npmDir'"
}

Write-Output '--- Verification after update ---'
Write-Output 'where npm:'; try { where.exe npm } catch { Write-Output 'where failed' }
Write-Output 'npm -v:'; try { npm -v } catch { Write-Output 'npm not found' }
Write-Output 'corepack --version:'; try { corepack --version } catch { Write-Output 'corepack not found' }
Write-Output 'Preparing pnpm via corepack (if available)...'; try { corepack prepare pnpm@latest --activate } catch { Write-Output 'skipped corepack prepare' }
Write-Output 'pnpm -v:'; try { pnpm -v } catch { Write-Output 'pnpm not found' }
