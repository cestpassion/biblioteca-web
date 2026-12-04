import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { autorService, livroService } from '../services/api';
import { mensagemErro } from '../services/erros';

const VAZIO = { titulo: '', autorId: '', isbn: '', anoPublicacao: '', genero: '' };

export default function LivroForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const editando = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(() => ({ ...VAZIO, autorId: searchParams.get('autorId') || '' }));
  const [autores, setAutores] = useState([]);
  const [carregandoAutores, setCarregandoAutores] = useState(true);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  // Autores para o <select>
  useEffect(() => {
    autorService
      .listar()
      .then(setAutores)
      .catch((e) => setErro(mensagemErro(e, 'Não foi possível carregar os autores.')))
      .finally(() => setCarregandoAutores(false));
  }, []);

  useEffect(() => {
    if (!id) return;
    livroService
      .buscar(id)
      .then((livro) =>
        setForm({
          titulo: livro.titulo || '',
          autorId: livro.autor ? String(livro.autor.id) : '',
          isbn: livro.isbn || '',
          anoPublicacao: livro.anoPublicacao ?? '',
          genero: livro.genero || '',
        })
      )
      .catch((e) => setErro(mensagemErro(e, 'Não foi possível carregar o livro.')));
  }, [id]);

  const alterar = (e) => {
    const { name, value } = e.target;
    setForm((atual) => ({ ...atual, [name]: value }));
  };

  const salvar = async (e) => {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    // O autor vai só com o id: "autor": {"id": 1}
    const livro = {
      titulo: form.titulo.trim(),
      isbn: form.isbn.trim() || null,
      anoPublicacao: form.anoPublicacao === '' ? null : Number(form.anoPublicacao),
      genero: form.genero.trim() || null,
      autor: { id: Number(form.autorId) },
    };
    try {
      if (editando) {
        await livroService.atualizar(id, livro);
      } else {
        await livroService.criar(livro);
      }
      navigate('/livros');
    } catch (err) {
      setErro(mensagemErro(err, 'Não foi possível salvar o livro.'));
      setSalvando(false);
    }
  };

  const semAutores = !carregandoAutores && autores.length === 0;

  return (
    <section className="cartao formulario">
      <h1>{editando ? 'Editar livro' : 'Novo livro'}</h1>

      {erro && (
        <div className="alerta" role="alert">
          {erro}
        </div>
      )}

      {semAutores && (
        <div className="aviso">
          Nenhum autor cadastrado. <Link to="/autores/novo">Cadastre um autor</Link> antes de cadastrar
          livros.
        </div>
      )}

      <form onSubmit={salvar}>
        <div className="campo">
          <label htmlFor="titulo">Título *</label>
          <input id="titulo" name="titulo" value={form.titulo} onChange={alterar} required maxLength={200} />
        </div>

        <div className="campo">
          <label htmlFor="autorId">Autor *</label>
          <select id="autorId" name="autorId" value={form.autorId} onChange={alterar} required>
            <option value="">Selecione o autor…</option>
            {autores.map((autor) => (
              <option key={autor.id} value={String(autor.id)}>
                {autor.nome}
              </option>
            ))}
          </select>
        </div>

        <div className="linha">
          <div className="campo">
            <label htmlFor="anoPublicacao">Ano de publicação</label>
            <input
              id="anoPublicacao"
              name="anoPublicacao"
              type="number"
              min="1"
              value={form.anoPublicacao}
              onChange={alterar}
            />
          </div>
          <div className="campo">
            <label htmlFor="genero">Gênero</label>
            <input id="genero" name="genero" value={form.genero} onChange={alterar} maxLength={50} />
          </div>
          <div className="campo">
            <label htmlFor="isbn">ISBN</label>
            <input id="isbn" name="isbn" value={form.isbn} onChange={alterar} maxLength={20} />
          </div>
        </div>

        <div className="botoes">
          <Link to="/livros" className="botao secundario">
            Cancelar
          </Link>
          <button type="submit" className="botao" disabled={salvando || semAutores}>
            {salvando ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </section>
  );
}
