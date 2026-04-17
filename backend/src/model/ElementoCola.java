package model;

import java.io.Serializable;

public class ElementoCola implements Serializable {
    private static final long serialVersionUID = 1L;
    private int microId;
    private int choferId;
    private int rutaId;
    private String horaEncolado;

    public ElementoCola() {}

    public ElementoCola(int microId, int choferId, int rutaId, String horaEncolado) {
        this.microId = microId;
        this.choferId = choferId;
        this.rutaId = rutaId;
        this.horaEncolado = horaEncolado;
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

    public String getHoraEncolado() {
        return horaEncolado;
    }

    public void setHoraEncolado(String horaEncolado) {
        this.horaEncolado = horaEncolado;
    }

    @Override
    public String toString() {
        return "ElementoCola{microId=" + microId + ", choferId=" + choferId + 
               ", rutaId=" + rutaId + ", horaEncolado='" + horaEncolado + "'}";
    }
}
