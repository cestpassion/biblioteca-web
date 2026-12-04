package com.biblioteca.controller;

import com.biblioteca.model.Autor;
import com.biblioteca.model.Livro;
import com.biblioteca.repository.AutorRepository;
import com.biblioteca.repository.LivroRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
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
 * Teste unitário do LivroController: os dois repositórios são mocks.
 */
@WebMvcTest(LivroController.class)
class LivroControllerTest {

    private static final Autor MACHADO = new Autor(1L, "Machado de Assis", "Brasileira");
    private static final Autor CLARICE = new Autor(2L, "Clarice Lispector", "Brasileira");

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private LivroRepository repository;

    @MockBean
    private AutorRepository autorRepository;

    @Test
    void deveCriarLivroComSucesso() throws Exception {
        when(autorRepository.findById(1L)).thenReturn(Optional.of(MACHADO));
        when(repository.save(any(Livro.class))).thenAnswer(invocacao -> {
            Livro livro = invocacao.getArgument(0);
            livro.setId(10L);
            return livro;
        });

        mockMvc.perform(post("/api/livros")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Dom Casmurro\",\"isbn\":\"978-8535910667\","
                                + "\"anoPublicacao\":1899,\"genero\":\"Romance\",\"autor\":{\"id\":1}}"))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/livros/10"))
                .andExpect(jsonPath("$.id").value(10))
                .andExpect(jsonPath("$.titulo").value("Dom Casmurro"))
                .andExpect(jsonPath("$.autor.nome").value("Machado de Assis"));
    }

    @Test
    void deveRetornar404ParaLivroInexistente() throws Exception {
        when(repository.findById(999L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/livros/999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void deveListarLivrosOrdenados() throws Exception {
        when(repository.findAllByOrderByTituloAsc()).thenReturn(List.of(
                new Livro(10L, "Dom Casmurro", MACHADO),
                new Livro(11L, "Memórias Póstumas de Brás Cubas", MACHADO)));

        mockMvc.perform(get("/api/livros"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].titulo").value("Dom Casmurro"))
                .andExpect(jsonPath("$[0].autor.nome").value("Machado de Assis"));
    }

    @Test
    void deveListarLivrosDoAutor() throws Exception {
        when(repository.findByAutorId(1L)).thenReturn(List.of(new Livro(10L, "Dom Casmurro", MACHADO)));

        mockMvc.perform(get("/api/livros/autor/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].titulo").value("Dom Casmurro"));
    }

    @Test
    void deveRetornar400QuandoAutorNaoExiste() throws Exception {
        when(autorRepository.findById(999L)).thenReturn(Optional.empty());

        mockMvc.perform(post("/api/livros")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Livro órfão\",\"autor\":{\"id\":999}}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.autor").value("Autor não encontrado"));

        verify(repository, never()).save(any());
    }

    @Test
    void deveRetornar400QuandoTituloEAutorFaltam() throws Exception {
        mockMvc.perform(post("/api/livros")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.titulo").value("O título é obrigatório"))
                .andExpect(jsonPath("$.autor").value("O autor é obrigatório"));
    }

    @Test
    void deveBuscarLivroPorId() throws Exception {
        when(repository.findById(10L)).thenReturn(Optional.of(new Livro(10L, "Dom Casmurro", MACHADO)));

        mockMvc.perform(get("/api/livros/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.titulo").value("Dom Casmurro"));
    }

    @Test
    void deveAtualizarLivroInclusiveOAutor() throws Exception {
        when(repository.findById(10L)).thenReturn(Optional.of(new Livro(10L, "A Hora da Estrela", MACHADO)));
        when(autorRepository.findById(2L)).thenReturn(Optional.of(CLARICE));
        when(repository.save(any(Livro.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        mockMvc.perform(put("/api/livros/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"A Hora da Estrela\",\"genero\":\"Romance\",\"autor\":{\"id\":2}}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.genero").value("Romance"))
                .andExpect(jsonPath("$.autor.nome").value("Clarice Lispector"));
    }

    @Test
    void deveRetornar404AoAtualizarLivroInexistente() throws Exception {
        when(repository.findById(999L)).thenReturn(Optional.empty());

        mockMvc.perform(put("/api/livros/999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Qualquer\",\"autor\":{\"id\":1}}"))
                .andExpect(status().isNotFound());

        verify(repository, never()).save(any());
    }

    @Test
    void deveRemoverLivro() throws Exception {
        when(repository.existsById(10L)).thenReturn(true);

        mockMvc.perform(delete("/api/livros/10"))
                .andExpect(status().isOk());

        verify(repository).deleteById(10L);
    }

    @Test
    void deveRetornar404AoRemoverLivroInexistente() throws Exception {
        when(repository.existsById(999L)).thenReturn(false);

        mockMvc.perform(delete("/api/livros/999"))
                .andExpect(status().isNotFound());

        verify(repository, never()).deleteById(any());
    }
}
