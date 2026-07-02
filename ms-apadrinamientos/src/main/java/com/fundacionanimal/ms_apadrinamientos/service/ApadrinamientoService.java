package com.fundacionanimal.ms_apadrinamientos.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fundacionanimal.ms_apadrinamientos.model.Apadrinamiento;
import com.fundacionanimal.ms_apadrinamientos.model.AnimalApadrinable;
import com.fundacionanimal.ms_apadrinamientos.repository.AnimalApadrinableRepository;
import com.fundacionanimal.ms_apadrinamientos.repository.ApadrinamientoRepository;

@Service
public class ApadrinamientoService {

	private final ApadrinamientoRepository apadrinamientoRepository;
	private final AnimalApadrinableRepository animalApadrinableRepository;

	public ApadrinamientoService(ApadrinamientoRepository apadrinamientoRepository,
			AnimalApadrinableRepository animalApadrinableRepository) {
		this.apadrinamientoRepository = apadrinamientoRepository;
		this.animalApadrinableRepository = animalApadrinableRepository;
	}

	public List<AnimalApadrinable> listarAnimalesDisponibles() {
		return animalApadrinableRepository.findByActivoTrue();
	}

	public List<AnimalApadrinable> listarTodosLosAnimales() {
		return animalApadrinableRepository.findAll();
	}

	public AnimalApadrinable crearAnimal(AnimalApadrinable animal) {
		if (animal.getActivo() == null) {
			animal.setActivo(true);
		}
		return animalApadrinableRepository.save(animal);
	}

	@Transactional
	public AnimalApadrinable actualizarAnimal(Long id, AnimalApadrinable datosNuevos) {
		AnimalApadrinable existente = animalApadrinableRepository.findById(id).orElse(null);
		if (existente == null) {
			return null;
		}

		existente.setNombre(datosNuevos.getNombre());
		existente.setEspecie(datosNuevos.getEspecie());
		existente.setEdadAproximada(datosNuevos.getEdadAproximada());
		existente.setDescripcion(datosNuevos.getDescripcion());
		existente.setImagenUrl(datosNuevos.getImagenUrl());
		existente.setActivo(datosNuevos.getActivo());
		return animalApadrinableRepository.save(existente);
	}

	public boolean eliminarAnimal(Long id) {
		if (!animalApadrinableRepository.existsById(id)) {
			return false;
		}
		animalApadrinableRepository.deleteById(id);
		return true;
	}

	public List<Apadrinamiento> listarApadrinamientosActivos() {
		return apadrinamientoRepository.findByEstado("ACTIVO");
	}

	public Apadrinamiento crearApadrinamiento(Apadrinamiento apadrinamiento) {
		Optional<AnimalApadrinable> animal = animalApadrinableRepository.findById(apadrinamiento.getIdAnimal());
		if (animal.isEmpty() || !Boolean.TRUE.equals(animal.get().getActivo())) {
			throw new IllegalArgumentException("El animal seleccionado no esta disponible para apadrinamiento");
		}

		if (apadrinamiento.getFechaInicio() == null) {
			apadrinamiento.setFechaInicio(LocalDate.now());
		}
		if (apadrinamiento.getEstado() == null || apadrinamiento.getEstado().isBlank()) {
			apadrinamiento.setEstado("ACTIVO");
		}

		String estadoNormalizado = apadrinamiento.getEstado().trim().toUpperCase();
		apadrinamiento.setEstado(estadoNormalizado);

		return apadrinamientoRepository.save(apadrinamiento);
	}

	public List<Apadrinamiento> buscarActivosPorRutPadrino(String rutPadrino) {
		return apadrinamientoRepository.findByFkRutPadrinoAndEstado(rutPadrino, "ACTIVO");
	}
}
