package service;

import datastructures.ArbolBST;
import datastructures.ListaEnlazada;
import java.util.ArrayList;
import java.util.List;
import model.Micro;
import util.PersistenciaUtil;

/** Servicio de micros. Lista Enlazada + Árbol BST + persistencia en .dat */
public class MicroService {

    private static final String ARCHIVO_MICROS = "micros";
    private static final String ARCHIVO_NEXT_ID = "micros_nextid";

    private ListaEnlazada<Micro> listaMicros;

    private ArbolBST arbolMicros;

    private int nextId;

    public MicroService() {
        this.listaMicros = new ListaEnlazada<>();
        this.arbolMicros = new ArbolBST();
        this.nextId = 1;

        // Cargar datos desde archivo .dat
        cargarDatos();
    }

    private void cargarDatos() {
        if (PersistenciaUtil.existeArchivo(ARCHIVO_MICROS)) {
            List<Micro> microsGuardados = PersistenciaUtil.cargar(ARCHIVO_MICROS);
            for (Micro micro : microsGuardados) {
                listaMicros.agregar(micro);
                arbolMicros.insertar(micro);
            }
            this.nextId = PersistenciaUtil.cargarEntero(ARCHIVO_NEXT_ID, 1);
            System.out.println("[MicroService] Datos cargados desde archivo .dat");
        } else {
            inicializarDatosEjemplo();
            System.out.println("[MicroService] Datos de ejemplo inicializados");
        }
    }

    private void guardarDatos() {
        PersistenciaUtil.guardar(ARCHIVO_MICROS, listaMicros);
        PersistenciaUtil.guardarEntero(ARCHIVO_NEXT_ID, nextId);
    }

    private void inicializarDatosEjemplo() {
        crear(new Micro(0, "ABC-123", 40, "activo"));
        crear(new Micro(0, "DEF-456", 35, "activo"));
        crear(new Micro(0, "GHI-789", 45, "mantenimiento"));
        crear(new Micro(0, "JKL-012", 42, "activo"));
        crear(new Micro(0, "MNO-345", 38, "activo"));
        crear(new Micro(0, "PQR-678", 50, "activo"));
        crear(new Micro(0, "STU-901", 36, "inactivo"));
        crear(new Micro(0, "VWX-234", 44, "activo"));
        crear(new Micro(0, "YZA-567", 40, "mantenimiento"));
        crear(new Micro(0, "BCD-890", 48, "activo"));
    }

    public synchronized Micro crear(Micro micro) {
        if (micro.getPlaca() == null || micro.getPlaca().trim().isEmpty()) {
            throw new IllegalArgumentException("La placa es requerida");
        }

        if (arbolMicros.buscarPorPlaca(micro.getPlaca()) != null) {
            throw new IllegalArgumentException("La placa ya existe");
        }

        micro.setId(nextId++);
        micro.setPlaca(micro.getPlaca().toUpperCase());

        if (micro.getEstado() == null) {
            micro.setEstado("activo");
        }

        listaMicros.agregar(micro);
        arbolMicros.insertar(micro);
        guardarDatos();

        System.out.println("[MicroService] Micro creado: " + micro);
        System.out.println("  - Agregado a Lista Enlazada (size=" + listaMicros.tamanio() + ")");
        System.out.println("  - Agregado a Árbol BST (size=" + arbolMicros.getSize() + ")");
        System.out.println("  - Estructura Lista: " + listaMicros);

        return micro;
    }

    public List<Micro> obtenerTodos() {
        List<Micro> resultado = new ArrayList<>();
        for (Micro micro : listaMicros) {
            resultado.add(micro);
        }
        return resultado;
    }

    public Micro buscarPorId(int id) {
        for (Micro micro : listaMicros) {
            if (micro.getId() == id) {
                return micro;
            }
        }
        return null;
    }

    public Micro buscarPorPlaca(String placa) {
        if (placa == null) return null;

        Micro encontrado = arbolMicros.buscarPorPlaca(placa);

        if (encontrado != null) {
            System.out.println("[MicroService] Búsqueda por placa '" + placa + "' usando ÁRBOL BST: ENCONTRADO");
        } else {
            System.out.println("[MicroService] Búsqueda por placa '" + placa + "' usando ÁRBOL BST: NO ENCONTRADO");
        }

        return encontrado;
    }

    public synchronized Micro actualizar(int id, Micro datos) {
        Micro micro = buscarPorId(id);
        if (micro == null) {
            throw new IllegalArgumentException("Micro no encontrado");
        }

        if (datos.getPlaca() != null && !datos.getPlaca().equalsIgnoreCase(micro.getPlaca())) {
            if (arbolMicros.buscarPorPlaca(datos.getPlaca()) != null) {
                throw new IllegalArgumentException("La placa ya existe");
            }

            arbolMicros.eliminar(micro.getPlaca());
            micro.setPlaca(datos.getPlaca().toUpperCase());
            arbolMicros.insertar(micro);
        }

        if (datos.getCapacidad() > 0) {
            micro.setCapacidad(datos.getCapacidad());
        }
        if (datos.getEstado() != null) {
            micro.setEstado(datos.getEstado());
        }

        guardarDatos();

        return micro;
    }

    public synchronized boolean eliminar(int id) {
        Micro micro = buscarPorId(id);
        if (micro == null) {
            return false;
        }

        listaMicros.eliminarSi(m -> m.getId() == id);
        arbolMicros.eliminar(micro.getPlaca());
        guardarDatos();

        System.out.println("[MicroService] Micro eliminado: " + micro);

        return true;
    }

    public List<Micro> obtenerOrdenadosPorPlaca() {
        List<Micro> ordenados = new ArrayList<>();
        arbolMicros.recorridoInOrden(ordenados);
        return ordenados;
    }
}
