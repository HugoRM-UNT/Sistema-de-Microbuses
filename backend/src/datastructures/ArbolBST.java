package datastructures;

import model.Micro;

/**
 * Árbol Binario de Búsqueda ordenado por placa
 * Búsqueda: O(log n) promedio, Inserción: O(log n)
 */
public class ArbolBST {

    private class NodoBST {
        Micro micro;
        NodoBST izquierdo;
        NodoBST derecho;

        NodoBST(Micro micro) {
            this.micro = micro;
            this.izquierdo = null;
            this.derecho = null;
        }
    }

    private NodoBST raiz;
    private int size;

    public ArbolBST() {
        this.raiz = null;
        this.size = 0;
    }

    public void insertar(Micro micro) {
        raiz = insertarRecursivo(raiz, micro);
        size++;
    }

    private NodoBST insertarRecursivo(NodoBST nodo, Micro micro) {
        if (nodo == null) {
            return new NodoBST(micro);
        }

        int comparacion = micro.getPlaca().compareTo(nodo.micro.getPlaca());

        if (comparacion < 0) {
            nodo.izquierdo = insertarRecursivo(nodo.izquierdo, micro);
        } else if (comparacion > 0) {
            nodo.derecho = insertarRecursivo(nodo.derecho, micro);
        }

        return nodo;
    }

    public Micro buscarPorPlaca(String placa) {
        return buscarPorPlacaRecursivo(raiz, placa.toUpperCase());
    }

    private Micro buscarPorPlacaRecursivo(NodoBST nodo, String placa) {
        if (nodo == null) {
            return null;
        }

        int comparacion = placa.compareTo(nodo.micro.getPlaca());

        if (comparacion == 0) {
            return nodo.micro;
        } else if (comparacion < 0) {
            return buscarPorPlacaRecursivo(nodo.izquierdo, placa);
        } else {
            return buscarPorPlacaRecursivo(nodo.derecho, placa);
        }
    }

    public Micro buscarPorId(int id) {
        return buscarPorIdRecursivo(raiz, id);
    }

    private Micro buscarPorIdRecursivo(NodoBST nodo, int id) {
        if (nodo == null) {
            return null;
        }

        if (nodo.micro.getId() == id) {
            return nodo.micro;
        }

        Micro encontrado = buscarPorIdRecursivo(nodo.izquierdo, id);
        if (encontrado != null) {
            return encontrado;
        }
        return buscarPorIdRecursivo(nodo.derecho, id);
    }

    public void recorridoInOrden(java.util.List<Micro> lista) {
        inOrdenRecursivo(raiz, lista);
    }

    private void inOrdenRecursivo(NodoBST nodo, java.util.List<Micro> lista) {
        if (nodo != null) {
            inOrdenRecursivo(nodo.izquierdo, lista);
            lista.add(nodo.micro);
            inOrdenRecursivo(nodo.derecho, lista);
        }
    }

    public boolean estaVacio() {
        return raiz == null;
    }

    public int getSize() {
        return size;
    }

    public boolean eliminar(String placa) {
        int sizeAnterior = size;
        raiz = eliminarRecursivo(raiz, placa.toUpperCase());
        return size < sizeAnterior;
    }

    private NodoBST eliminarRecursivo(NodoBST nodo, String placa) {
        if (nodo == null) {
            return null;
        }

        int comparacion = placa.compareTo(nodo.micro.getPlaca());

        if (comparacion < 0) {
            nodo.izquierdo = eliminarRecursivo(nodo.izquierdo, placa);
        } else if (comparacion > 0) {
            nodo.derecho = eliminarRecursivo(nodo.derecho, placa);
        } else {
            size--;

            if (nodo.izquierdo == null && nodo.derecho == null) {
                return null;
            }

            if (nodo.izquierdo == null) {
                return nodo.derecho;
            }
            if (nodo.derecho == null) {
                return nodo.izquierdo;
            }

            Micro sucesor = encontrarMinimo(nodo.derecho);
            nodo.micro = sucesor;
            nodo.derecho = eliminarRecursivo(nodo.derecho, sucesor.getPlaca());
            size++;
        }

        return nodo;
    }

    private Micro encontrarMinimo(NodoBST nodo) {
        while (nodo.izquierdo != null) {
            nodo = nodo.izquierdo;
        }
        return nodo.micro;
    }
}
