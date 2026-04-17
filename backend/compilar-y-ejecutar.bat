@echo off
REM ============================================================================
REM Script de Compilación y Ejecución - Backend Java SE
REM Sistema Administrativo de Transporte Urbano
REM ============================================================================

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║   COMPILACION DEL BACKEND - Sistema de Transporte Urbano    ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

REM Verificar que estamos en el directorio correcto
cd /d "%~dp0"

REM Crear directorio de salida si no existe
if not exist "out" mkdir out

echo [1/3] Limpiando compilaciones anteriores...
if exist "out\*" del /Q /S out\* >nul 2>&1

echo [2/3] Compilando codigo Java...

REM Compilar todos los archivos Java
javac -d out -cp "lib\gson-2.10.1.jar" ^
    src\model\*.java ^
    src\datastructures\*.java ^
    src\util\*.java ^
    src\service\*.java ^
    src\controller\*.java ^
    src\server\Main.java

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] La compilacion fallo. Verifica los errores arriba.
    pause
    exit /b 1
)

echo [3/3] Compilacion exitosa!
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                    INICIANDO SERVIDOR                        ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

REM Ejecutar el servidor
java -cp "out;lib\gson-2.10.1.jar" server.Main

pause
