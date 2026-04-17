package controller;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import service.RegistroService;
import model.ElementoCola;
import model.Registro;
import com.google.gson.Gson;
import com.google.gson.JsonObject;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * Controlador REST para control de salidas/entradas
 * Estructura de datos: COLA (FIFO)
 */
public class RegistroController implements HttpHandler {

    private RegistroService registroService;
    private Gson gson;

    public RegistroController(RegistroService registroService) {
        this.registroService = registroService;
        this.gson = new Gson();
    }

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");
        exchange.getResponseHeaders().add("Content-Type", "application/json; charset=UTF-8");

        if ("OPTIONS".equals(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }

        String method = exchange.getRequestMethod();
        String path = exchange.getRequestURI().getPath();

        try {
            switch (path) {
                case "/salidas":
                    if ("POST".equals(method)) {
                        handleRegistrarSalida(exchange);
                    } else {
                        sendError(exchange, 405, "Método no permitido");
                    }
                    break;

                case "/entradas":
                    if ("POST".equals(method)) {
                        handleRegistrarEntrada(exchange);
                    } else {
                        sendError(exchange, 405, "Método no permitido");
                    }
                    break;

                case "/registros":
                    if ("GET".equals(method)) {
                        handleGetRegistros(exchange);
                    } else {
                        sendError(exchange, 405, "Método no permitido");
                    }
                    break;

                case "/encolar":
                    if ("POST".equals(method)) {
                        handleEncolar(exchange);
                    } else {
                        sendError(exchange, 405, "Método no permitido");
                    }
                    break;

                case "/cola":
                    if ("GET".equals(method)) {
                        handleGetCola(exchange);
                    } else {
                        sendError(exchange, 405, "Método no permitido");
                    }
                    break;

                case "/estadisticas":
                    if ("GET".equals(method)) {
                        handleGetEstadisticas(exchange);
                    } else {
                        sendError(exchange, 405, "Método no permitido");
                    }
                    break;

                default:
                    sendError(exchange, 404, "Recurso no encontrado");
            }
        } catch (Exception e) {
            sendError(exchange, 500, "Error interno: " + e.getMessage());
        }
    }

    private void handleEncolar(HttpExchange exchange) throws IOException {
        System.out.println("\n[RegistroController] POST /encolar - ENCOLAR micro (COLA FIFO)");
        System.out.println("  - Operación: Agregar al FINAL de la cola");
        
        String body = readBody(exchange);
        JsonObject json = gson.fromJson(body, JsonObject.class);

        int microId = json.get("microId").getAsInt();
        int choferId = json.get("choferId").getAsInt();
        int rutaId = json.get("rutaId").getAsInt();

        try {
            ElementoCola encolado = registroService.encolarMicro(microId, choferId, rutaId);
            
            JsonObject response = new JsonObject();
            response.addProperty("mensaje", "Micro encolado correctamente");
            response.addProperty("posicionEnCola", registroService.obtenerColaEspera().size());
            response.add("elemento", gson.toJsonTree(encolado));
            
            sendResponse(exchange, 201, response.toString());
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        }
    }

    private void handleRegistrarSalida(HttpExchange exchange) throws IOException {
        System.out.println("\n[RegistroController] POST /salidas - DESENCOLAR micro (COLA FIFO)");
        System.out.println("  - Operación: Remover del FRENTE de la cola");
        
        try {
            Registro registro = registroService.registrarSalida();
            
            JsonObject response = new JsonObject();
            response.addProperty("mensaje", "Salida registrada correctamente");
            response.add("registro", gson.toJsonTree(registro));
            response.addProperty("microsEnCola", registroService.obtenerColaEspera().size());
            
            sendResponse(exchange, 201, response.toString());
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        }
    }

    private void handleRegistrarEntrada(HttpExchange exchange) throws IOException {
        System.out.println("\n[RegistroController] POST /entradas - Registrar entrada");
        
        String body = readBody(exchange);
        JsonObject json = gson.fromJson(body, JsonObject.class);

        int registroId = json.get("registroId").getAsInt();

        try {
            Registro registro = registroService.registrarEntrada(registroId);
            sendResponse(exchange, 200, gson.toJson(registro));
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        }
    }

    private void handleGetRegistros(HttpExchange exchange) throws IOException {
        System.out.println("\n[RegistroController] GET /registros - Historial");
        
        List<Registro> registros = registroService.obtenerRegistros();
        sendResponse(exchange, 200, gson.toJson(registros));
    }

    private void handleGetCola(HttpExchange exchange) throws IOException {
        System.out.println("\n[RegistroController] GET /cola - Estado de la COLA de espera");
        
        List<ElementoCola> cola = registroService.obtenerColaEspera();
        
        JsonObject response = new JsonObject();
        response.addProperty("estructura", "COLA (FIFO - First In, First Out)");
        response.addProperty("tamanio", cola.size());
        response.add("elementos", gson.toJsonTree(cola));
        
        if (!cola.isEmpty()) {
            response.add("proximoEnSalir", gson.toJsonTree(cola.get(0)));
        }
        
        sendResponse(exchange, 200, response.toString());
    }

    private void handleGetEstadisticas(HttpExchange exchange) throws IOException {
        System.out.println("\n[RegistroController] GET /estadisticas");
        
        RegistroService.EstadisticasRegistro stats = registroService.obtenerEstadisticas();
        sendResponse(exchange, 200, gson.toJson(stats));
    }

    private String readBody(HttpExchange exchange) throws IOException {
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(exchange.getRequestBody(), StandardCharsets.UTF_8))) {
            StringBuilder body = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                body.append(line);
            }
            return body.toString();
        }
    }

    private void sendResponse(HttpExchange exchange, int statusCode, String response) throws IOException {
        byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(statusCode, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private void sendError(HttpExchange exchange, int statusCode, String message) throws IOException {
        JsonObject error = new JsonObject();
        error.addProperty("error", message);
        error.addProperty("status", statusCode);
        sendResponse(exchange, statusCode, error.toString());
    }
}
