# ==============================================================================
# OBRATRACK - SCRIPT DE SINCRONIZACIÓN AUTOMÁTICA CON GITHUB
# Repositorio: https://github.com/xBenja105/ObraTrack.git
# Rama Principal: main
# ==============================================================================

Write-Host "🏗️ Sincronizando ObraTrack con GitHub..." -ForegroundColor Cyan

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "⚠️ No se detectó 'git' en el PATH actual." -ForegroundColor Yellow
    Write-Host "Por favor instala Git o utiliza GitHub Desktop para subir tus cambios a https://github.com/xBenja105/ObraTrack" -ForegroundColor Yellow
    Exit 1
}

# Inicializar si no existe .git
if (-not (Test-Path ".git")) {
    Write-Host "Inicializando repositorio Git local..." -ForegroundColor Gray
    git init -b main
    git remote add origin https://github.com/xBenja105/ObraTrack.git
}

# Configurar remote si es necesario
$remoteUrl = git remote get-url origin 2>$null
if (-not $remoteUrl) {
    git remote add origin https://github.com/xBenja105/ObraTrack.git
}

Write-Host "Agregando archivos modificados..." -ForegroundColor Gray
git add .

$commitMsg = "feat: Copiloto Obrero IA con control CRUD total sobre toda la aplicacion web ObraTrack (Obras, Clientes, Cuadrilla, Gantt, Pagos, Imprevistos, Materiales, Bitacora y Agenda)"
Write-Host "Realizando commit: $commitMsg" -ForegroundColor Gray
git commit -m $commitMsg

Write-Host "Subiendo a GitHub (rama main)..." -ForegroundColor Gray
git push -u origin main

Write-Host "✅ ¡Sincronización con GitHub completada exitosamente!" -ForegroundColor Green
