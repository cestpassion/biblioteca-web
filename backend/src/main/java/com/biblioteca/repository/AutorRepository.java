package com.biblioteca.repository;

import com.biblioteca.model.Autor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Acesso ao banco para a tabela "autores".
 * O JpaRepository já fornece save, findAll, findById, existsById, deleteById...
 */
@Repository
public interface AutorRepository extends JpaRepository<Autor, Long> {

    // Consulta derivada do nome do método: SELECT ... FROM autores ORDER BY nome ASC
    List<Autor> findAllByOrderByNomeAsc();
}
