package service;

import datastructures.ColaEspera;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import model.ElementoCola;
import model.Registro;
import util.PersistenciaUtil;

/** Servicio de registros. Cola FIFO + persistencia en .dat */
public class RegistroService {

    private static final String ARCHIVO_REGISTROS = "registros";
    private static final String ARCHIVO_COLA = "cola_espera";
    private static final String ARCHIVO_NEXT_ID = "registros_nextid";

    private ColaEspera colaEspera;

    private List<Registro> listaRegistros;

    private int nextRegistroId;

    public RegistroService() {
        this.colaEspera = new ColaEspera();
        this.listaRegistros = new ArrayList<>();
        this.nextRegistroId = 1;

        cargarDatos();
    }

    private void cargarDatos() {
        if (PersistenciaUtil.existeArchivo(ARCHIVO_REGISTROS)) {
            List<Registro> registrosGuardados = PersistenciaUtil.cargar(ARCHIVO_REGISTROS);
            listaRegistros.addAll(registrosGuardados);
            this.nextRegistroId = PersistenciaUtil.cargarEntero(ARCHIVO_NEXT_ID, 1);
            System.out.println("[RegistroService] Registros cargados desde archivo .dat");
        }

        if (PersistenciaUtil.existeArchivo(ARCHIVO_COLA)) {
            List<ElementoCola> colaGuardada = PersistenciaUtil.cargar(ARCHIVO_COLA);
            for (ElementoCola elemento : colaGuardada) {
                colaEspera.encolar(elemento);
            }
            System.out.println("[RegistroService] Cola de espera cargada desde archivo .dat");
        }
    }

    private void guardarRegistros() {
        PersistenciaUtil.guardar(ARCHIVO_REGISTROS, listaRegistros);
        PersistenciaUtil.guardarEntero(ARCHIVO_NEXT_ID, nextRegistroId);
    }

    private void guardarCola() {
        PersistenciaUtil.guardar(ARCHIVO_COLA, colaEspera.obtenerTodos());
    }

    public synchronized ElementoCola encolarMicro(int microId, int choferId, int rutaId) {
        if (microId <= 0 || choferId <= 0 || rutaId <= 0) {
            throw new IllegalArgumentException("Micro, chofer y ruta son requeridos");
        }

        if (colaEspera.contieneMicro(microId)) {
            throw new IllegalArgumentException("El micro ya está en la cola de espera");
        }

        String horaEncolado = Instant.now().toString();
        ElementoCola elemento = new ElementoCola(microId, choferId, rutaId, horaEncolado);

        colaEspera.encolar(elemento);
        guardarCola();

        System.out.println("[RegistroService] Micro ENCOLADO (COLA FIFO)");
        System.out.println("  - Posición en cola: " + colaEspera.getTamanio());
        System.out.println("  - Elemento: " + elemento);

        return elemento;
    }

    public synchronized Registro registrarSalida() {
        if (colaEspera.estaVacia()) {
            throw new IllegalArgumentException("No hay micros en la cola de espera");
        }

        ElementoCola elemento = colaEspera.desencolar();

        System.out.println("[RegistroService] Micro DESENCOLADO (COLA FIFO)");
        System.out.println("  - El primer micro en la cola ha salido");
        System.out.println("  - Micros restantes en cola: " + colaEspera.getTamanio());

        String horaSalida = Instant.now().toString();
        Registro registro = new Registro(
            nextRegistroId++,
            elemento.getMicroId(),
            elemento.getChoferId(),
            elemento.getRutaId(),
            horaSalida
        );

        listaRegistros.add(registro);
        guardarCola();
        guardarRegistros();

        System.out.println("  - Registro creado: " + registro);

        return registro;
    }

    public synchronized Registro registrarEntrada(int registroId) {
        Registro registro = null;
        for (Registro r : listaRegistros) {
            if (r.getId() == registroId && "en_ruta".equals(r.getEstado())) {
                registro = r;
                break;
            }
        }

        if (registro == null) {
            throw new IllegalArgumentException("Registro no encontrado o micro no está en ruta");
        }

        String horaEntrada = Instant.now().toString();
        registro.completar(horaEntrada);

        guardarRegistros();

        System.out.println("[RegistroService] Entrada registrada");
        System.out.println("  - Registro actualizado: " + registro);

        return registro;
    }

    public List<Registro> obtenerRegistros() {
        return new ArrayList<>(listaRegistros);
    }

    public List<ElementoCola> obtenerColaEspera() {
        return colaEspera.obtenerTodos();
    }

    public List<Registro> obtenerMicrosEnRuta() {
        List<Registro> enRuta = new ArrayList<>();
        for (Registro r : listaRegistros) {
            if ("en_ruta".equals(r.getEstado())) {
                enRuta.add(r);
            }
        }
        return enRuta;
    }

    public ElementoCola verProximoEnSalir() {
        return colaEspera.verFrente();
    }

    public EstadisticasRegistro obtenerEstadisticas() {
        int microsEnCola = colaEspera.getTamanio();
        int microsEnRuta = 0;
        int salidasHoy = 0;

        String hoy = Instant.now().toString().split("T")[0];

        for (Registro r : listaRegistros) {
            if ("en_ruta".equals(r.getEstado())) {
                microsEnRuta++;
            }
            if (r.getHoraSalida() != null && r.getHoraSalida().startsWith(hoy)) {
                salidasHoy++;
            }
        }

        return new EstadisticasRegistro(microsEnCola, microsEnRuta, salidasHoy, listaRegistros.size());
    }

    public static class EstadisticasRegistro {
        public int microsEnCola;
        public int microsEnRuta;
        public int salidasHoy;
        public int totalRegistros;

        public EstadisticasRegistro(int microsEnCola, int microsEnRuta, int salidasHoy, int totalRegistros) {
            this.microsEnCola = microsEnCola;
            this.microsEnRuta = microsEnRuta;
            this.salidasHoy = salidasHoy;
            this.totalRegistros = totalRegistros;
        }
    }
}
