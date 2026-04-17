package model;

import java.io.Serializable;

public class Registro implements Serializable {
    private static final long serialVersionUID = 1L;
    private int id;
    private int microId;
    private int choferId;
    private int rutaId;
    private String horaSalida;
    private String horaEntrada;
    private String estado;

    public Registro() {}

    public Registro(int id, int microId, int choferId, int rutaId, String horaSalida) {
        this.id = id;
        this.microId = microId;
        this.choferId = choferId;
        this.rutaId = rutaId;
        this.horaSalida = horaSalida;
        this.horaEntrada = null;
        this.estado = "en_ruta";
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public int getMicroId() {
        return microId;
    }

    public void setMicroId(int microId) {
        this.microId = microId;
    }

    public int getChoferId() {
        return choferId;
    }

    public void setChoferId(int choferId) {
        this.choferId = choferId;
    }

    public int getRutaId() {
        return rutaId;
    }

    public void setRutaId(int rutaId) {
        this.rutaId = rutaId;
    }

    public String getHoraSalida() {
        return horaSalida;
    }

    public void setHoraSalida(String horaSalida) {
        this.horaSalida = horaSalida;
    }

    public String getHoraEntrada() {
        return horaEntrada;
    }

    public void setHoraEntrada(String horaEntrada) {
        this.horaEntrada = horaEntrada;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public void completar(String horaEntrada) {
        this.horaEntrada = horaEntrada;
        this.estado = "completado";
    }

    @Override
    public String toString() {
        return "Registro{id=" + id + ", microId=" + microId + ", choferId=" + choferId +
               ", rutaId=" + rutaId + ", horaSalida='" + horaSalida + 
               "', horaEntrada='" + horaEntrada + "', estado='" + estado + "'}";
    }
}
