package model;

import java.io.Serializable;

public class Chofer implements Serializable {
    private static final long serialVersionUID = 1L;
    private int id;
    private String nombre;
    private String dni;
    private String telefono;
    private Integer microId;

    public Chofer() {}

    public Chofer(int id, String nombre, String dni, String telefono, Integer microId) {
        this.id = id;
        this.nombre = nombre;
        this.dni = dni;
        this.telefono = telefono != null ? telefono : "";
        this.microId = microId;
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

    public String getDni() {
        return dni;
    }

    public void setDni(String dni) {
        this.dni = dni;
    }

    public String getTelefono() {
        return telefono;
    }

    public void setTelefono(String telefono) {
        this.telefono = telefono;
    }

    public Integer getMicroId() {
        return microId;
    }

    public void setMicroId(Integer microId) {
        this.microId = microId;
    }

    @Override
    public String toString() {
        return "Chofer{id=" + id + ", nombre='" + nombre + "', dni='" + dni + 
               "', telefono='" + telefono + "', microId=" + microId + "}";
    }
}
