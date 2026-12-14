$securePassword = Read-Host "Enter the one-time admin setup password for this run (minimum 12 characters)" -AsSecureString
if ($securePassword.Length -lt 12) {
    $securePassword.Dispose()
    throw "Choose an admin password with at least 12 characters."
}

$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
$exitCode = 0
try {
    $env:BLACKPAWA_ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
    $project = Join-Path $PSScriptRoot 'BlackPawa.Api\BlackPawa.Api.csproj'
    & 'C:\Program Files\dotnet\dotnet.exe' run --no-launch-profile --project $project
    $exitCode = $LASTEXITCODE
}
finally {
    Remove-Item Env:\BLACKPAWA_ADMIN_PASSWORD -ErrorAction SilentlyContinue
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
    $securePassword.Dispose()
}

exit $exitCode
