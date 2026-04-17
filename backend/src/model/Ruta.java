package model;

import java.io.Serializable;
import java.util.ArrayList;
import java.util.List;

public class Ruta implements Serializable {
    private static final long serialVersionUID = 1L;
    private int id;
    private String nombre;
    private String codigo;
    private List<String> paraderos;

    public Ruta() {
        this.paraderos = new ArrayList<>();
    }

    public Ruta(int id, String nombre, String codigo, List<String> paraderos) {
        this.id = id;
        this.nombre = nombre;
        this.codigo = codigo != null ? codigo.toUpperCase() : null;
        this.paraderos = paraderos != null ? new ArrayList<>(paraderos) : new ArrayList<>();
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getCodigo() {
        return codigo;
    }

    public void setCodigo(String codigo) {
        this.codigo = codigo != null ? codigo.toUpperCase() : null;
    }

    public List<String> getParaderos() {
        return paraderos;
    }

    public void setParaderos(List<String> paraderos) {
        this.paraderos = paraderos != null ? new ArrayList<>(paraderos) : new ArrayList<>();
    }

    public void agregarParadero(String paradero) {
        this.paraderos.add(paradero);
    }

    @Override
    public String toString() {
        return "Ruta{id=" + id + ", nombre='" + nombre + "', codigo='" + codigo + 
               "', paraderos=" + paraderos + "}";
    }
}
