package datastructures;

import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;
import model.ElementoCola;

/**
 * Cola FIFO (First In, First Out) para gestión de micros
 * Operaciones O(1): encolar, desencolar
 */
public class ColaEspera {

    private LinkedList<ElementoCola> cola;

    public ColaEspera() {
        this.cola = new LinkedList<>();
    }

    public boolean encolar(ElementoCola elemento) {
        return cola.offer(elemento);
    }

    public ElementoCola desencolar() {
        return cola.poll();
    }

    public ElementoCola verFrente() {
        return cola.peek();
    }

    public boolean estaVacia() {
        return cola.isEmpty();
    }

    public int getTamanio() {
        return cola.size();
    }

    public List<ElementoCola> obtenerTodos() {
        return new ArrayList<>(cola);
    }

    public boolean contieneMicro(int microId) {
        for (ElementoCola elemento : cola) {
            if (elemento.getMicroId() == microId) {
                return true;
            }
        }
        return false;
    }

    public void limpiar() {
        cola.clear();
    }

    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder("ColaEspera[");
        sb.append("tamaño=").append(cola.size());
        sb.append(", elementos=").append(cola);
        sb.append("]");
        return sb.toString();
    }
}
