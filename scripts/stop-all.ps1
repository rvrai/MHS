# MHS2 — Stop all servers and monitor
# Usage: powershell -File scripts/stop-all.ps1

$ErrorActionPreference = "SilentlyContinue"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  MHS2 — Stopping All Services" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$ports = @(3001, 3002, 3003, 3004, 5173, 5174, 5176, 5177, 5178, 5179, 5180, 5181)

# ---- 1. Stop monitor job ----
Write-Host "`n[1/4] Stopping health monitor..." -ForegroundColor Yellow
$monitorJob = Get-Job -Name "mhs-monitor" -ErrorAction SilentlyContinue
if ($monitorJob) {
    Stop-Job -Name "mhs-monitor" -ErrorAction SilentlyContinue
    Remove-Job -Name "mhs-monitor" -Force -ErrorAction SilentlyContinue
    Write-Host "  Monitor stopped" -ForegroundColor Green
} else {
    Write-Host "  No monitor job found" -ForegroundColor Gray
}

# ---- 2. Stop all background jobs ----
Write-Host "`n[2/4] Stopping background jobs..." -ForegroundColor Yellow
$jobNames = @("mhs-backend", "mhs-sa", "mhs-admin", "mhs-staff", "mhs-customer",
              "mhs-backend-restart", "mhs-sa-restart", "mhs-admin-restart",
              "mhs-staff-restart", "mhs-customer-restart")

foreach ($name in $jobNames) {
    $job = Get-Job -Name $name -ErrorAction SilentlyContinue
    if ($job) {
        Stop-Job -Name $name -ErrorAction SilentlyContinue
        Remove-Job -Name $name -Force -ErrorAction SilentlyContinue
        Write-Host "  Stopped job: $name" -ForegroundColor Gray
    }
}

# ---- 3. Kill Node processes on MHS2 ports ----
Write-Host "`n[3/4] Killing Node processes on MHS2 ports..." -ForegroundColor Yellow
$killed = @()
foreach ($port in $ports) {
    $conns = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    foreach ($conn in $conns) {
        $proc = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
        if ($proc -and $proc.ProcessName -eq "node" -and $proc.Id -notin $killed) {
            Write-Host "  Stopping node PID $($proc.Id) on port $port" -ForegroundColor Gray
            Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
            $killed += $proc.Id
        }
    }
}
if ($killed.Count -eq 0) {
    Write-Host "  No Node processes found on MHS2 ports" -ForegroundColor Gray
} else {
    Write-Host "  Stopped $($killed.Count) Node process(es)" -ForegroundColor Green
}

# ---- 4. Verify ports are free ----
Write-Host "`n[4/4] Verifying ports..." -ForegroundColor Yellow
Start-Sleep -Seconds 2
$stillUp = @()
foreach ($port in $ports) {
    $conn = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($conn) { $stillUp += $port }
}

if ($stillUp.Count -eq 0) {
    Write-Host "  All MHS2 ports free" -ForegroundColor Green
} else {
    Write-Host "  Ports still in use: $($stillUp -join ', ')" -ForegroundColor Red
}

# ---- Optional: Stop MongoDB ----
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  MongoDB container left running" -ForegroundColor Yellow
Write-Host "  Stop it: docker stop mhs-mongodb" -ForegroundColor Gray
Write-Host "========================================" -ForegroundColor Cyan
