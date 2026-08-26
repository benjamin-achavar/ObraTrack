@echo off
echo ==============================================================================
echo  OBRATRACK - SCRIPT DE SINCRONIZACION CON GITHUB
echo  Repositorio: https://github.com/xBenja105/ObraTrack.git
echo ==============================================================================
echo.

where git >nul 2>nul
if %errorlevel% neq 0 (
    echo [ALERTA] Git no esta configurado en tu variable de entorno PATH.
    echo Instala Git o utiliza GitHub Desktop para subir la carpeta a:
    echo https://github.com/xBenja105/ObraTrack
    echo.
    pause
    exit /b 1
)

if not exist ".git" (
    echo [*] Inicializando Git local...
    git init -b main
    git remote add origin https://github.com/xBenja105/ObraTrack.git
)

echo [*] Agregando cambios...
git add .

echo [*] Creando commit...
git commit -m "feat: Copiloto Obrero IA con control CRUD total sobre toda la aplicacion web ObraTrack"

echo [*] Subiendo a GitHub...
git push -u origin main

echo.
echo [EXITO] Sincronizacion completada con GitHub.
pause
