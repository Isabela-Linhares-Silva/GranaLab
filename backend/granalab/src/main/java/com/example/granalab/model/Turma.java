package com.example.granalab.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Dados de identificação da turma necessários à consulta autenticada. */
@Entity
@Table(name = "turma")
public class Turma {

    @Id
    @Column(name = "id_turma", nullable = false)
    private Integer idTurma;

    @Column(name = "titulo", nullable = false, length = 100)
    private String titulo;

    @Column(name = "id_mentor", nullable = false)
    private Integer idMentor;

    protected Turma() {
    }

    public Integer getIdTurma() {
        return idTurma;
    }

    public String getTitulo() {
        return titulo;
    }

    public Integer getIdMentor() {
        return idMentor;
    }
}
