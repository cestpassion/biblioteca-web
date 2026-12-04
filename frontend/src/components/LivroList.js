import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { autorService, livroService } from '../services/api';
import { mensagemErro } from '../services/erros';

export default function LivroList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const autorId = searchParams.get('autorId') || '';
  const [livros, setLivros] = useState([]);
  const [autores, setAutores] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  // Lista de autores só para o filtro
  useEffect(() => {
    autorService
      .listar()
      .then(setAutores)
      .catch(() => setAutores([]));
  }, []);

  const carregar = useCallback(() => {
    setCarregando(true);
    const busca = autorId ? livroService.listarPorAutor(autorId) : livroService.listar();
    return busca
      .then((lista) => {
        setLivros(lista);
        setErro('');
      })
      .catch((e) => setErro(mensagemErro(e, 'Não foi possível carregar os livros.')))
      .finally(() => setCarregando(false));
  }, [autorId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const filtrar = (e) => {
    const valor = e.target.value;
    setSearchParams(valor ? { autorId: valor } : {});
  };

  const excluir = async (livro) => {
    if (!window.confirm(`Excluir o livro "${livro.titulo}"?`)) return;
    try {
      await livroService.deletar(livro.id);
      await carregar();
    } catch (e) {
      setErro(mensagemErro(e, 'Não foi possível excluir o livro.'));
    }
  };

  const linkNovo = autorId ? `/livros/novo?autorId=${autorId}` : '/livros/novo';

  return (
    <section>
      <div className="cabecalho">
        <div>
          <h1>Livros</h1>
          <p className="subtitulo">
            {livros.length} {livros.length === 1 ? 'livro' : 'livros'}
            {autorId ? ' deste autor' : ' no acervo'}
          </p>
        </div>
        <Link className="botao" to={linkNovo}>
          Novo livro
        </Link>
      </div>

      <div className="filtro">
        <label htmlFor="filtroAutor">Filtrar por autor</label>
        <select id="filtroAutor" value={autorId} onChange={filtrar}>
          <option value="">Todos os autores</option>
          {autores.map((autor) => (
            <option key={autor.id} value={String(autor.id)}>
              {autor.nome}
            </option>
          ))}
        </select>
      </div>

      {erro && (
        <div className="alerta" role="alert">
          {erro}
        </div>
      )}

      {carregando && livros.length === 0 ? (
        <p className="vazio">Carregando…</p>
      ) : livros.length === 0 ? (
        <p className="vazio">Nenhum livro encontrado.</p>
      ) : (
        <div className="tabela-container">
          <table>
            <thead>
              <tr>
                <th>Título</th>
                <th>Autor</th>
                <th>Ano</th>
                <th>Gênero</th>
                <th>ISBN</th>
                <th className="col-acoes">Ações</th>
              </tr>
            </thead>
            <tbody>
              {livros.map((livro) => (
                <tr key={livro.id}>
                  <td className="destaque">{livro.titulo}</td>
                  <td>{livro.autor ? livro.autor.nome : '—'}</td>
                  <td>{livro.anoPublicacao || '—'}</td>
                  <td>{livro.genero || '—'}</td>
                  <td className="mono">{livro.isbn || '—'}</td>
                  <td className="acoes">
                    <Link to={`/livros/editar/${livro.id}`}>Editar</Link>
                    <button
                      type="button"
                      className="link perigo"
                      aria-label={`Excluir ${livro.titulo}`}
                      onClick={() => excluir(livro)}
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
