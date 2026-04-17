package util;

import datastructures.ListaEnlazada;
import java.io.*;
import java.util.ArrayList;
import java.util.List;

/** Utilidad de persistencia en archivos .dat usando serialización. Soporta List y ListaEnlazada */
public class PersistenciaUtil {

    private static final String DATA_DIR = "data";

    static {
        File dir = new File(DATA_DIR);
        if (!dir.exists()) {
            dir.mkdirs();
            System.out.println("[PersistenciaUtil] Directorio de datos creado: " + dir.getAbsolutePath());
        }
    }

    public static <T extends Serializable> void guardar(String nombreArchivo, List<T> lista) {
        String ruta = DATA_DIR + "/" + nombreArchivo + ".dat";
        
        try (ObjectOutputStream oos = new ObjectOutputStream(
                new FileOutputStream(ruta))) {
            oos.writeObject(new ArrayList<>(lista));
            System.out.println("[PersistenciaUtil] Datos guardados en: " + ruta + " (" + lista.size() + " registros)");
        } catch (IOException e) {
            System.err.println("[PersistenciaUtil] Error al guardar " + ruta + ": " + e.getMessage());
        }
    }

    public static <T extends Serializable> void guardar(String nombreArchivo, ListaEnlazada<T> lista) {
        String ruta = DATA_DIR + "/" + nombreArchivo + ".dat";
        
        try (ObjectOutputStream oos = new ObjectOutputStream(
                new FileOutputStream(ruta))) {
            ArrayList<T> listaArray = new ArrayList<>();
            for (T elemento : lista) {
                listaArray.add(elemento);
            }
            oos.writeObject(listaArray);
            System.out.println("[PersistenciaUtil] ListaEnlazada guardada en: " + ruta + " (" + lista.tamanio() + " registros)");
        } catch (IOException e) {
            System.err.println("[PersistenciaUtil] Error al guardar " + ruta + ": " + e.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    public static <T extends Serializable> List<T> cargar(String nombreArchivo) {
        String ruta = DATA_DIR + "/" + nombreArchivo + ".dat";
        File archivo = new File(ruta);
        
        if (!archivo.exists()) {
            System.out.println("[PersistenciaUtil] Archivo no existe, retornando lista vacía: " + ruta);
            return new ArrayList<>();
        }

        try (ObjectInputStream ois = new ObjectInputStream(
                new FileInputStream(ruta))) {
            List<T> lista = (List<T>) ois.readObject();
            System.out.println("[PersistenciaUtil] Datos cargados de: " + ruta + " (" + lista.size() + " registros)");
            return lista;
        } catch (IOException | ClassNotFoundException e) {
            System.err.println("[PersistenciaUtil] Error al cargar " + ruta + ": " + e.getMessage());
            return new ArrayList<>();
        }
    }

    public static void guardarEntero(String nombreArchivo, int valor) {
        String ruta = DATA_DIR + "/" + nombreArchivo + ".dat";
        
        try (DataOutputStream dos = new DataOutputStream(
                new FileOutputStream(ruta))) {
            dos.writeInt(valor);
        } catch (IOException e) {
            System.err.println("[PersistenciaUtil] Error al guardar entero: " + e.getMessage());
        }
    }

    public static int cargarEntero(String nombreArchivo, int valorPorDefecto) {
        String ruta = DATA_DIR + "/" + nombreArchivo + ".dat";
        File archivo = new File(ruta);
        
        if (!archivo.exists()) {
            return valorPorDefecto;
        }

        try (DataInputStream dis = new DataInputStream(
                new FileInputStream(ruta))) {
            return dis.readInt();
        } catch (IOException e) {
            System.err.println("[PersistenciaUtil] Error al cargar entero: " + e.getMessage());
            return valorPorDefecto;
        }
    }

    public static boolean existeArchivo(String nombreArchivo) {
        String ruta = DATA_DIR + "/" + nombreArchivo + ".dat";
        return new File(ruta).exists();
    }

    public static boolean eliminarArchivo(String nombreArchivo) {
        String ruta = DATA_DIR + "/" + nombreArchivo + ".dat";
        File archivo = new File(ruta);
        if (archivo.exists()) {
            return archivo.delete();
        }
        return false;
    }
}
