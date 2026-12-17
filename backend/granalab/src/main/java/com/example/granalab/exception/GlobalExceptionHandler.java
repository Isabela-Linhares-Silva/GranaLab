package com.example.granalab.exception;

import java.time.LocalDate;
import java.util.List;
import java.util.HashMap;
import java.util.Map;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import jakarta.servlet.http.HttpServletRequest;

/** Respostas de erro da API: sucesso, codigo, erro e, quando aplicável, campos. */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ErroApiException.class)
    public ResponseEntity<Map<String, Object>> handleErroApi(ErroApiException ex) {
        return respostaErro(ex.getStatus(), ex.getCodigo(), ex.getMessage(), ex.getCampos());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgument(IllegalArgumentException ex) {
        // Mantém proteção para exceções legadas não migradas para erros de domínio tipados.
        return respostaErro(HttpStatus.BAD_REQUEST, "DADOS_INVALIDOS", "Os dados enviados são inválidos");
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(
            MethodArgumentNotValidException ex, HttpServletRequest request) {
        Map<String, String> campos = new HashMap<>();
        String codigo = "DADOS_INVALIDOS";
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            campos.putIfAbsent(error.getField(), error.getDefaultMessage());
            String codigoCampo = codigoValidacao(error);
            if (isCriacaoTurma(request) && "titulo".equals(error.getField())
                    && "EX001".equals(codigoCampo)) {
                codigoCampo = "EX01";
            }
            if ("DADOS_INVALIDOS".equals(codigo) || "EX001".equals(codigoCampo)) {
                codigo = codigoCampo;
            }
        }
        return respostaErro(HttpStatus.BAD_REQUEST, codigo, "Revise os campos informados", campos);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleBodyInvalido(
            HttpMessageNotReadableException ex, HttpServletRequest request) {
        String detalheInterno = cadeiaMensagens(ex).toLowerCase();
        if (isEntradaTurma(request)) {
            boolean corpoAusente = detalheInterno.contains("required request body is missing");
            return respostaErro(HttpStatus.BAD_REQUEST, corpoAusente ? "EX001" : "EX002",
                    corpoAusente ? "Informe o código da turma" : "Código de turma inválido",
                    Map.of("codigo", corpoAusente ? "Informe o código da turma" : "Código de turma inválido"));
        }
        if (detalheInterno.contains(LocalDate.class.getName().toLowerCase())
                && detalheInterno.contains("datanascimento")) {
            return respostaErro(HttpStatus.BAD_REQUEST, "EX007", "Data de nascimento inválida",
                    Map.of("dataNascimento", "Informe uma data válida"));
        }
        for (String campo : List.of("nome", "email", "senha", "confirmaSenha", "dataNascimento",
                "genero", "escolaAtua", "urlAvatar", "senhaAtual", "novaSenha", "confirmacaoNovaSenha")) {
            if (detalheInterno.contains(campo.toLowerCase())) {
                return respostaErro(HttpStatus.BAD_REQUEST, "DADOS_INVALIDOS", "Revise o campo informado",
                        Map.of(campo, "Valor inválido"));
            }
        }
        return respostaErro(HttpStatus.BAD_REQUEST, "DADOS_INVALIDOS",
                "Corpo da requisição ausente ou em formato inválido");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleConflitoPersistencia(
            DataIntegrityViolationException ex, HttpServletRequest request) {
        String detalheInterno = cadeiaMensagens(ex).toLowerCase();
        if (violacaoDaColuna(detalheInterno, "email", "uq_usuario_email")) {
            return respostaErro(HttpStatus.CONFLICT, "EX003", "E-mail já está em uso",
                    Map.of("email", "E-mail já está em uso"));
        }
        if (violacaoDaColuna(detalheInterno, "nome", "uq_usuario_nome")) {
            return respostaErro(HttpStatus.CONFLICT, "NOME_DUPLICADO", "Nome já está em uso",
                    Map.of("nome", "Nome já está em uso"));
        }
        if (isCriacaoTurma(request)) {
            if (violacaoDaColuna(detalheInterno, "codigo", "uq_turma_codigo")) {
                return respostaErro(HttpStatus.INTERNAL_SERVER_ERROR, "EX03",
                        "Não foi possível gerar um código exclusivo para a turma");
            }
            return respostaErro(HttpStatus.INTERNAL_SERVER_ERROR, "EX02",
                    "Não foi possível registrar a turma");
        }
        if (isEntradaTurma(request)) {
            if (detalheInterno.contains("uq_aluno_turma_aluno_turma")) {
                return respostaErro(HttpStatus.CONFLICT, "EX004", "Você já participa desta turma");
            }
            return respostaErro(HttpStatus.INTERNAL_SERVER_ERROR, "EX005",
                    "Não foi possível realizar sua entrada na turma");
        }
        if (isCadastro(request)) {
            return respostaErro(HttpStatus.INTERNAL_SERVER_ERROR, "EX005", "Não foi possível concluir o cadastro");
        }
        return respostaErro(HttpStatus.CONFLICT, "CONFLITO_PERSISTENCIA",
                "Os dados enviados conflitam com uma restrição de integridade");
    }

    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Map<String, Object>> handleFalhaPersistencia(
            DataAccessException ex, HttpServletRequest request) {
        if (isCriacaoTurma(request)) {
            return respostaErro(HttpStatus.INTERNAL_SERVER_ERROR, "EX02",
                    "Não foi possível registrar a turma");
        }
        if (isEntradaTurma(request)) {
            return respostaErro(HttpStatus.INTERNAL_SERVER_ERROR, "EX006",
                    "Não foi possível comunicar com o sistema para entrar na turma");
        }
        if (isCadastro(request)) {
            return respostaErro(HttpStatus.INTERNAL_SERVER_ERROR, "EX005", "Não foi possível concluir o cadastro");
        }
        return respostaErro(HttpStatus.INTERNAL_SERVER_ERROR, "FALHA_PERSISTENCIA",
                "Não foi possível salvar as alterações");
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneric(Exception ex) {
        return respostaErro(HttpStatus.INTERNAL_SERVER_ERROR, "ERRO_INTERNO", "Erro interno do servidor");
    }

    private String codigoValidacao(FieldError error) {
        String campo = error.getField();
        String[] regras = error.getCodes() == null ? new String[0] : error.getCodes();
        for (String regra : regras) {
            if (regra.startsWith("NotBlank") || regra.startsWith("NotNull") || regra.startsWith("NotEmpty")) return "EX001";
            if (regra.startsWith("Email") && "email".equals(campo)) return "EX002";
            if (regra.startsWith("Size") && "senha".equals(campo)
                    && error.getDefaultMessage() != null && error.getDefaultMessage().contains("8")) return "EX008";
        }
        return "DADOS_INVALIDOS";
    }

    private boolean isCadastro(HttpServletRequest request) {
        return request.getRequestURI().startsWith("/auth/cadastro/");
    }

    private boolean isCriacaoTurma(HttpServletRequest request) {
        return "POST".equalsIgnoreCase(request.getMethod())
                && request.getRequestURI().equals(request.getContextPath() + "/turmas");
    }

    private boolean isEntradaTurma(HttpServletRequest request) {
        return "POST".equalsIgnoreCase(request.getMethod())
                && request.getRequestURI().equals(request.getContextPath() + "/turmas/entrar");
    }

    private String cadeiaMensagens(Throwable erro) {
        StringBuilder mensagens = new StringBuilder();
        for (Throwable atual = erro; atual != null; atual = atual.getCause()) {
            if (atual.getMessage() != null) mensagens.append(' ').append(atual.getMessage());
        }
        return mensagens.toString();
    }

    private boolean violacaoDaColuna(String detalheInterno, String coluna, String constraint) {
        return detalheInterno.contains(constraint)
                || detalheInterno.matches("(?s).*for key ['`\"]([^'`\"]*" + coluna + "[^'`\"]*)['`\"].*")
                || detalheInterno.matches("(?s).*unique constraint ['`\"]([^'`\"]*" + constraint + "[^'`\"]*)['`\"].*");
    }

    private ResponseEntity<Map<String, Object>> respostaErro(HttpStatus status, String codigo, String mensagem) {
        return respostaErro(status, codigo, mensagem, Map.of());
    }

    private ResponseEntity<Map<String, Object>> respostaErro(HttpStatus status, String codigo,
                                                               String mensagem, Map<String, String> campos) {
        Map<String, Object> body = new HashMap<>();
        body.put("erro", mensagem);
        body.put("codigo", codigo);
        body.put("sucesso", false);
        if (!campos.isEmpty()) body.put("campos", campos);
        return ResponseEntity.status(status).body(body);
    }
}
