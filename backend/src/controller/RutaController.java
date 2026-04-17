package controller;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import service.RutaService;
import model.Ruta;
import com.google.gson.Gson;
import com.google.gson.JsonObject;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * Controlador REST para /rutas
 * Usa LISTA y GRAFO con algoritmo Dijkstra para rutas óptimas
 */
public class RutaController implements HttpHandler {

    private RutaService rutaService;
    private Gson gson;

    public RutaController(RutaService rutaService) {
        this.rutaService = rutaService;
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
            if (path.equals("/rutas") || path.equals("/rutas/")) {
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
            } else if (path.equals("/rutas/optima")) {
                handleRutaOptima(exchange, query);
            } else if (path.equals("/rutas/paraderos")) {
                handleGetParaderos(exchange);
            } else if (path.matches("/rutas/\\d+")) {
                int id = Integer.parseInt(path.substring("/rutas/".length()));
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
        System.out.println("\n[RutaController] GET /rutas - Listando todas (usando LISTA)");
        
        List<Ruta> rutas = rutaService.obtenerTodas();
        sendResponse(exchange, 200, gson.toJson(rutas));
    }

    private void handleCreate(HttpExchange exchange) throws IOException {
        System.out.println("\n[RutaController] POST /rutas - Creando ruta");
        
        String body = readBody(exchange);
        Ruta ruta = gson.fromJson(body, Ruta.class);

        try {
            Ruta creada = rutaService.crear(ruta);
            sendResponse(exchange, 201, gson.toJson(creada));
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        }
    }

    private void handleRutaOptima(HttpExchange exchange, String query) throws IOException {
        System.out.println("\n[RutaController] GET /rutas/optima - Calculando ruta usando GRAFO y DIJKSTRA");
        
        // Parsear parámetros
        String origen = null;
        String destino = null;

        if (query != null) {
            for (String param : query.split("&")) {
                String[] pair = param.split("=");
                if (pair.length == 2) {
                    String key = pair[0];
                    String value = java.net.URLDecoder.decode(pair[1], StandardCharsets.UTF_8.name());
                    if ("origen".equals(key)) {
                        origen = value;
                    } else if ("destino".equals(key)) {
                        destino = value;
                    }
                }
            }
        }

        if (origen == null || destino == null) {
            sendError(exchange, 400, "Parámetros 'origen' y 'destino' son requeridos");
            return;
        }

        System.out.println("  - Origen: " + origen);
        System.out.println("  - Destino: " + destino);

        RutaService.RutaOptimaResult resultado = rutaService.obtenerRutaOptima(origen, destino);

        if (resultado != null) {
            JsonObject response = new JsonObject();
            response.addProperty("origen", resultado.getOrigen());
            response.addProperty("destino", resultado.getDestino());
            response.add("camino", gson.toJsonTree(resultado.getCamino()));
            response.addProperty("distanciaTotal", resultado.getDistanciaTotal());
            response.addProperty("algoritmo", "Dijkstra");
            response.addProperty("estructura", "Grafo con Lista de Adyacencia");

            sendResponse(exchange, 200, response.toString());
        } else {
            sendError(exchange, 404, "No se encontró ruta entre " + origen + " y " + destino);
        }
    }

    private void handleGetParaderos(HttpExchange exchange) throws IOException {
        System.out.println("\n[RutaController] GET /rutas/paraderos - Listando vértices del GRAFO");
        
        List<String> paraderos = rutaService.obtenerParaderos();
        sendResponse(exchange, 200, gson.toJson(paraderos));
    }

    private void handleGetById(HttpExchange exchange, int id) throws IOException {
        Ruta ruta = rutaService.buscarPorId(id);
        if (ruta != null) {
            sendResponse(exchange, 200, gson.toJson(ruta));
        } else {
            sendError(exchange, 404, "Ruta no encontrada");
        }
    }

    private void handleUpdate(HttpExchange exchange, int id) throws IOException {
        String body = readBody(exchange);
        Ruta datos = gson.fromJson(body, Ruta.class);

        try {
            Ruta actualizada = rutaService.actualizar(id, datos);
            sendResponse(exchange, 200, gson.toJson(actualizada));
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        }
    }

    private void handleDelete(HttpExchange exchange, int id) throws IOException {
        boolean eliminada = rutaService.eliminar(id);
        if (eliminada) {
            JsonObject response = new JsonObject();
            response.addProperty("message", "Ruta eliminada correctamente");
            sendResponse(exchange, 200, response.toString());
        } else {
            sendError(exchange, 404, "Ruta no encontrada");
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
