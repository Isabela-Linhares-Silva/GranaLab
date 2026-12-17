package com.example.granalab.repository;

import com.example.granalab.model.AlunoTurma;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlunoTurmaRepository extends JpaRepository<AlunoTurma, Integer> {

    boolean existsByIdAlunoAndIdTurma(Integer idAluno, Integer idTurma);
}
