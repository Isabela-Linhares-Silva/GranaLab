package com.example.granalab.dto;

import jakarta.validation.constraints.NotBlank;

public record CriarTurmaRequest(
        @NotBlank(message = "Informe o nome da turma.")
        String titulo) {
}
