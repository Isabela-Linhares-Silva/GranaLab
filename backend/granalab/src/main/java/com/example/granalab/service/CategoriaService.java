package com.example.granalab.service;

import com.example.granalab.dto.CategoriaResponse;
import com.example.granalab.exception.ErroApiException;
import com.example.granalab.repository.CategoriaRepository;
import com.example.granalab.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final UsuarioRepository usuarioRepository;

    public CategoriaService(CategoriaRepository categoriaRepository, UsuarioRepository usuarioRepository) {
        this.categoriaRepository = categoriaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> consultarDisponiveis(Integer idUser) {
        validarUsuarioAutenticado(idUser);

        return categoriaRepository.findAllByOrderByIdCategoriaAsc().stream()
                .map(CategoriaResponse::de)
                .toList();
    }

    private void validarUsuarioAutenticado(Integer idUser) {
        if (!usuarioRepository.existsById(idUser)) {
            throw new ErroApiException("USUARIO_NAO_ENCONTRADO",
                    "Conta autenticada não encontrada", HttpStatus.UNAUTHORIZED);
        }
    }
}
