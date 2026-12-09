package com.example.granalab.exception;

import java.util.Map;
import org.springframework.http.HttpStatus;

/** Exceção de domínio com contrato HTTP estável e campos associados, quando aplicável. */
public class ErroApiException extends RuntimeException {

    private final String codigo;
    private final HttpStatus status;
    private final Map<String, String> campos;

    public ErroApiException(String codigo, String mensagem, HttpStatus status, String campo) {
        super(mensagem);
        this.codigo = codigo;
        this.status = status;
        this.campos = campo == null ? Map.of() : Map.of(campo, mensagem);
    }

    public ErroApiException(String codigo, String mensagem, HttpStatus status) {
        this(codigo, mensagem, status, null);
    }

    public String getCodigo() { return codigo; }
    public HttpStatus getStatus() { return status; }
    public Map<String, String> getCampos() { return campos; }
}
