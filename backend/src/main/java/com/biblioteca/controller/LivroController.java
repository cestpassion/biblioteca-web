package com.biblioteca.controller;

import com.biblioteca.model.Autor;
import com.biblioteca.model.Livro;
import com.biblioteca.repository.AutorRepository;
import com.biblioteca.repository.LivroRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * API REST do CRUD de livros.
 *
 * POST   /api/livros                  -> 201 (400 se o autor não existir)
 * GET    /api/livros                  -> 200 (ordenado por título)
 * GET    /api/livros/{id}             -> 200 / 404
 * PUT    /api/livros/{id}             -> 200 / 404 (atualiza também o autor)
 * DELETE /api/livros/{id}             -> 200 / 404
 * GET    /api/livros/autor/{autorId}  -> 200 (livros de um autor)
 */
@RestController
@RequestMapping("/api/livros")
@CrossOrigin(origins = "*")
public class LivroController {

    private static final Map<String, String> AUTOR_INEXISTENTE = Map.of("autor", "Autor não encontrado");

    private final LivroRepository repository;
    private final AutorRepository autorRepository;

    public LivroController(LivroRepository repository, AutorRepository autorRepository) {
        this.repository = repository;
        this.autorRepository = autorRepository;
    }

    @PostMapping
    public ResponseEntity<?> criar(@Valid @RequestBody Livro livro) {
        Optional<Autor> autor = buscarAutor(livro);
        if (autor.isEmpty()) {
            return ResponseEntity.badRequest().body(AUTOR_INEXISTENTE);
        }
        livro.setId(null);
        livro.setAutor(autor.get());
        Livro salvo = repository.save(livro);
        return ResponseEntity.created(URI.create("/api/livros/" + salvo.getId())).body(salvo);
    }

    @GetMapping
    public List<Livro> listar() {
        return repository.findAllByOrderByTituloAsc();
    }

    @GetMapping("/autor/{autorId}")
    public List<Livro> listarPorAutor(@PathVariable Long autorId) {
        return repository.findByAutorId(autorId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Livro> buscarPorId(@PathVariable Long id) {
        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @Valid @RequestBody Livro dados) {
        Optional<Livro> existente = repository.findById(id);
        if (existente.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Optional<Autor> autor = buscarAutor(dados);
        if (autor.isEmpty()) {
            return ResponseEntity.badRequest().body(AUTOR_INEXISTENTE);
        }
        Livro livro = existente.get();
        livro.setTitulo(dados.getTitulo());
        livro.setIsbn(dados.getIsbn());
        livro.setAnoPublicacao(dados.getAnoPublicacao());
        livro.setGenero(dados.getGenero());
        livro.setAutor(autor.get()); // o PUT também troca o autor
        return ResponseEntity.ok(repository.save(livro));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    /** O JSON traz só o id do autor; aqui buscamos o autor completo no banco. */
    private Optional<Autor> buscarAutor(Livro livro) {
        if (livro.getAutor() == null || livro.getAutor().getId() == null) {
            return Optional.empty();
        }
        return autorRepository.findById(livro.getAutor().getId());
    }
}
