package controller;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import service.MicroService;
import model.Micro;
import com.google.gson.Gson;
import com.google.gson.JsonObject;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * Controlador REST para /micros
 * Usa LISTA (ArrayList) y ÁRBOL BST para búsquedas por placa
 */
public class MicroController implements HttpHandler {

    private MicroService microService;
    private Gson gson;

    public MicroController(MicroService microService) {
        this.microService = microService;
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
        String query = exchange.getRequestURI().getQuery();

        try {
            if (path.equals("/micros") || path.equals("/micros/")) {
                switch (method) {
                    case "GET":
                        handleGetAll(exchange);
                        break;
                    case "POST":
                        handleCreate(exchange);
                        break;
                    default:
                        sendError(exchange, 405, "Método no permitido");
                }
            } else if (path.equals("/micros/buscar")) {
                handleBuscarPorPlaca(exchange, query);
            } else if (path.matches("/micros/\\d+")) {
                int id = Integer.parseInt(path.substring("/micros/".length()));
                switch (method) {
                    case "GET":
                        handleGetById(exchange, id);
                        break;
                    case "PUT":
                        handleUpdate(exchange, id);
                        break;
                    case "DELETE":
                        handleDelete(exchange, id);
                        break;
                    default:
                        sendError(exchange, 405, "Método no permitido");
                }
            } else {
                sendError(exchange, 404, "Recurso no encontrado");
            }
        } catch (Exception e) {
            sendError(exchange, 500, "Error interno: " + e.getMessage());
        }
    }

    private void handleGetAll(HttpExchange exchange) throws IOException {
        System.out.println("\n[MicroController] GET /micros - Listando todos (usando LISTA)");
        
        List<Micro> micros = microService.obtenerTodos();
        String response = gson.toJson(micros);
        
        sendResponse(exchange, 200, response);
    }

    private void handleCreate(HttpExchange exchange) throws IOException {
        System.out.println("\n[MicroController] POST /micros - Creando micro (agrega a LISTA y ÁRBOL)");
        
        String body = readBody(exchange);
        Micro micro = gson.fromJson(body, Micro.class);

        try {
            Micro creado = microService.crear(micro);
            String response = gson.toJson(creado);
            sendResponse(exchange, 201, response);
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        }
    }

    private void handleBuscarPorPlaca(HttpExchange exchange, String query) throws IOException {
        System.out.println("\n[MicroController] GET /micros/buscar - Búsqueda usando ÁRBOL BST");
        
        // Parsear query parameter
        String placa = null;
        if (query != null) {
            for (String param : query.split("&")) {
                String[] pair = param.split("=");
                if (pair.length == 2 && "placa".equals(pair[0])) {
                    placa = java.net.URLDecoder.decode(pair[1], StandardCharsets.UTF_8.name());
                }
            }
        }

        if (placa == null || placa.isEmpty()) {
            sendError(exchange, 400, "Parámetro 'placa' requerido");
            return;
        }

        System.out.println("  - Buscando placa: " + placa);

        Micro micro = microService.buscarPorPlaca(placa);

        if (micro != null) {
            String response = gson.toJson(micro);
            sendResponse(exchange, 200, response);
        } else {
            sendError(exchange, 404, "Micro no encontrado con placa: " + placa);
        }
    }

    private void handleGetById(HttpExchange exchange, int id) throws IOException {
        System.out.println("\n[MicroController] GET /micros/" + id);
        
        Micro micro = microService.buscarPorId(id);

        if (micro != null) {
            sendResponse(exchange, 200, gson.toJson(micro));
        } else {
            sendError(exchange, 404, "Micro no encontrado");
        }
    }

    private void handleUpdate(HttpExchange exchange, int id) throws IOException {
        System.out.println("\n[MicroController] PUT /micros/" + id);
        
        String body = readBody(exchange);
        Micro datos = gson.fromJson(body, Micro.class);

        try {
            Micro actualizado = microService.actualizar(id, datos);
            sendResponse(exchange, 200, gson.toJson(actualizado));
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        }
    }

    private void handleDelete(HttpExchange exchange, int id) throws IOException {
        System.out.println("\n[MicroController] DELETE /micros/" + id);
        
        boolean eliminado = microService.eliminar(id);

        if (eliminado) {
            JsonObject response = new JsonObject();
            response.addProperty("message", "Micro eliminado correctamente");
            sendResponse(exchange, 200, response.toString());
        } else {
            sendError(exchange, 404, "Micro no encontrado");
        }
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
