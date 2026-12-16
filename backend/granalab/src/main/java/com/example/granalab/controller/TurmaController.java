package com.example.granalab.controller;

import com.example.granalab.dto.TurmaResponse;
import com.example.granalab.security.UsuarioAutenticado;
import com.example.granalab.service.TurmaService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/turmas")
public class TurmaController {

    private final TurmaService turmaService;

    public TurmaController(TurmaService turmaService) {
        this.turmaService = turmaService;
    }

    @GetMapping
    public List<TurmaResponse> consultarMinhasTurmas(
            @AuthenticationPrincipal UsuarioAutenticado autenticado) {
        return turmaService.consultarDoUsuario(autenticado.idUser());
    }
}
