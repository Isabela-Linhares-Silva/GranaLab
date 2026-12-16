package com.example.granalab.service;

import com.example.granalab.dto.TurmaResponse;
import com.example.granalab.exception.ErroApiException;
import com.example.granalab.model.TipoPerfil;
import com.example.granalab.model.Usuario;
import com.example.granalab.repository.TurmaRepository;
import com.example.granalab.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TurmaService {

    private final TurmaRepository turmaRepository;
    private final UsuarioRepository usuarioRepository;

    public TurmaService(TurmaRepository turmaRepository, UsuarioRepository usuarioRepository) {
        this.turmaRepository = turmaRepository;
        this.usuarioRepository = usuarioRepository;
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
}
