package com.biblioteca;

import com.biblioteca.repository.AutorRepository;
import com.biblioteca.repository.LivroRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Teste de integração: sobe a aplicação inteira (@SpringBootTest) com banco H2 real
 * em memória (perfil "test"). Controller -> Repository -> Hibernate -> banco, sem mocks.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class IntegracaoTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AutorRepository autorRepository;

    @Autowired
    private LivroRepository livroRepository;

    @BeforeEach
    void limparBanco() {
        livroRepository.deleteAll();
        autorRepository.deleteAll();
    }

    private long criarAutor(String json) throws Exception {
        String resposta = mockMvc.perform(post("/api/autores")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(resposta).get("id").asLong();
    }

    @Test
    void deveVincularLivroAAutor() throws Exception {
        // 1. Cria o autor e pega o id
        long autorId = criarAutor("{\"nome\":\"Machado de Assis\",\"nacionalidade\":\"Brasileira\","
                + "\"dataNascimento\":\"1839-06-21\"}");

        // 2. Cria o livro com "autor": {"id": ...}
        mockMvc.perform(post("/api/livros")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Dom Casmurro\",\"isbn\":\"978-8535910667\",\"anoPublicacao\":1899,"
                                + "\"genero\":\"Romance\",\"autor\":{\"id\":" + autorId + "}}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.autor.id").value(autorId))
                .andExpect(jsonPath("$.autor.nome").value("Machado de Assis"));

        // 3. O livro aparece na lista de livros do autor (relacionamento 1:N)
        mockMvc.perform(get("/api/livros/autor/" + autorId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].titulo").value("Dom Casmurro"));
    }

    @Test
    void deveExecutarFluxoCompletoAutor() throws Exception {
        // criar
        long id = criarAutor("{\"nome\":\"Clarice\",\"nacionalidade\":\"Ucraniana\"}");

        // buscar
        mockMvc.perform(get("/api/autores/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Clarice"))
                .andExpect(jsonPath("$.criadoEm").exists());

        // atualizar
        mockMvc.perform(put("/api/autores/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Clarice Lispector\",\"nacionalidade\":\"Brasileira\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Clarice Lispector"));

        // deletar
        mockMvc.perform(delete("/api/autores/" + id)).andExpect(status().isOk());
        mockMvc.perform(get("/api/autores/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void naoDeveRemoverAutorQueTemLivros() throws Exception {
        long autorId = criarAutor("{\"nome\":\"Machado de Assis\"}");
        mockMvc.perform(post("/api/livros")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Dom Casmurro\",\"autor\":{\"id\":" + autorId + "}}"))
                .andExpect(status().isCreated());

        // A FK protege os dados: 409 com mensagem amigável
        mockMvc.perform(delete("/api/autores/" + autorId))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.erro").exists());
    }

    @Test
    void naoDeveCriarLivroComAutorInexistente() throws Exception {
        mockMvc.perform(post("/api/livros")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"titulo\":\"Livro órfão\",\"autor\":{\"id\":999}}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/livros"))
                .andExpect(jsonPath("$", hasSize(0)));
    }
}
