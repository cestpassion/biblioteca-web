import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { autorService } from '../services/api';
import { mensagemErro } from '../services/erros';

export function formatarData(iso) {
  if (!iso) return '—';
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

export default function AutorList() {
  const [autores, setAutores] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(() => {
    setCarregando(true);
    return autorService
      .listar()
      .then((lista) => {
        setAutores(lista);
        setErro('');
      })
      .catch((e) => setErro(mensagemErro(e, 'Não foi possível carregar os autores.')))
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const excluir = async (autor) => {
    if (!window.confirm(`Excluir o autor "${autor.nome}"?`)) return;
    try {
      await autorService.deletar(autor.id);
      await carregar();
    } catch (e) {
      setErro(mensagemErro(e, 'Não foi possível excluir o autor.'));
    }
  };

  return (
    <section>
      <div className="cabecalho">
        <div>
          <h1>Autores</h1>
          <p className="subtitulo">
            {autores.length} {autores.length === 1 ? 'autor cadastrado' : 'autores cadastrados'}
          </p>
        </div>
        <Link className="botao" to="/autores/novo">
          Novo autor
        </Link>
      </div>

      {erro && (
        <div className="alerta" role="alert">
          {erro}
        </div>
      )}

      {carregando && autores.length === 0 ? (
        <p className="vazio">Carregando…</p>
      ) : autores.length === 0 ? (
        <p className="vazio">Nenhum autor cadastrado ainda.</p>
      ) : (
        <div className="tabela-container">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Nacionalidade</th>
                <th>Nascimento</th>
                <th className="col-acoes">Ações</th>
              </tr>
            </thead>
            <tbody>
              {autores.map((autor) => (
                <tr key={autor.id}>
                  <td className="destaque">{autor.nome}</td>
                  <td>{autor.nacionalidade || '—'}</td>
                  <td>{formatarData(autor.dataNascimento)}</td>
                  <td className="acoes">
                    <Link to={`/livros?autorId=${autor.id}`}>Livros</Link>
                    <Link to={`/autores/editar/${autor.id}`}>Editar</Link>
                    <button
                      type="button"
                      className="link perigo"
                      aria-label={`Excluir ${autor.nome}`}
                      onClick={() => excluir(autor)}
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
