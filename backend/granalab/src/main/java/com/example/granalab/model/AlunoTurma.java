package com.example.granalab.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

/** Vínculo persistido entre um Aluno e uma turma. */
@Entity
@Table(name = "aluno_turma", uniqueConstraints = {
        @UniqueConstraint(name = "uq_aluno_turma_aluno_turma", columnNames = {"id_aluno", "id_turma"})
})
public class AlunoTurma {

    @Id
    @Column(name = "id_aluno_turma", nullable = false)
    private Integer idAlunoTurma;

    @Column(name = "id_aluno", nullable = false)
    private Integer idAluno;

    @Column(name = "id_turma", nullable = false)
    private Integer idTurma;

    @Column(name = "porc_desempenho")
    private Integer porcDesempenho;

    protected AlunoTurma() {
    }

    public AlunoTurma(Integer idAlunoTurma, Integer idAluno, Integer idTurma) {
        this.idAlunoTurma = idAlunoTurma;
        this.idAluno = idAluno;
        this.idTurma = idTurma;
    }

    public Integer getIdAlunoTurma() {
        return idAlunoTurma;
    }

    public Integer getIdAluno() {
        return idAluno;
    }

    public Integer getIdTurma() {
        return idTurma;
    }

    public Integer getPorcDesempenho() {
        return porcDesempenho;
    }
}
