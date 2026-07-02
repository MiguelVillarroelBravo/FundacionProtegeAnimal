package com.fundacionanimal.ms_apadrinamientos.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fundacionanimal.ms_apadrinamientos.model.Apadrinamiento;
import com.fundacionanimal.ms_apadrinamientos.model.AnimalApadrinable;
import com.fundacionanimal.ms_apadrinamientos.service.ApadrinamientoService;

@RestController
@RequestMapping("/api/apadrinamientos")
public class ApadrinamientoController {

	private final ApadrinamientoService apadrinamientoService;

	public ApadrinamientoController(ApadrinamientoService apadrinamientoService) {
		this.apadrinamientoService = apadrinamientoService;
	}

	// GET http://localhost:8084/api/apadrinamientos/animales
	@GetMapping("/animales")
	public ResponseEntity<List<AnimalApadrinable>> listarAnimalesDisponibles() {
		return ResponseEntity.ok(apadrinamientoService.listarAnimalesDisponibles());
	}

	// POST http://localhost:8084/api/apadrinamientos
	@PostMapping
	public ResponseEntity<Apadrinamiento> crearApadrinamiento(@RequestBody Apadrinamiento apadrinamiento) {
		Apadrinamiento nuevoApadrinamiento = apadrinamientoService.crearApadrinamiento(apadrinamiento);
		return new ResponseEntity<>(nuevoApadrinamiento, HttpStatus.CREATED);
	}

	// GET http://localhost:8084/api/apadrinamientos/padrino/{rut}
	@GetMapping("/padrino/{rut}")
	public ResponseEntity<List<Apadrinamiento>> listarActivosPorRutPadrino(@PathVariable String rut) {
		return ResponseEntity.ok(apadrinamientoService.buscarActivosPorRutPadrino(rut));
	}

	// GET http://localhost:8084/api/apadrinamientos/admin/animales
	@GetMapping("/admin/animales")
	public ResponseEntity<List<AnimalApadrinable>> listarTodosLosAnimales() {
		return ResponseEntity.ok(apadrinamientoService.listarTodosLosAnimales());
	}

	// POST http://localhost:8084/api/apadrinamientos/admin/animales
	@PostMapping("/admin/animales")
	public ResponseEntity<AnimalApadrinable> crearAnimal(@RequestBody AnimalApadrinable animal) {
		AnimalApadrinable nuevoAnimal = apadrinamientoService.crearAnimal(animal);
		return new ResponseEntity<>(nuevoAnimal, HttpStatus.CREATED);
	}

	// PUT http://localhost:8084/api/apadrinamientos/admin/animales/{id}
	@PutMapping("/admin/animales/{id}")
	public ResponseEntity<AnimalApadrinable> actualizarAnimal(@PathVariable Long id,
			@RequestBody AnimalApadrinable animal) {
		AnimalApadrinable actualizado = apadrinamientoService.actualizarAnimal(id, animal);
		if (actualizado == null) {
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.ok(actualizado);
	}

	// DELETE http://localhost:8084/api/apadrinamientos/admin/animales/{id}
	@DeleteMapping("/admin/animales/{id}")
	public ResponseEntity<Void> eliminarAnimal(@PathVariable Long id) {
		if (!apadrinamientoService.eliminarAnimal(id)) {
			return ResponseEntity.notFound().build();
		}
		return ResponseEntity.noContent().build();
	}

	// GET http://localhost:8084/api/apadrinamientos/admin
	@GetMapping("/admin")
	public ResponseEntity<List<Apadrinamiento>> listarApadrinamientosActivos() {
		return ResponseEntity.ok(apadrinamientoService.listarApadrinamientosActivos());
	}
}
