package com.example.granalab.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final TokenService tokenService;

    public SecurityConfig(TokenService tokenService) {
        this.tokenService = tokenService;
    }

    /** Hash seguro (BCrypt) para senhas. Nunca armazenar senha em texto puro. */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                    // Telas e arquivos públicos do frontend
                    .requestMatchers(
                        "/",
                        "/index.html",
                        "/pages/**",
                        "/resources/**",
                        "/favicon.ico"
                    ).permitAll()

                    // Rotas de autenticação
                    .requestMatchers("/auth/**").permitAll()

                    // Demais rotas exigem autenticação
                    .anyRequest().authenticated()
                )
                .addFilterBefore(new TokenAuthenticationFilter(tokenService), UsernamePasswordAuthenticationFilter.class)
                .exceptionHandling(e -> e.authenticationEntryPoint((request, response, exception) -> {
                    boolean entradaTurma = "POST".equalsIgnoreCase(request.getMethod())
                            && request.getRequestURI().equals(request.getContextPath() + "/turmas/entrar");
                    if (entradaTurma) {
                        response.setStatus(HttpStatus.UNAUTHORIZED.value());
                        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                        response.setCharacterEncoding("UTF-8");
                        response.getWriter().write("{\"erro\":\"Sessão inválida ou expirada\",\"codigo\":\"EX007\",\"sucesso\":false}");
                        return;
                    }
                    boolean criacaoTurma = "POST".equalsIgnoreCase(request.getMethod())
                            && request.getRequestURI().equals(request.getContextPath() + "/turmas");
                    if (criacaoTurma) {
                        response.setStatus(HttpStatus.UNAUTHORIZED.value());
                        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                        response.setCharacterEncoding("UTF-8");
                        response.getWriter().write("{\"erro\":\"Autenticação necessária para criar turma\",\"codigo\":\"EX04\",\"sucesso\":false}");
                        return;
                    }
                    new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED).commence(request, response, exception);
                }))
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable);
        return http.build();
    }
}

