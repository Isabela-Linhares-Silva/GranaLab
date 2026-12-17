package com.example.granalab.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

/** Dados de identificação da turma necessários à consulta autenticada. */
@Entity
@Table(name = "turma", uniqueConstraints = {
        @UniqueConstraint(name = "uq_turma_codigo", columnNames = "codigo")
})
public class Turma {

    @Id
    @Column(name = "id_turma", nullable = false)
    private Integer idTurma;

    @Column(name = "titulo", nullable = false, columnDefinition = "LONGTEXT")
    private String titulo;

    @Column(name = "codigo", nullable = false, length = 6)
    private String codigo;

    @Column(name = "id_mentor", nullable = false)
    private Integer idMentor;

    protected Turma() {
    }

    public Turma(Integer idTurma, String titulo, String codigo, Integer idMentor) {
        this.idTurma = idTurma;
        this.titulo = titulo;
        this.codigo = codigo;
        this.idMentor = idMentor;
    }

    public Integer getIdTurma() {
        return idTurma;
    }

    public String getTitulo() {
        return titulo;
    }

    public String getCodigo() {
        return codigo;
    }

    public Integer getIdMentor() {
        return idMentor;
    }

    public void setIdTurma(Integer idTurma) {
        this.idTurma = idTurma;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public void setCodigo(String codigo) {
        this.codigo = codigo;
    }

    public void setIdMentor(Integer idMentor) {
        this.idMentor = idMentor;
    }
}
