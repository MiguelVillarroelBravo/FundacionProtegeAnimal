package com.fundacionanimal.ms_voluntariado.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fundacionanimal.ms_voluntariado.model.Actividad;
import com.fundacionanimal.ms_voluntariado.model.InscripcionVoluntario;
import com.fundacionanimal.ms_voluntariado.service.VoluntariadoService;

@RestController
@RequestMapping("/api/voluntariado")
public class VoluntariadoController {

	private final VoluntariadoService voluntariadoService;

	public VoluntariadoController(VoluntariadoService voluntariadoService) {
		this.voluntariadoService = voluntariadoService;
	}

	// GET http://localhost:8085/api/voluntariado/actividades
	@GetMapping("/actividades")
	public ResponseEntity<List<Actividad>> listarActividadesDisponibles() {
		return ResponseEntity.ok(voluntariadoService.listarActividadesDisponibles());
	}

	// GET http://localhost:8085/api/voluntariado/admin/actividades
	@GetMapping("/admin/actividades")
	public ResponseEntity<List<Actividad>> listarTodasActividades() {
		return ResponseEntity.ok(voluntariadoService.listarTodasActividades());
	}

	// GET http://localhost:8085/api/voluntariado/admin/actividades/{id}
	@GetMapping("/admin/actividades/{id}")
	public ResponseEntity<Actividad> obtenerActividad(@PathVariable Long id) {
		return voluntariadoService.obtenerActividadPorId(id)
				.map(ResponseEntity::ok)
				.orElseGet(() -> ResponseEntity.notFound().build());
	}

	// POST http://localhost:8085/api/voluntariado/admin/actividades
	@PostMapping("/admin/actividades")
	public ResponseEntity<Actividad> crearActividad(@RequestBody Actividad actividad) {
		Actividad nuevaActividad = voluntariadoService.crearActividad(actividad);
		return new ResponseEntity<>(nuevaActividad, HttpStatus.CREATED);
	}

	// PUT http://localhost:8085/api/voluntariado/admin/actividades/{id}
	@PutMapping("/admin/actividades/{id}")
	public ResponseEntity<Actividad> actualizarActividad(@PathVariable Long id, @RequestBody Actividad actividad) {
		Actividad actualizada = voluntariadoService.actualizarActividad(id, actividad);
		if (actualizada == null) {
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.ok(actualizada);
	}

	// DELETE http://localhost:8085/api/voluntariado/admin/actividades/{id}
	@DeleteMapping("/admin/actividades/{id}")
	public ResponseEntity<Void> eliminarActividad(@PathVariable Long id) {
		if (!voluntariadoService.eliminarActividad(id)) {
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.noContent().build();
	}

	// GET http://localhost:8085/api/voluntariado/admin/inscripciones
	@GetMapping("/admin/inscripciones")
	public ResponseEntity<List<InscripcionVoluntario>> listarInscripciones() {
		return ResponseEntity.ok(voluntariadoService.listarInscripciones());
	}

	// PUT http://localhost:8085/api/voluntariado/admin/inscripciones/{id}/asistencia?confirmada=true
	@PutMapping("/admin/inscripciones/{id}/asistencia")
	public ResponseEntity<InscripcionVoluntario> actualizarAsistencia(@PathVariable Long id,
			@RequestParam Boolean confirmada) {
		InscripcionVoluntario actualizada = voluntariadoService.actualizarAsistencia(id, confirmada);
		if (actualizada == null) {
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.ok(actualizada);
	}

	// DELETE http://localhost:8085/api/voluntariado/admin/inscripciones/{id}
	@DeleteMapping("/admin/inscripciones/{id}")
	public ResponseEntity<Void> eliminarInscripcion(@PathVariable Long id) {
		if (!voluntariadoService.eliminarInscripcion(id)) {
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.noContent().build();
	}

	// POST http://localhost:8085/api/voluntariado/inscribir
	@PostMapping("/inscribir")
	public ResponseEntity<InscripcionVoluntario> inscribirVoluntario(@RequestBody InscripcionVoluntario inscripcion) {
		InscripcionVoluntario nuevaInscripcion = voluntariadoService.inscribirVoluntario(inscripcion);
		if (nuevaInscripcion == null) {
			return ResponseEntity.status(HttpStatus.CONFLICT).build();
		}
		return new ResponseEntity<>(nuevaInscripcion, HttpStatus.CREATED);
	}
}
