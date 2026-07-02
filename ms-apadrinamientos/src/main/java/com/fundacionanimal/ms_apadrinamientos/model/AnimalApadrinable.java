package com.fundacionanimal.ms_apadrinamientos.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

@Entity
@Table(name = "ANIMAL_APADRINABLE")
public class AnimalApadrinable {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_animal")
	private Long idAnimal;

	@Column(name = "nombre", nullable = false, length = 100)
	private String nombre;

	@Column(name = "especie", nullable = false, length = 50)
	private String especie;

	@Column(name = "edad_aproximada", length = 50)
	private String edadAproximada;

	@Column(name = "descripcion", nullable = false, length = 500)
	private String descripcion;

	@Lob
	@Column(name = "imagen_url", columnDefinition = "LONGTEXT")
	private String imagenUrl;

	@Column(name = "activo", nullable = false)
	private Boolean activo;

	public AnimalApadrinable() {
	}

	public Long getIdAnimal() {
		return idAnimal;
	}

	public void setIdAnimal(Long idAnimal) {
		this.idAnimal = idAnimal;
	}

	public String getNombre() {
		return nombre;
	}

	public void setNombre(String nombre) {
		this.nombre = nombre;
	}

	public String getEspecie() {
		return especie;
	}

	public void setEspecie(String especie) {
		this.especie = especie;
	}

	public String getEdadAproximada() {
		return edadAproximada;
	}

	public void setEdadAproximada(String edadAproximada) {
		this.edadAproximada = edadAproximada;
	}

	public String getDescripcion() {
		return descripcion;
	}

	public void setDescripcion(String descripcion) {
		this.descripcion = descripcion;
	}

	public String getImagenUrl() {
		return imagenUrl;
	}

	public void setImagenUrl(String imagenUrl) {
		this.imagenUrl = imagenUrl;
	}

	public Boolean getActivo() {
		return activo;
	}

	public void setActivo(Boolean activo) {
		this.activo = activo;
	}
}
