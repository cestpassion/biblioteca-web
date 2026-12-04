package com.biblioteca.repository;

import com.biblioteca.model.Livro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Acesso ao banco para a tabela "livros".
 */
@Repository
public interface LivroRepository extends JpaRepository<Livro, Long> {

    // SELECT ... FROM livros ORDER BY titulo ASC
    List<Livro> findAllByOrderByTituloAsc();

    // SELECT ... FROM livros WHERE autor_id = ?
    List<Livro> findByAutorId(Long autorId);
}
