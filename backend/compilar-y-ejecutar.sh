#!/bin/bash
# ============================================================================
# Script de Compilación y Ejecución - Backend Java SE
# Sistema Administrativo de Transporte Urbano
# ============================================================================

echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║   COMPILACION DEL BACKEND - Sistema de Transporte Urbano    ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# Navegar al directorio del script
cd "$(dirname "$0")"

# Crear directorio de salida si no existe
mkdir -p out

echo "[1/3] Limpiando compilaciones anteriores..."
rm -rf out/*

echo "[2/3] Compilando codigo Java..."

# Compilar todos los archivos Java
javac -d out -cp "lib/gson-2.10.1.jar" \
    src/model/*.java \
    src/datastructures/*.java \
    src/util/*.java \
    src/service/*.java \
    src/controller/*.java \
    src/server/Main.java

if [ $? -ne 0 ]; then
    echo ""
    echo "[ERROR] La compilacion fallo. Verifica los errores arriba."
    exit 1
fi

echo "[3/3] Compilacion exitosa!"
echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                    INICIANDO SERVIDOR                        ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# Ejecutar el servidor
java -cp "out:lib/gson-2.10.1.jar" server.Main
