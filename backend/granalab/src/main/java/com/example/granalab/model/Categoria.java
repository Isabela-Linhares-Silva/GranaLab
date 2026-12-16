package com.example.granalab.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Categoria fixa do catálogo de conteúdos. */
@Entity
@Table(name = "categoria")
public class Categoria {

    @Id
    @Column(name = "id_categoria", nullable = false)
    private Integer idCategoria;

    @Column(name = "titulo", length = 100)
    private String titulo;

    @Column(name = "descricao", length = 1000)
    private String descricao;

    protected Categoria() {
    }

    public Integer getIdCategoria() {
        return idCategoria;
    }

    public String getTitulo() {
        return titulo;
    }

    public String getDescricao() {
        return descricao;
    }
}
