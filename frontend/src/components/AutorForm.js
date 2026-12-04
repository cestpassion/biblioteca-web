import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { autorService } from '../services/api';
import { mensagemErro } from '../services/erros';

const VAZIO = { nome: '', nacionalidade: '', dataNascimento: '' };

export default function AutorForm() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!id) return;
    autorService
      .buscar(id)
      .then((autor) =>
        setForm({
          nome: autor.nome || '',
          nacionalidade: autor.nacionalidade || '',
          dataNascimento: autor.dataNascimento || '',
        })
      )
      .catch((e) => setErro(mensagemErro(e, 'Não foi possível carregar o autor.')));
  }, [id]);

  const alterar = (e) => {
    const { name, value } = e.target;
    setForm((atual) => ({ ...atual, [name]: value }));
  };

  const salvar = async (e) => {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    const autor = {
      nome: form.nome.trim(),
      nacionalidade: form.nacionalidade.trim() || null,
      dataNascimento: form.dataNascimento || null, // formato AAAA-MM-DD
    };
    try {
      if (editando) {
        await autorService.atualizar(id, autor);
      } else {
        await autorService.criar(autor);
      }
      navigate('/autores');
    } catch (err) {
      setErro(mensagemErro(err, 'Não foi possível salvar o autor.'));
      setSalvando(false);
    }
  };

  return (
    <section className="cartao formulario">
      <h1>{editando ? 'Editar autor' : 'Novo autor'}</h1>

      {erro && (
        <div className="alerta" role="alert">
          {erro}
        </div>
      )}

      <form onSubmit={salvar}>
        <div className="campo">
          <label htmlFor="nome">Nome *</label>
          <input id="nome" name="nome" value={form.nome} onChange={alterar} required maxLength={100} />
        </div>

        <div className="linha">
          <div className="campo">
            <label htmlFor="nacionalidade">Nacionalidade</label>
            <input
              id="nacionalidade"
              name="nacionalidade"
              value={form.nacionalidade}
              onChange={alterar}
              maxLength={50}
            />
          </div>
          <div className="campo">
            <label htmlFor="dataNascimento">Data de nascimento</label>
            <input
              id="dataNascimento"
              name="dataNascimento"
              type="date"
              value={form.dataNascimento}
              onChange={alterar}
            />
          </div>
        </div>

        <div className="botoes">
          <Link to="/autores" className="botao secundario">
            Cancelar
          </Link>
          <button type="submit" className="botao" disabled={salvando}>
            {salvando ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </section>
  );
}
