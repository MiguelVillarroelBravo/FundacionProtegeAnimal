package com.fundacionanimal.ms_voluntariado.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fundacionanimal.ms_voluntariado.model.Actividad;
import com.fundacionanimal.ms_voluntariado.model.InscripcionVoluntario;
import com.fundacionanimal.ms_voluntariado.repository.ActividadRepository;
import com.fundacionanimal.ms_voluntariado.repository.InscripcionVoluntarioRepository;

@Service
public class VoluntariadoService {

	private final ActividadRepository actividadRepository;
	private final InscripcionVoluntarioRepository inscripcionVoluntarioRepository;

	public VoluntariadoService(ActividadRepository actividadRepository,
			InscripcionVoluntarioRepository inscripcionVoluntarioRepository) {
		this.actividadRepository = actividadRepository;
		this.inscripcionVoluntarioRepository = inscripcionVoluntarioRepository;
	}

	public List<Actividad> listarActividadesDisponibles() {
		return actividadRepository.findByCuposDisponiblesGreaterThan(0);
	}

	public List<Actividad> listarTodasActividades() {
		return actividadRepository.findAll();
	}

	public Optional<Actividad> obtenerActividadPorId(Long id) {
		return actividadRepository.findById(id);
	}

	public Actividad crearActividad(Actividad actividad) {
		return actividadRepository.save(actividad);
	}

	@Transactional
	public Actividad actualizarActividad(Long id, Actividad datosNuevos) {
		Actividad existente = actividadRepository.findById(id).orElse(null);
		if (existente == null) {
			return null;
		}

		existente.setNombreActividad(datosNuevos.getNombreActividad());
		existente.setFecha(datosNuevos.getFecha());
		existente.setCuposDisponibles(datosNuevos.getCuposDisponibles());
		return actividadRepository.save(existente);
	}

	public boolean eliminarActividad(Long id) {
		if (!actividadRepository.existsById(id)) {
			return false;
		}
		actividadRepository.deleteById(id);
		return true;
	}

	public List<InscripcionVoluntario> listarInscripciones() {
		return inscripcionVoluntarioRepository.findAll();
	}

	@Transactional
	public InscripcionVoluntario actualizarAsistencia(Long id, Boolean confirmada) {
		InscripcionVoluntario inscripcion = inscripcionVoluntarioRepository.findById(id).orElse(null);
		if (inscripcion == null) {
			return null;
		}

		inscripcion.setAsistenciaConfirmada(confirmada);
		return inscripcionVoluntarioRepository.save(inscripcion);
	}

	@Transactional
	public boolean eliminarInscripcion(Long id) {
		InscripcionVoluntario inscripcion = inscripcionVoluntarioRepository.findById(id).orElse(null);
		if (inscripcion == null) {
			return false;
		}

		actividadRepository.findById(inscripcion.getIdActividad()).ifPresent(actividad -> {
			Integer cupos = actividad.getCuposDisponibles();
			actividad.setCuposDisponibles(cupos == null ? 1 : cupos + 1);
			actividadRepository.save(actividad);
		});

		inscripcionVoluntarioRepository.deleteById(id);
		return true;
	}

	@Transactional
	public InscripcionVoluntario inscribirVoluntario(InscripcionVoluntario inscripcion) {
		Optional<Actividad> opcionalActividad = actividadRepository.findById(inscripcion.getIdActividad());
		if (opcionalActividad.isEmpty()) {
			return null;
		}

		Actividad actividad = opcionalActividad.get();
		Integer cupos = actividad.getCuposDisponibles();
		if (cupos == null || cupos <= 0) {
			return null;
		}

		actividad.setCuposDisponibles(cupos - 1);
		actividadRepository.save(actividad);

		inscripcion.setAsistenciaConfirmada(true);

		return inscripcionVoluntarioRepository.save(inscripcion);
	}
}
