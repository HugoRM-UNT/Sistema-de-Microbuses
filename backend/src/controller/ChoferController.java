package controller;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import service.ChoferService;
import model.Chofer;
import com.google.gson.Gson;
import com.google.gson.JsonObject;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * Controlador REST para /choferes
 * Estructura de datos: LISTA (ArrayList)
 */
public class ChoferController implements HttpHandler {

    private ChoferService choferService;
    private Gson gson;

    public ChoferController(ChoferService choferService) {
        this.choferService = choferService;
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
            if (path.equals("/choferes") || path.equals("/choferes/")) {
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
            } else if (path.matches("/choferes/\\d+")) {
                int id = Integer.parseInt(path.substring("/choferes/".length()));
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
        System.out.println("\n[ChoferController] GET /choferes - Listando todos (usando LISTA)");
        
        List<Chofer> choferes = choferService.obtenerTodos();
        sendResponse(exchange, 200, gson.toJson(choferes));
    }

    private void handleCreate(HttpExchange exchange) throws IOException {
        System.out.println("\n[ChoferController] POST /choferes - Creando chofer (agrega a LISTA)");
        
        String body = readBody(exchange);
        Chofer chofer = gson.fromJson(body, Chofer.class);

        try {
            Chofer creado = choferService.crear(chofer);
            sendResponse(exchange, 201, gson.toJson(creado));
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        }
    }

    private void handleGetById(HttpExchange exchange, int id) throws IOException {
        Chofer chofer = choferService.buscarPorId(id);
        if (chofer != null) {
            sendResponse(exchange, 200, gson.toJson(chofer));
        } else {
            sendError(exchange, 404, "Chofer no encontrado");
        }
    }

    private void handleUpdate(HttpExchange exchange, int id) throws IOException {
        String body = readBody(exchange);
        Chofer datos = gson.fromJson(body, Chofer.class);

        try {
            Chofer actualizado = choferService.actualizar(id, datos);
            sendResponse(exchange, 200, gson.toJson(actualizado));
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        }
    }

    private void handleDelete(HttpExchange exchange, int id) throws IOException {
        boolean eliminado = choferService.eliminar(id);
        if (eliminado) {
            JsonObject response = new JsonObject();
            response.addProperty("message", "Chofer eliminado correctamente");
            sendResponse(exchange, 200, response.toString());
        } else {
            sendError(exchange, 404, "Chofer no encontrado");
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
