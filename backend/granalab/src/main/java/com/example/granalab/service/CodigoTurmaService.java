package com.example.granalab.service;

import com.example.granalab.exception.ErroApiException;
import com.example.granalab.repository.TurmaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;

/** Gera códigos de turma alfanuméricos de seis caracteres. */
@Service
public class CodigoTurmaService {

    private static final String CARACTERES = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final int TAMANHO_CODIGO = 6;
    private static final int MAX_TENTATIVAS = 20;

    private final SecureRandom random = new SecureRandom();
    private final TurmaRepository turmaRepository;

    public CodigoTurmaService(TurmaRepository turmaRepository) {
        this.turmaRepository = turmaRepository;
    }

    public String gerarCodigoUnico() {
        for (int tentativa = 0; tentativa < MAX_TENTATIVAS; tentativa++) {
            String codigo = gerarCodigo();
            if (!turmaRepository.existsByCodigo(codigo)) {
                return codigo;
            }
        }

        throw new ErroApiException("EX03", "Não foi possível gerar um código exclusivo para a turma",
                HttpStatus.INTERNAL_SERVER_ERROR);
    }

    private String gerarCodigo() {
        StringBuilder codigo = new StringBuilder(TAMANHO_CODIGO);
        for (int indice = 0; indice < TAMANHO_CODIGO; indice++) {
            codigo.append(CARACTERES.charAt(random.nextInt(CARACTERES.length())));
        }
        return codigo.toString();
    }
}
