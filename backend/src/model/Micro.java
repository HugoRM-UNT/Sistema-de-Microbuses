package model;

import java.io.Serializable;

public class Micro implements Serializable {
    private static final long serialVersionUID = 1L;
    private int id;
    private String placa;
    private int capacidad;
    private String estado;

    public Micro() {}

    public Micro(int id, String placa, int capacidad, String estado) {
        this.id = id;
        this.placa = placa.toUpperCase();
        this.capacidad = capacidad;
        this.estado = estado != null ? estado : "activo";
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getPlaca() {
        return placa;
    }

    public void setPlaca(String placa) {
        this.placa = placa != null ? placa.toUpperCase() : null;
    }

    public int getCapacidad() {
        return capacidad;
    }

    public void setCapacidad(int capacidad) {
        this.capacidad = capacidad;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    @Override
    public String toString() {
        return "Micro{id=" + id + ", placa='" + placa + "', capacidad=" + capacidad + ", estado='" + estado + "'}";
    }
}
