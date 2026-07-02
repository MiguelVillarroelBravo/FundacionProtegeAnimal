package com.fundacionanimal.ms_apadrinamientos.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.fundacionanimal.ms_apadrinamientos.model.AnimalApadrinable;

@Repository
public interface AnimalApadrinableRepository extends JpaRepository<AnimalApadrinable, Long> {

	List<AnimalApadrinable> findByActivoTrue();
}
