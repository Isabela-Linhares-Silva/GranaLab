package com.example.granalab.dto;

import com.example.granalab.model.Categoria;

public record CategoriaResponse(Integer idCategoria, String titulo) {

    public static CategoriaResponse de(Categoria categoria) {
        return new CategoriaResponse(categoria.getIdCategoria(), categoria.getTitulo());
    }
}
