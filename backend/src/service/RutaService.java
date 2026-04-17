package service;

import datastructures.GrafoParaderos;
import datastructures.ListaEnlazada;
import java.util.ArrayList;
import java.util.List;
import model.Ruta;
import util.PersistenciaUtil;

/** Servicio de rutas. Lista Enlazada + Grafo + persistencia en .dat */
public class RutaService {

    private static final String ARCHIVO_RUTAS = "rutas";
    private static final String ARCHIVO_NEXT_ID = "rutas_nextid";

    private ListaEnlazada<Ruta> listaRutas;

    private GrafoParaderos grafoParaderos;

    private int nextId;

    public RutaService() {
        this.listaRutas = new ListaEnlazada<>();
        this.grafoParaderos = new GrafoParaderos();
        this.nextId = 1;

        grafoParaderos.inicializarGrafoEjemplo();

        cargarDatos();
    }

    private void cargarDatos() {
        if (PersistenciaUtil.existeArchivo(ARCHIVO_RUTAS)) {
            List<Ruta> rutasGuardadas = PersistenciaUtil.cargar(ARCHIVO_RUTAS);
            for (Ruta ruta : rutasGuardadas) {
                listaRutas.agregar(ruta);
                if (ruta.getParaderos() != null && ruta.getParaderos().size() > 1) {
                    grafoParaderos.agregarRuta(ruta.getParaderos(), 2.0);
                }
            }
            this.nextId = PersistenciaUtil.cargarEntero(ARCHIVO_NEXT_ID, 1);
            System.out.println("[RutaService] Datos cargados desde archivo .dat");
        } else {
            inicializarDatosEjemplo();
            System.out.println("[RutaService] Datos de ejemplo inicializados");
        }
    }

    private void guardarDatos() {
        PersistenciaUtil.guardar(ARCHIVO_RUTAS, listaRutas);
        PersistenciaUtil.guardarEntero(ARCHIVO_NEXT_ID, nextId);
    }

    private void inicializarDatosEjemplo() {
        List<String> paraderos1 = new ArrayList<>();
        paraderos1.add("Terminal Norte");
        paraderos1.add("Plaza Central");
        paraderos1.add("Av. Universidad");
        paraderos1.add("Mercado Sur");
        paraderos1.add("Terminal Sur");

        Ruta ruta1 = new Ruta(0, "Ruta Norte-Sur", "R-001", paraderos1);
        crear(ruta1);

        // Ruta 2: Este-Oeste
        List<String> paraderos2 = new ArrayList<>();
        paraderos2.add("Terminal Este");
        paraderos2.add("Parque Industrial");
        paraderos2.add("Centro Comercial");
        paraderos2.add("Hospital General");
        paraderos2.add("Terminal Oeste");

        Ruta ruta2 = new Ruta(0, "Ruta Este-Oeste", "R-002", paraderos2);
        crear(ruta2);
        
        // Ruta 3: Circular Centro
        List<String> paraderos3 = new ArrayList<>();
        paraderos3.add("Plaza Central");
        paraderos3.add("Centro Comercial");
        paraderos3.add("Av. Universidad");
        paraderos3.add("Parque Industrial");
        paraderos3.add("Plaza Central");

        Ruta ruta3 = new Ruta(0, "Ruta Circular Centro", "R-003", paraderos3);
        crear(ruta3);
        
        // Ruta 4: Expreso Aeropuerto
        List<String> paraderos4 = new ArrayList<>();
        paraderos4.add("Terminal Norte");
        paraderos4.add("Av. Principal");
        paraderos4.add("Aeropuerto Internacional");

        Ruta ruta4 = new Ruta(0, "Expreso Aeropuerto", "R-004", paraderos4);
        crear(ruta4);
        
        // Ruta 5: Zona Residencial
        List<String> paraderos5 = new ArrayList<>();
        paraderos5.add("Terminal Este");
        paraderos5.add("Av. Principal");
        paraderos5.add("Zona Residencial Norte");
        paraderos5.add("Estadio Municipal");
        paraderos5.add("Plaza Central");

        Ruta ruta5 = new Ruta(0, "Ruta Residencial", "R-005", paraderos5);
        crear(ruta5);
        
        // Ruta 6: Zona Industrial
        List<String> paraderos6 = new ArrayList<>();
        paraderos6.add("Parque Industrial");
        paraderos6.add("Zona Industrial Sur");
        paraderos6.add("Mercado Sur");
        paraderos6.add("Terminal Sur");

        Ruta ruta6 = new Ruta(0, "Ruta Industrial", "R-006", paraderos6);
        crear(ruta6);
        
        // Ruta 7: Universitaria
        List<String> paraderos7 = new ArrayList<>();
        paraderos7.add("Terminal Norte");
        paraderos7.add("Estadio Municipal");
        paraderos7.add("Av. Universidad");
        paraderos7.add("Campus Norte");
        paraderos7.add("Campus Sur");
        paraderos7.add("Mercado Sur");

        Ruta ruta7 = new Ruta(0, "Ruta Universitaria", "R-007", paraderos7);
        crear(ruta7);
        
        // Ruta 8: Hospital Express
        List<String> paraderos8 = new ArrayList<>();
        paraderos8.add("Plaza Central");
        paraderos8.add("Hospital General");
        paraderos8.add("Hospital de Especialidades");
        paraderos8.add("Terminal Oeste");

        Ruta ruta8 = new Ruta(0, "Hospital Express", "R-008", paraderos8);
        crear(ruta8);
    }

    public synchronized Ruta crear(Ruta ruta) {
        if (ruta.getNombre() == null || ruta.getNombre().trim().isEmpty()) {
            throw new IllegalArgumentException("El nombre de la ruta es requerido");
        }
        if (ruta.getCodigo() == null || ruta.getCodigo().trim().isEmpty()) {
            throw new IllegalArgumentException("El código de la ruta es requerido");
        }

        for (Ruta r : listaRutas) {
            if (r.getCodigo().equalsIgnoreCase(ruta.getCodigo())) {
                throw new IllegalArgumentException("El código de ruta ya existe");
            }
        }

        ruta.setId(nextId++);
        listaRutas.agregar(ruta);

        if (ruta.getParaderos() != null && ruta.getParaderos().size() > 1) {
            grafoParaderos.agregarRuta(ruta.getParaderos(), 2.0);
            System.out.println("[RutaService] Paraderos agregados al GRAFO: " + ruta.getParaderos());
        }

        guardarDatos();

        System.out.println("[RutaService] Ruta creada: " + ruta);

        return ruta;
    }

    public List<Ruta> obtenerTodas() {
        List<Ruta> resultado = new ArrayList<>();
        for (Ruta ruta : listaRutas) {
            resultado.add(ruta);
        }
        return resultado;
    }

    /**
     * BUSCAR POR ID
     * 
     * @param id ID de la ruta
     * @return Ruta encontrada o null
     */
    public Ruta buscarPorId(int id) {
        for (Ruta ruta : listaRutas) {
            if (ruta.getId() == id) {
                return ruta;
            }
        }
        return null;
    }

    /**
     * BUSCAR POR CÓDIGO
     * 
     * @param codigo Código de la ruta
     * @return Ruta encontrada o null
     */
    public Ruta buscarPorCodigo(String codigo) {
        for (Ruta ruta : listaRutas) {
            if (ruta.getCodigo().equalsIgnoreCase(codigo)) {
                return ruta;
            }
        }
        return null;
    }

    public synchronized Ruta actualizar(int id, Ruta datos) {
        Ruta ruta = buscarPorId(id);
        if (ruta == null) {
            throw new IllegalArgumentException("Ruta no encontrada");
        }

        // Verificar código único si se está cambiando
        if (datos.getCodigo() != null && !datos.getCodigo().equalsIgnoreCase(ruta.getCodigo())) {
            for (Ruta r : listaRutas) {
                if (r.getCodigo().equalsIgnoreCase(datos.getCodigo()) && r.getId() != id) {
                    throw new IllegalArgumentException("El código de ruta ya existe");
                }
            }
            ruta.setCodigo(datos.getCodigo());
        }

        if (datos.getNombre() != null) {
            ruta.setNombre(datos.getNombre());
        }

        if (datos.getParaderos() != null) {
            ruta.setParaderos(datos.getParaderos());
            // Actualizar grafo con nuevos paraderos
            grafoParaderos.agregarRuta(ruta.getParaderos(), 2.0);
        }

        // *** GUARDAR CAMBIOS EN ARCHIVO .DAT ***
        guardarDatos();

        return ruta;
    }

    public synchronized boolean eliminar(int id) {
        boolean eliminado = listaRutas.eliminarSi(r -> r.getId() == id);
        
        if (eliminado) {
            guardarDatos();
        }
        
        return eliminado;
    }

    public RutaOptimaResult obtenerRutaOptima(String origen, String destino) {
        System.out.println("[RutaService] Buscando ruta óptima usando GRAFO y DIJKSTRA");
        System.out.println("  - Origen: " + origen);
        System.out.println("  - Destino: " + destino);

        GrafoParaderos.RutaOptima resultado = grafoParaderos.dijkstra(origen, destino);

        if (resultado == null) {
            System.out.println("  - Resultado: No se encontró ruta");
            return null;
        }

        System.out.println("  - Camino encontrado: " + resultado.getCamino());
        System.out.println("  - Distancia total: " + resultado.getDistanciaTotal() + " km");

        return new RutaOptimaResult(
            resultado.getCamino(),
            resultado.getDistanciaTotal(),
            origen,
            destino
        );
    }

    public List<String> obtenerParaderos() {
        return new ArrayList<>(grafoParaderos.obtenerVertices());
    }

    public static class RutaOptimaResult {
        private List<String> camino;
        private double distanciaTotal;
        private String origen;
        private String destino;

        public RutaOptimaResult(List<String> camino, double distanciaTotal, String origen, String destino) {
            this.camino = camino;
            this.distanciaTotal = distanciaTotal;
            this.origen = origen;
            this.destino = destino;
        }

        public List<String> getCamino() { return camino; }
        public double getDistanciaTotal() { return distanciaTotal; }
        public String getOrigen() { return origen; }
        public String getDestino() { return destino; }
    }
}
