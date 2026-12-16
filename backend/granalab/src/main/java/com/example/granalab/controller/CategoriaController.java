package com.example.granalab.controller;

import com.example.granalab.dto.CategoriaResponse;
import com.example.granalab.security.UsuarioAutenticado;
import com.example.granalab.service.CategoriaService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/categorias")
public class CategoriaController {

    private final CategoriaService categoriaService;

    public CategoriaController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    @GetMapping
    public List<CategoriaResponse> consultarCategorias(
            @AuthenticationPrincipal UsuarioAutenticado autenticado) {
        return categoriaService.consultarDisponiveis(autenticado.idUser());
    }
}
