package com.example.granalab.dto;

import com.example.granalab.model.Turma;

public record TurmaResponse(Integer idTurma, String titulo, String codigo) {

    public static TurmaResponse de(Turma turma) {
        return new TurmaResponse(turma.getIdTurma(), turma.getTitulo(), turma.getCodigo());
    }
}
