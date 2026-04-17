package server;

import com.sun.net.httpserver.HttpServer;
import controller.*;
import java.io.IOException;
import java.net.InetSocketAddress;
import service.*;

/**
 * ============================================================================
 * SERVIDOR HTTP - SISTEMA ADMINISTRATIVO DE TRANSPORTE URBANO
 * ============================================================================
 * 
 * Clase principal que inicia el servidor HTTP usando com.sun.net.httpserver.
 * 
 * ARQUITECTURA DEL SISTEMA:
 * 
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │                           FRONTEND (HTML/JS)                            │
 * │                    (index.html, pages/, js/, css/)                      │
 * └───────────────────────────────┬─────────────────────────────────────────┘
 *                                 │ HTTP (REST)
 *                                 ▼
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │                         SERVIDOR HTTP (:8080)                           │
 * │                           (Main.java)                                   │
 * └───────────────────────────────┬─────────────────────────────────────────┘
 *                                 │
 *          ┌──────────────────────┼──────────────────────┐
 *          ▼                      ▼                      ▼
 * ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
 * │  Controllers    │  │   Controllers   │  │   Controllers   │
 * │  /micros        │  │   /rutas        │  │   /choferes     │
 * │  /registros     │  │   /salidas      │  │   /entradas     │
 * └────────┬────────┘  └────────┬────────┘  └────────┬────────┘
 *          │                    │                    │
 *          ▼                    ▼                    ▼
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │                          CAPA DE SERVICIOS                              │
 * │     MicroService    RutaService    ChoferService    RegistroService     │
 * └───────────────────────────────┬─────────────────────────────────────────┘
 *                                 │
 *          ┌──────────────────────┼──────────────────────┐
 *          ▼                      ▼                      ▼
 * ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
 * │ LISTA ENLAZADA  │  │     ÁRBOL       │  │     COLA        │
 * │   (con Nodos)   │  │     (BST)       │  │   (LinkedList)  │
 * │                 │  │                 │  │                 │
 * │ • Micros        │  │ • Búsqueda por  │  │ • Orden de      │
 * │ • Rutas         │  │   placa O(logn) │  │   salida FIFO   │
 * │ • Choferes      │  │                 │  │                 │
 * └─────────────────┘  └─────────────────┘  └─────────────────┘
 *                             
 *                      ┌─────────────────┐
 *                      │     GRAFO       │
 *                      │(Lista Adyacen.) │
 *                      │                 │
 *                      │ • Paraderos     │
 *                      │ • Dijkstra      │
 *                      └─────────────────┘
 * 
 * ESTRUCTURAS DE DATOS IMPLEMENTADAS:
 * 
 * 1. LISTA ENLAZADA (ListaEnlazada con Nodos):
 *    - Micros, Rutas, Choferes
 *    - Estructura: [HEAD] -> [Nodo1] -> [Nodo2] -> ... -> [NULL]
 *    - Inserción O(1), Búsqueda O(n)
 * 
 * 2. ÁRBOL BINARIO DE BÚSQUEDA (BST):
 *    - Búsqueda de micros por placa
 *    - Inserción y búsqueda O(log n) promedio
 * 
 * 3. COLA (Queue - FIFO):
 *    - Control de salidas de micros
 *    - Encolar/Desencolar O(1)
 * 
 * 4. GRAFO (Lista de Adyacencia):
 *    - Red de paraderos
 *    - Algoritmo de Dijkstra para ruta óptima
 * 
 * ENDPOINTS DISPONIBLES:
 * 
 * MICROS:
 *   GET  /micros              - Lista todos (LISTA)
 *   POST /micros              - Crear (LISTA + ÁRBOL)
 *   GET  /micros/buscar?placa=XXX - Buscar (ÁRBOL BST)
 *   GET  /micros/{id}         - Obtener por ID
 *   PUT  /micros/{id}         - Actualizar
 *   DELETE /micros/{id}       - Eliminar
 * 
 * RUTAS:
 *   GET  /rutas               - Lista todas
 *   POST /rutas               - Crear
 *   GET  /rutas/optima?origen=A&destino=B - Ruta óptima (GRAFO + DIJKSTRA)
 *   GET  /rutas/paraderos     - Lista paraderos
 *   GET  /rutas/{id}          - Obtener por ID
 *   PUT  /rutas/{id}          - Actualizar
 *   DELETE /rutas/{id}        - Eliminar
 * 
 * CHOFERES:
 *   GET  /choferes            - Lista todos (LISTA)
 *   POST /choferes            - Crear
 *   GET  /choferes/{id}       - Obtener por ID
 *   PUT  /choferes/{id}       - Actualizar
 *   DELETE /choferes/{id}     - Eliminar
 * 
 * CONTROL DE SALIDAS (COLA FIFO):
 *   POST /encolar             - Encolar micro (agregar al final)
 *   POST /salidas             - Registrar salida (desencolar del frente)
 *   POST /entradas            - Registrar entrada
 *   GET  /cola                - Ver cola de espera
 *   GET  /registros           - Historial
 *   GET  /estadisticas        - Estadísticas del sistema
 */
public class Main {

    private static final int PORT = 8080;

    public static void main(String[] args) {
        try {
            MicroService microService = new MicroService();
            RutaService rutaService = new RutaService();
            ChoferService choferService = new ChoferService();
            RegistroService registroService = new RegistroService();

            HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

            server.createContext("/micros", new MicroController(microService));
            server.createContext("/rutas", new RutaController(rutaService));
            server.createContext("/choferes", new ChoferController(choferService));
            
            RegistroController registroController = new RegistroController(registroService);
            server.createContext("/salidas", registroController);
            server.createContext("/entradas", registroController);
            server.createContext("/registros", registroController);
            server.createContext("/encolar", registroController);
            server.createContext("/cola", registroController);
            server.createContext("/estadisticas", registroController);

            server.setExecutor(null);
            server.start();

            System.out.println("╔══════════════════════════════════════════════════════════════╗");
            System.out.println("║     SISTEMA ADMINISTRATIVO DE TRANSPORTE URBANO             ║");
            System.out.println("║                    Backend Java SE                           ║");
            System.out.println("╠══════════════════════════════════════════════════════════════╣");
            System.out.println("║  Servidor iniciado en: http://localhost:" + PORT + "                ║");
            System.out.println("╠══════════════════════════════════════════════════════════════╣");
            System.out.println("║  ESTRUCTURAS DE DATOS IMPLEMENTADAS:                         ║");
            System.out.println("║  ✓ LISTA ENLAZADA (Nodos) - Micros, Rutas, Choferes         ║");
            System.out.println("║  ✓ ÁRBOL BST - Búsqueda de micros por placa                 ║");
            System.out.println("║  ✓ COLA FIFO - Control de salidas de micros                 ║");
            System.out.println("║  ✓ GRAFO + Dijkstra - Rutas óptimas entre paraderos         ║");
            System.out.println("╠══════════════════════════════════════════════════════════════╣");
            System.out.println("║  ENDPOINTS DISPONIBLES:                                      ║");
            System.out.println("║                                                              ║");
            System.out.println("║  MICROS:                                                     ║");
            System.out.println("║    GET  /micros              - Lista todos                   ║");
            System.out.println("║    POST /micros              - Crear micro                   ║");
            System.out.println("║    GET  /micros/buscar?placa=XXX - Buscar (ÁRBOL)           ║");
            System.out.println("║                                                              ║");
            System.out.println("║  RUTAS:                                                      ║");
            System.out.println("║    GET  /rutas               - Lista todas                   ║");
            System.out.println("║    POST /rutas               - Crear ruta                    ║");
            System.out.println("║    GET  /rutas/optima?origen=A&destino=B - (DIJKSTRA)       ║");
            System.out.println("║    GET  /rutas/paraderos     - Lista paraderos              ║");
            System.out.println("║                                                              ║");
            System.out.println("║  CHOFERES:                                                   ║");
            System.out.println("║    GET  /choferes            - Lista todos                   ║");
            System.out.println("║    POST /choferes            - Crear chofer                  ║");
            System.out.println("║                                                              ║");
            System.out.println("║  COLA DE SALIDAS (FIFO):                                     ║");
            System.out.println("║    POST /encolar             - Encolar micro                 ║");
            System.out.println("║    POST /salidas             - Desencolar (registrar salida) ║");
            System.out.println("║    POST /entradas            - Registrar entrada             ║");
            System.out.println("║    GET  /cola                - Ver cola de espera            ║");
            System.out.println("║    GET  /registros           - Historial                     ║");
            System.out.println("╠══════════════════════════════════════════════════════════════╣");
            System.out.println("║  Presione Ctrl+C para detener el servidor                    ║");
            System.out.println("╚══════════════════════════════════════════════════════════════╝");

        } catch (IOException e) {
            System.err.println("Error al iniciar el servidor: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
