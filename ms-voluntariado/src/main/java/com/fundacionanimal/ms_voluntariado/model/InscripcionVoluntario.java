package com.fundacionanimal.ms_voluntariado.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "INSCRIPCION_VOLUNTARIO")
public class InscripcionVoluntario {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_inscripcion")
	private Long idInscripcion;

	@Column(name = "id_actividad", nullable = false)
	private Long idActividad;

	@Column(name = "rut_voluntario", nullable = false, length = 12)
	private String rutVoluntario;

	@Column(name = "nombre_voluntario", length = 100)
	private String nombreVoluntario;

	@Column(name = "telefono_voluntario", length = 20)
	private String telefonoVoluntario;

	@Column(name = "asistencia_confirmada", nullable = false)
	private Boolean asistenciaConfirmada;

	public InscripcionVoluntario() {
	}

	public InscripcionVoluntario(Long idActividad, String rutVoluntario, String nombreVoluntario,
			String telefonoVoluntario, Boolean asistenciaConfirmada) {
		this.idActividad = idActividad;
		this.rutVoluntario = rutVoluntario;
		this.nombreVoluntario = nombreVoluntario;
		this.telefonoVoluntario = telefonoVoluntario;
		this.asistenciaConfirmada = asistenciaConfirmada;
	}

	public Long getIdInscripcion() {
		return idInscripcion;
	}

	public void setIdInscripcion(Long idInscripcion) {
		this.idInscripcion = idInscripcion;
	}

	public Long getIdActividad() {
		return idActividad;
	}

	public void setIdActividad(Long idActividad) {
		this.idActividad = idActividad;
	}

	public String getRutVoluntario() {
		return rutVoluntario;
	}

	public void setRutVoluntario(String rutVoluntario) {
		this.rutVoluntario = rutVoluntario;
	}

	public String getNombreVoluntario() {
		return nombreVoluntario;
	}

	public void setNombreVoluntario(String nombreVoluntario) {
		this.nombreVoluntario = nombreVoluntario;
	}

	public String getTelefonoVoluntario() {
		return telefonoVoluntario;
	}

	public void setTelefonoVoluntario(String telefonoVoluntario) {
		this.telefonoVoluntario = telefonoVoluntario;
	}

	public Boolean getAsistenciaConfirmada() {
		return asistenciaConfirmada;
	}

	public void setAsistenciaConfirmada(Boolean asistenciaConfirmada) {
		this.asistenciaConfirmada = asistenciaConfirmada;
	}
}
