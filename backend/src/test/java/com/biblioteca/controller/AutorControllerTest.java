package com.biblioteca.controller;

import com.biblioteca.model.Autor;
import com.biblioteca.repository.AutorRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Teste unitário do AutorController: sobe só a camada web (@WebMvcTest)
 * e troca o repositório por um mock (@MockBean). Não acessa banco nenhum.
 */
@WebMvcTest(AutorController.class)
class AutorControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AutorRepository repository;

    @Test
    void deveCriarAutorComSucesso() throws Exception {
        when(repository.save(any(Autor.class))).thenReturn(new Autor(1L, "Machado de Assis", "Brasileira"));

        mockMvc.perform(post("/api/autores")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Machado de Assis\",\"nacionalidade\":\"Brasileira\"}"))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/autores/1"))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.nome").value("Machado de Assis"));
    }

    @Test
    void deveRetornar404ParaAutorInexistente() throws Exception {
        when(repository.findById(999L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/autores/999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void deveListarAutoresOrdenados() throws Exception {
        when(repository.findAllByOrderByNomeAsc()).thenReturn(List.of(
                new Autor(2L, "Clarice Lispector", "Brasileira"),
                new Autor(1L, "Machado de Assis", "Brasileira")));

        mockMvc.perform(get("/api/autores"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].nome").value("Clarice Lispector"))
                .andExpect(jsonPath("$[1].nome").value("Machado de Assis"));
    }

    @Test
    void deveRetornar400QuandoNomeEstaVazio() throws Exception {
        mockMvc.perform(post("/api/autores")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.nome").value("O nome é obrigatório"));

        verify(repository, never()).save(any());
    }

    @Test
    void deveBuscarAutorPorId() throws Exception {
        when(repository.findById(1L)).thenReturn(Optional.of(new Autor(1L, "Machado de Assis", "Brasileira")));

        mockMvc.perform(get("/api/autores/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Machado de Assis"));
    }

    @Test
    void deveAtualizarAutor() throws Exception {
        when(repository.findById(1L)).thenReturn(Optional.of(new Autor(1L, "Machado", "Brasileira")));
        when(repository.save(any(Autor.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        mockMvc.perform(put("/api/autores/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Machado de Assis\",\"nacionalidade\":\"Brasileira\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.nome").value("Machado de Assis"));
    }

    @Test
    void deveRetornar404AoAtualizarAutorInexistente() throws Exception {
        when(repository.findById(999L)).thenReturn(Optional.empty());

        mockMvc.perform(put("/api/autores/999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Qualquer\"}"))
                .andExpect(status().isNotFound());

        verify(repository, never()).save(any());
    }

    @Test
    void deveRemoverAutor() throws Exception {
        when(repository.existsById(1L)).thenReturn(true);

        mockMvc.perform(delete("/api/autores/1"))
                .andExpect(status().isOk());

        verify(repository).deleteById(1L);
    }

    @Test
    void deveRetornar404AoRemoverAutorInexistente() throws Exception {
        when(repository.existsById(999L)).thenReturn(false);

        mockMvc.perform(delete("/api/autores/999"))
                .andExpect(status().isNotFound());

        verify(repository, never()).deleteById(any());
    }

    @Test
    void deveRetornar409AoRemoverAutorQueTemLivros() throws Exception {
        when(repository.existsById(1L)).thenReturn(true);
        doThrow(new DataIntegrityViolationException("FK livros.autor_id")).when(repository).deleteById(1L);

        mockMvc.perform(delete("/api/autores/1"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.erro").exists());
    }
}
