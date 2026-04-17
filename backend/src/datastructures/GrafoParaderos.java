package datastructures;

import java.util.*;

/**
 * Grafo ponderado con lista de adyacencia para red de paraderos
 * Usa algoritmo Dijkstra: O((V + E) log V)
 */
public class GrafoParaderos {

    public static class Arista {
        String destino;
        double peso;

        public Arista(String destino, double peso) {
            this.destino = destino;
            this.peso = peso;
        }

        public String getDestino() {
            return destino;
        }

        public double getPeso() {
            return peso;
        }
    }

    private Map<String, List<Arista>> listaAdyacencia;

    public GrafoParaderos() {
        this.listaAdyacencia = new HashMap<>();
    }

    public void agregarVertice(String paradero) {
        listaAdyacencia.putIfAbsent(paradero, new ArrayList<>());
    }

    public void agregarArista(String origen, String destino, double peso) {
        agregarVertice(origen);
        agregarVertice(destino);
        listaAdyacencia.get(origen).add(new Arista(destino, peso));
        listaAdyacencia.get(destino).add(new Arista(origen, peso));
    }

    public void agregarAristaDirigida(String origen, String destino, double peso) {
        agregarVertice(origen);
        agregarVertice(destino);
        listaAdyacencia.get(origen).add(new Arista(destino, peso));
    }

    public List<Arista> obtenerVecinos(String paradero) {
        return listaAdyacencia.getOrDefault(paradero, new ArrayList<>());
    }

    public boolean existeVertice(String paradero) {
        return listaAdyacencia.containsKey(paradero);
    }

    public Set<String> obtenerVertices() {
        return listaAdyacencia.keySet();
    }

    public RutaOptima dijkstra(String origen, String destino) {
        if (!existeVertice(origen) || !existeVertice(destino)) {
            return null;
        }

        Map<String, Double> distancias = new HashMap<>();
        Map<String, String> predecesores = new HashMap<>();
        Set<String> visitados = new HashSet<>();
        PriorityQueue<double[]> colaPrioridad = new PriorityQueue<>(
            Comparator.comparingDouble(a -> a[0])
        );
        
        Map<String, Integer> indiceVertice = new HashMap<>();
        String[] nombresVertices = listaAdyacencia.keySet().toArray(new String[0]);
        for (int i = 0; i < nombresVertices.length; i++) {
            indiceVertice.put(nombresVertices[i], i);
        }

        for (String vertice : listaAdyacencia.keySet()) {
            distancias.put(vertice, Double.MAX_VALUE);
        }
        distancias.put(origen, 0.0);
        colaPrioridad.offer(new double[]{0.0, indiceVertice.get(origen)});

        while (!colaPrioridad.isEmpty()) {
            double[] actual = colaPrioridad.poll();
            String verticeActual = nombresVertices[(int) actual[1]];
            double distanciaActual = actual[0];

            if (visitados.contains(verticeActual)) {
                continue;
            }

            visitados.add(verticeActual);

            if (verticeActual.equals(destino)) {
                break;
            }

            for (Arista arista : obtenerVecinos(verticeActual)) {
                if (!visitados.contains(arista.destino)) {
                    double nuevaDistancia = distanciaActual + arista.peso;

                    if (nuevaDistancia < distancias.get(arista.destino)) {
                        distancias.put(arista.destino, nuevaDistancia);
                        predecesores.put(arista.destino, verticeActual);
                        colaPrioridad.offer(new double[]{nuevaDistancia, indiceVertice.get(arista.destino)});
                    }
                }
            }
        }

        if (distancias.get(destino) == Double.MAX_VALUE) {
            return null;
        }

        List<String> camino = new ArrayList<>();
        String actual = destino;
        while (actual != null) {
            camino.add(0, actual);
            actual = predecesores.get(actual);
        }

        return new RutaOptima(camino, distancias.get(destino));
    }

    public static class RutaOptima {
        private List<String> camino;
        private double distanciaTotal;

        public RutaOptima(List<String> camino, double distanciaTotal) {
            this.camino = camino;
            this.distanciaTotal = distanciaTotal;
        }

        public List<String> getCamino() {
            return camino;
        }

        public double getDistanciaTotal() {
            return distanciaTotal;
        }

        @Override
        public String toString() {
            return "RutaOptima{camino=" + camino + ", distanciaTotal=" + distanciaTotal + "}";
        }
    }

    public void inicializarGrafoEjemplo() {
        agregarArista("Terminal Norte", "Plaza Central", 2.5);
        agregarArista("Terminal Norte", "Parque Industrial", 3.0);
        agregarArista("Plaza Central", "Centro Comercial", 1.8);
        agregarArista("Plaza Central", "Av. Universidad", 2.0);
        agregarArista("Plaza Central", "Hospital General", 3.0);
        agregarArista("Centro Comercial", "Terminal Este", 2.2);
        agregarArista("Av. Universidad", "Mercado Sur", 1.5);
        agregarArista("Parque Industrial", "Mercado Sur", 2.0);
        agregarArista("Parque Industrial", "Terminal Oeste", 2.5);
        agregarArista("Mercado Sur", "Terminal Sur", 2.5);
        agregarArista("Mercado Sur", "Terminal Este", 2.8);
        agregarArista("Terminal Oeste", "Terminal Sur", 3.0);
    }

    public void agregarRuta(List<String> paraderos, double distanciaEntreparaderos) {
        for (int i = 0; i < paraderos.size() - 1; i++) {
            agregarArista(paraderos.get(i), paraderos.get(i + 1), distanciaEntreparaderos);
        }
    }

    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder("GrafoParaderos{\n");
        for (Map.Entry<String, List<Arista>> entry : listaAdyacencia.entrySet()) {
            sb.append("  ").append(entry.getKey()).append(" -> [");
            List<Arista> aristas = entry.getValue();
            for (int i = 0; i < aristas.size(); i++) {
                Arista a = aristas.get(i);
                sb.append("(").append(a.destino).append(", ").append(a.peso).append(")");
                if (i < aristas.size() - 1) sb.append(", ");
            }
            sb.append("]\n");
        }
        sb.append("}");
        return sb.toString();
    }
}
