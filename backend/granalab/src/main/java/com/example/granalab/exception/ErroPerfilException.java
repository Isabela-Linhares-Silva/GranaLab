package com.example.granalab.exception;

import org.springframework.http.HttpStatus;

/** Erro de domínio de perfil com código e status HTTP estáveis para a API. */
public class ErroPerfilException extends ErroApiException {

    public ErroPerfilException(String codigo, String mensagem, HttpStatus status) {
        super(codigo, mensagem, status);
    }

    public ErroPerfilException(String codigo, String mensagem, HttpStatus status, String campo) {
        super(codigo, mensagem, status, campo);
    }
}
