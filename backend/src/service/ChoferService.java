package service;

import datastructures.ListaEnlazada;
import java.util.ArrayList;
import java.util.List;
import model.Chofer;
import util.PersistenciaUtil;

/** Servicio de choferes. Lista Enlazada + persistencia en .dat */
public class ChoferService {

    private static final String ARCHIVO_CHOFERES = "choferes";
    private static final String ARCHIVO_NEXT_ID = "choferes_nextid";

    private ListaEnlazada<Chofer> listaChoferes;

    private int nextId;

    public ChoferService() {
        this.listaChoferes = new ListaEnlazada<>();
        this.nextId = 1;

        // Cargar datos desde archivo .dat
        cargarDatos();
    }

    private void cargarDatos() {
        if (PersistenciaUtil.existeArchivo(ARCHIVO_CHOFERES)) {
            List<Chofer> choferesGuardados = PersistenciaUtil.cargar(ARCHIVO_CHOFERES);
            for (Chofer chofer : choferesGuardados) {
                listaChoferes.agregar(chofer);
            }
            this.nextId = PersistenciaUtil.cargarEntero(ARCHIVO_NEXT_ID, 1);
            System.out.println("[ChoferService] Datos cargados desde archivo .dat");
        } else {
            inicializarDatosEjemplo();
            System.out.println("[ChoferService] Datos de ejemplo inicializados");
        }
    }

    private void guardarDatos() {
        PersistenciaUtil.guardar(ARCHIVO_CHOFERES, listaChoferes);
        PersistenciaUtil.guardarEntero(ARCHIVO_NEXT_ID, nextId);
    }

    private void inicializarDatosEjemplo() {
        crear(new Chofer(0, "Juan Pérez", "12345678", "987654321", 1));
        crear(new Chofer(0, "Carlos López", "87654321", "912345678", 2));
        crear(new Chofer(0, "María González", "45678912", "956789123", 1));
        crear(new Chofer(0, "Pedro Ramírez", "78945612", "923456789", 3));
        crear(new Chofer(0, "Ana Torres", "32165498", "998765432", 2));
        crear(new Chofer(0, "Luis Fernández", "65478932", "945678912", 1));
        crear(new Chofer(0, "Rosa Mendoza", "98765432", "987123456", 2));
        crear(new Chofer(0, "Jorge Silva", "15935748", "912398765", 3));
    }

    public synchronized Chofer crear(Chofer chofer) {
        if (chofer.getNombre() == null || chofer.getNombre().trim().isEmpty()) {
            throw new IllegalArgumentException("El nombre es requerido");
        }
        if (chofer.getDni() == null || chofer.getDni().trim().isEmpty()) {
            throw new IllegalArgumentException("El DNI es requerido");
        }

        for (Chofer c : listaChoferes) {
            if (c.getDni().equals(chofer.getDni())) {
                throw new IllegalArgumentException("El DNI ya está registrado");
            }
        }

        chofer.setId(nextId++);

        listaChoferes.agregar(chofer);
        guardarDatos();

        System.out.println("[ChoferService] Chofer creado y agregado a LISTA ENLAZADA: " + chofer);
        System.out.println("  - Tamaño actual de la lista: " + listaChoferes.tamanio());
        System.out.println("  - Estructura: " + listaChoferes);

        return chofer;
    }

    public List<Chofer> obtenerTodos() {
        List<Chofer> resultado = new ArrayList<>();
        for (Chofer chofer : listaChoferes) {
            resultado.add(chofer);
        }
        return resultado;
    }

    public Chofer buscarPorId(int id) {
        for (Chofer chofer : listaChoferes) {
            if (chofer.getId() == id) {
                return chofer;
            }
        }
        return null;
    }

    public Chofer buscarPorDni(String dni) {
        for (Chofer chofer : listaChoferes) {
            if (chofer.getDni().equals(dni)) {
                return chofer;
            }
        }
        return null;
    }

    public synchronized Chofer actualizar(int id, Chofer datos) {
        Chofer chofer = buscarPorId(id);
        if (chofer == null) {
            throw new IllegalArgumentException("Chofer no encontrado");
        }

        if (datos.getDni() != null && !datos.getDni().equals(chofer.getDni())) {
            for (Chofer c : listaChoferes) {
                if (c.getDni().equals(datos.getDni()) && c.getId() != id) {
                    throw new IllegalArgumentException("El DNI ya está registrado");
                }
            }
            chofer.setDni(datos.getDni());
        }

        if (datos.getNombre() != null) {
            chofer.setNombre(datos.getNombre());
        }
        if (datos.getTelefono() != null) {
            chofer.setTelefono(datos.getTelefono());
        }
        chofer.setMicroId(datos.getMicroId());

        guardarDatos();

        return chofer;
    }

    public synchronized boolean eliminar(int id) {
        boolean eliminado = listaChoferes.eliminarSi(c -> c.getId() == id);
        
        if (eliminado) {
            guardarDatos();
        }
        
        return eliminado;
    }

    public List<Chofer> obtenerPorMicro(int microId) {
        List<Chofer> resultado = new ArrayList<>();
        for (Chofer chofer : listaChoferes) {
            if (chofer.getMicroId() != null && chofer.getMicroId() == microId) {
                resultado.add(chofer);
            }
        }
        return resultado;
    }
}
