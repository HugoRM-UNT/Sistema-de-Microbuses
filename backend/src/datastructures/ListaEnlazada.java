package datastructures;

import java.io.Serializable;
import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.function.Predicate;

/**
 * Lista enlazada simple con nodos
 * Inserción/eliminación: O(1) al inicio, O(n) en otras posiciones
 */
public class ListaEnlazada<T> implements Iterable<T>, Serializable {

    private static final long serialVersionUID = 1L;

    private class Nodo implements Serializable {
        private static final long serialVersionUID = 1L;
        
        T dato;
        Nodo siguiente;
        
        Nodo(T dato) {
            this.dato = dato;
            this.siguiente = null;
        }
    }

    private Nodo cabeza;
    private Nodo cola;
    private int tamanio;

    public ListaEnlazada() {
        this.cabeza = null;
        this.cola = null;
        this.tamanio = 0;
    }

    public void agregar(T dato) {
        Nodo nuevoNodo = new Nodo(dato);
        
        if (estaVacia()) {
            cabeza = nuevoNodo;
            cola = nuevoNodo;
        } else {
            cola.siguiente = nuevoNodo;
            cola = nuevoNodo;
        }
        
        tamanio++;
    }

    public void agregarAlInicio(T dato) {
        Nodo nuevoNodo = new Nodo(dato);
        
        if (estaVacia()) {
            cabeza = nuevoNodo;
            cola = nuevoNodo;
        } else {
            nuevoNodo.siguiente = cabeza;
            cabeza = nuevoNodo;
        }
        
        tamanio++;
    }

    public T obtener(int indice) {
        verificarIndice(indice);
        
        Nodo actual = cabeza;
        for (int i = 0; i < indice; i++) {
            actual = actual.siguiente;
        }
        
        return actual.dato;
    }

    public T eliminar(int indice) {
        verificarIndice(indice);
        
        T datoEliminado;
        
        if (indice == 0) {
            datoEliminado = cabeza.dato;
            cabeza = cabeza.siguiente;
            if (cabeza == null) {
                cola = null;
            }
        } else {
            Nodo anterior = cabeza;
            for (int i = 0; i < indice - 1; i++) {
                anterior = anterior.siguiente;
            }
            
            datoEliminado = anterior.siguiente.dato;
            anterior.siguiente = anterior.siguiente.siguiente;
            
            if (anterior.siguiente == null) {
                cola = anterior;
            }
        }
        
        tamanio--;
        return datoEliminado;
    }

    public boolean eliminarElemento(T dato) {
        if (estaVacia()) {
            return false;
        }
        
        if (cabeza.dato.equals(dato)) {
            cabeza = cabeza.siguiente;
            if (cabeza == null) {
                cola = null;
            }
            tamanio--;
            return true;
        }
        
        Nodo anterior = cabeza;
        while (anterior.siguiente != null) {
            if (anterior.siguiente.dato.equals(dato)) {
                anterior.siguiente = anterior.siguiente.siguiente;
                if (anterior.siguiente == null) {
                    cola = anterior;
                }
                tamanio--;
                return true;
            }
            anterior = anterior.siguiente;
        }
        
        return false;
    }

    public boolean eliminarSi(Predicate<T> condicion) {
        boolean eliminado = false;
        
        while (cabeza != null && condicion.test(cabeza.dato)) {
            cabeza = cabeza.siguiente;
            tamanio--;
            eliminado = true;
        }
        
        if (cabeza == null) {
            cola = null;
            return eliminado;
        }
        
        Nodo anterior = cabeza;
        while (anterior.siguiente != null) {
            if (condicion.test(anterior.siguiente.dato)) {
                anterior.siguiente = anterior.siguiente.siguiente;
                tamanio--;
                eliminado = true;
            } else {
                anterior = anterior.siguiente;
            }
        }
        
        cola = anterior;
        while (cola.siguiente != null) {
            cola = cola.siguiente;
        }
        
        return eliminado;
    }

    public boolean contiene(T dato) {
        Nodo actual = cabeza;
        while (actual != null) {
            if (actual.dato.equals(dato)) {
                return true;
            }
            actual = actual.siguiente;
        }
        return false;
    }

    public int indiceDe(T dato) {
        Nodo actual = cabeza;
        int indice = 0;
        
        while (actual != null) {
            if (actual.dato.equals(dato)) {
                return indice;
            }
            actual = actual.siguiente;
            indice++;
        }
        
        return -1;
    }

    public int tamanio() {
        return tamanio;
    }

    public int size() {
        return tamanio;
    }

    public boolean estaVacia() {
        return tamanio == 0;
    }

    public void limpiar() {
        cabeza = null;
        cola = null;
        tamanio = 0;
    }

    private void verificarIndice(int indice) {
        if (indice < 0 || indice >= tamanio) {
            throw new IndexOutOfBoundsException(
                "Índice: " + indice + ", Tamaño: " + tamanio);
        }
    }

    @Override
    public Iterator<T> iterator() {
        return new Iterator<T>() {
            private Nodo actual = cabeza;

            @Override
            public boolean hasNext() {
                return actual != null;
            }

            @Override
            public T next() {
                if (!hasNext()) {
                    throw new NoSuchElementException();
                }
                T dato = actual.dato;
                actual = actual.siguiente;
                return dato;
            }
        };
    }

    @Override
    public String toString() {
        if (estaVacia()) {
            return "[Lista Vacía]";
        }
        
        StringBuilder sb = new StringBuilder();
        sb.append("[HEAD] -> ");
        
        Nodo actual = cabeza;
        while (actual != null) {
            sb.append("[").append(actual.dato).append("]");
            if (actual.siguiente != null) {
                sb.append(" -> ");
            }
            actual = actual.siguiente;
        }
        sb.append(" -> [NULL]");
        
        return sb.toString();
    }

    public void imprimirEstructura() {
        System.out.println("╔══════════════════════════════════════════════════════════════╗");
        System.out.println("║           ESTRUCTURA DE LISTA ENLAZADA                       ║");
        System.out.println("╠══════════════════════════════════════════════════════════════╣");
        System.out.println("║  Tamaño: " + tamanio);
        System.out.println("║  Cabeza: " + (cabeza != null ? cabeza.dato : "null"));
        System.out.println("║  Cola:   " + (cola != null ? cola.dato : "null"));
        System.out.println("╠══════════════════════════════════════════════════════════════╣");
        System.out.println("║  Nodos:");
        
        Nodo actual = cabeza;
        int i = 0;
        while (actual != null) {
            System.out.println("║    [" + i + "] " + actual.dato + 
                (actual.siguiente != null ? " -> siguiente" : " -> NULL"));
            actual = actual.siguiente;
            i++;
        }
        
        System.out.println("╚══════════════════════════════════════════════════════════════╝");
    }
}
