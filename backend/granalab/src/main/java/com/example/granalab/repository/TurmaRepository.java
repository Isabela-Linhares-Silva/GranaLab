package com.example.granalab.repository;

import com.example.granalab.model.Turma;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TurmaRepository extends JpaRepository<Turma, Integer> {

    @Query(value = "SELECT t.id_turma, t.titulo, t.codigo, t.id_mentor "
            + "FROM turma t WHERE EXISTS (SELECT 1 FROM aluno_turma matricula "
            + "WHERE matricula.id_turma = t.id_turma AND matricula.id_aluno = :idAluno) "
            + "ORDER BY t.titulo", nativeQuery = true)
    List<Turma> findTurmasDoAluno(@Param("idAluno") Integer idAluno);

    List<Turma> findAllByIdMentorOrderByTituloAsc(Integer idMentor);

    boolean existsByCodigo(String codigo);

    Optional<Turma> findByCodigo(String codigo);
}
