package com.example.granalab.dto;

import jakarta.validation.constraints.NotBlank;

public record EntrarTurmaRequest(
        @NotBlank(message = "Informe o código da turma.")
        String codigo) {
}
