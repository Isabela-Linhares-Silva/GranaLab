package com.example.granalab.controller;

import com.example.granalab.dto.CriarTurmaRequest;
import com.example.granalab.dto.EntrarTurmaRequest;
import com.example.granalab.dto.TurmaResponse;
import com.example.granalab.security.UsuarioAutenticado;
import com.example.granalab.service.TurmaService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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

    @PostMapping
    public ResponseEntity<TurmaResponse> criarTurma(
            @AuthenticationPrincipal UsuarioAutenticado autenticado,
            @Valid @RequestBody CriarTurmaRequest request) {
        TurmaResponse resposta = turmaService.criar(autenticado.idUser(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(resposta);
    }

    @PostMapping("/entrar")
    public ResponseEntity<TurmaResponse> entrarEmTurma(
            @AuthenticationPrincipal UsuarioAutenticado autenticado,
            @Valid @RequestBody EntrarTurmaRequest request) {
        TurmaResponse resposta = turmaService.entrar(autenticado.idUser(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(resposta);
    }
}
