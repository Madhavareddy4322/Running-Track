Write-Output '--- PATH (current session) ---'
$pathEntries = [Environment]::GetEnvironmentVariable('PATH','Process') -split ';'
foreach ($p in $pathEntries) { Write-Output $p }
Write-Output '--- Searching common locations for node.exe ---'
$locations = @('C:\Program Files\node.exe','C:\Program Files\nodejs\node.exe', "${env:ProgramFiles}\nodejs\node.exe", "${env:ProgramFiles(x86)}\nodejs\node.exe")
foreach ($loc in $locations) {
  if (Test-Path $loc) { Write-Output "Found at $loc" } else { Write-Output "Not at $loc" }
}
Write-Output '--- Looking for node.exe in PATH directories ---'
foreach ($dir in $pathEntries) {
  try {
    if (Test-Path (Join-Path $dir 'node.exe')) { Write-Output "node.exe exists in $dir" }
  } catch {}
}