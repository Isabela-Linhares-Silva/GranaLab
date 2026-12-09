package com.example.granalab.service;

import com.example.granalab.dto.CadastroAlunoRequest;
import com.example.granalab.dto.CadastroMentorRequest;
import com.example.granalab.exception.ErroApiException;
import org.springframework.http.HttpStatus;
import java.time.LocalDate;
import org.springframework.stereotype.Service;


/**
 * Serviço de validação de dados de cadastro conforme SPEC-001 Seção 6.
 * Valida regras de negócio que vão além das anotações de Bean Validation.
 */
@Service
public class CadastroValidationService {

    /**
     * Valida os dados de cadastro de Aluno.
     *
     * @param request dados de cadastro do aluno
     * @throws IllegalArgumentException se alguma regra de negócio for violada
     */
    public void validarCadastroAluno(CadastroAlunoRequest request) {
        validarCamposComuns(request);
        validarDataNascimento(request.dataNascimento());
        validarSenha(request.senha());
        validarConfirmacaoSenha(request.senha(), request.confirmaSenha());
    }

    /**
     * Valida os dados de cadastro de Mentor.
     *
     * @param request dados de cadastro do mentor
     * @throws IllegalArgumentException se alguma regra de negócio for violada
     */
    public void validarCadastroMentor(CadastroMentorRequest request) {
        validarCamposComuns(request);
        validarSenha(request.senha());
        validarConfirmacaoSenha(request.senha(), request.confirmaSenha());
    }

    private void validarCamposComuns(Object request) {
        // Validação de domínio de e-mail (RN02 parte 2)
        String email = extrairEmail(request);
        if (email != null && !dominioEmailValido(email)) {
            throw erro("EX006", "Domínio de e-mail inválido", "email");
        }
    }

    private String extrairEmail(Object request) {
        if (request instanceof CadastroAlunoRequest a) return a.email();
        if (request instanceof CadastroMentorRequest m) return m.email();
        return null;
    }

    private boolean dominioEmailValido(String email) {
        if (email == null || !email.contains("@")) {
            return false;
        }
        String dominio = email.substring(email.indexOf('@') + 1);
        return dominio.contains(".");
    }

    private void validarDataNascimento(LocalDate dataNascimento) {
        if (dataNascimento != null && !dataNascimento.isBefore(LocalDate.now())) {
            throw erro("EX007", "Data de nascimento inválida", "dataNascimento");
        }
    }

    private void validarSenha(String senha) {
        if (senha != null && senha.contains(" ")) {
            throw erro("EX009", "Senha não deve conter espaço em branco", "senha");
        }
    }

    private void validarConfirmacaoSenha(String senha, String confirmaSenha) {
        if (senha == null || !senha.equals(confirmaSenha)) {
            throw erro("EX004", "Senha e confirmação não correspondem", "confirmaSenha");
        }

    private ErroApiException erro(String codigo, String mensagem, String campo) {
        return new ErroApiException(codigo, mensagem, HttpStatus.BAD_REQUEST, campo);
    }
    }
}
