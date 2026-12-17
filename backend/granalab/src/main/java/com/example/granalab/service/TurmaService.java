package com.example.granalab.service;

import com.example.granalab.dto.TurmaResponse;
import com.example.granalab.dto.CriarTurmaRequest;
import com.example.granalab.dto.EntrarTurmaRequest;
import com.example.granalab.exception.ErroApiException;
import com.example.granalab.model.AlunoTurma;
import com.example.granalab.model.TipoPerfil;
import com.example.granalab.model.Turma;
import com.example.granalab.model.Usuario;
import com.example.granalab.repository.AlunoTurmaRepository;
import com.example.granalab.repository.TurmaRepository;
import com.example.granalab.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class TurmaService {

    private final TurmaRepository turmaRepository;
    private final AlunoTurmaRepository alunoTurmaRepository;
    private final UsuarioRepository usuarioRepository;
    private final IdGeneratorService idGeneratorService;
    private final CodigoTurmaService codigoTurmaService;

    public TurmaService(TurmaRepository turmaRepository, AlunoTurmaRepository alunoTurmaRepository,
                        UsuarioRepository usuarioRepository,
                        IdGeneratorService idGeneratorService, CodigoTurmaService codigoTurmaService) {
        this.turmaRepository = turmaRepository;
        this.alunoTurmaRepository = alunoTurmaRepository;
        this.usuarioRepository = usuarioRepository;
        this.idGeneratorService = idGeneratorService;
        this.codigoTurmaService = codigoTurmaService;
    }

    @Transactional(readOnly = true)
    public List<TurmaResponse> consultarDoUsuario(Integer idUser) {
        Usuario usuario = usuarioRepository.findById(idUser)
                .orElseThrow(() -> new ErroApiException("USUARIO_NAO_ENCONTRADO",
                        "Conta autenticada não encontrada", HttpStatus.UNAUTHORIZED));

        if (usuario.getTipoPerfil() == TipoPerfil.ALUNO) {
            return turmaRepository.findTurmasDoAluno(idUser).stream()
                    .map(TurmaResponse::de)
                    .toList();
        }
        if (usuario.getTipoPerfil() == TipoPerfil.MENTOR) {
            return turmaRepository.findAllByIdMentorOrderByTituloAsc(idUser).stream()
                    .map(TurmaResponse::de)
                    .toList();
        }

        throw new ErroApiException("PERFIL_SEM_ACESSO", "Perfil sem acesso à consulta de turmas",
                HttpStatus.FORBIDDEN);
    }

    @Transactional
    public TurmaResponse criar(Integer idUser, CriarTurmaRequest request) {
        Usuario usuario = usuarioRepository.findById(idUser)
                .orElseThrow(() -> new ErroApiException("EX04", "Autenticação necessária para criar turma",
                        HttpStatus.UNAUTHORIZED));

        if (usuario.getTipoPerfil() != TipoPerfil.MENTOR) {
            throw new ErroApiException("EX04", "Somente Mentores podem criar turmas",
                    HttpStatus.FORBIDDEN);
        }

        String titulo = request == null || request.titulo() == null ? "" : request.titulo().trim();
        if (titulo.isEmpty()) {
            throw new ErroApiException("EX01", "Informe o nome da turma", HttpStatus.BAD_REQUEST, "titulo");
        }

        Turma turma = new Turma(
                idGeneratorService.gerarId().hashCode(),
                titulo,
                codigoTurmaService.gerarCodigoUnico(),
                usuario.getIdUser());

        return TurmaResponse.de(turmaRepository.saveAndFlush(turma));
    }

    @Transactional
    public TurmaResponse entrar(Integer idUser, EntrarTurmaRequest request) {
        Usuario usuario = usuarioRepository.findById(idUser)
                .orElseThrow(() -> new ErroApiException("EX007", "Sessão inválida ou expirada",
                        HttpStatus.UNAUTHORIZED));

        if (usuario.getTipoPerfil() != TipoPerfil.ALUNO) {
            throw new ErroApiException("PERFIL_SEM_ACESSO", "Somente Alunos podem entrar em turmas",
                    HttpStatus.FORBIDDEN);
        }

        String codigoInformado = request == null || request.codigo() == null
                ? ""
                : request.codigo().trim();
        if (codigoInformado.isEmpty()) {
            throw new ErroApiException("EX001", "Informe o código da turma", HttpStatus.BAD_REQUEST, "codigo");
        }

        String codigo = codigoInformado.toUpperCase(Locale.ROOT);
        Turma turma = turmaRepository.findByCodigo(codigo)
                .orElseThrow(() -> new ErroApiException("EX002", "Código de turma inválido",
                        HttpStatus.NOT_FOUND, "codigo"));

        if (alunoTurmaRepository.existsByIdAlunoAndIdTurma(usuario.getIdUser(), turma.getIdTurma())) {
            throw new ErroApiException("EX004", "Você já participa desta turma", HttpStatus.CONFLICT);
        }

        AlunoTurma matricula = new AlunoTurma(
                idGeneratorService.gerarId().hashCode(),
                usuario.getIdUser(),
                turma.getIdTurma());

        alunoTurmaRepository.saveAndFlush(matricula);
        return TurmaResponse.de(turma);
    }
}
