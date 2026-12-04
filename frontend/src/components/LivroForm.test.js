import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LivroForm from './LivroForm';
import { autorService, livroService } from '../services/api';
import { renderizarNaRota } from '../testUtils';

jest.mock('../services/api', () => ({
  autorService: { listar: jest.fn() },
  livroService: { buscar: jest.fn(), criar: jest.fn(), atualizar: jest.fn() },
}));

const AUTORES = [
  { id: 1, nome: 'Machado de Assis' },
  { id: 2, nome: 'Clarice Lispector' },
];
const rotaLista = { '/livros': 'Lista de livros' };

test('lista os autores no select e envia o livro só com o id do autor', async () => {
  autorService.listar.mockResolvedValue(AUTORES);
  livroService.criar.mockResolvedValue({ id: 10 });
  const user = userEvent.setup();

  renderizarNaRota(<LivroForm />, '/livros/novo', '/livros/novo', rotaLista);
  await screen.findByRole('option', { name: 'Clarice Lispector' });
  await user.type(screen.getByLabelText('Título *'), 'A Hora da Estrela');
  await user.selectOptions(screen.getByLabelText('Autor *'), '2');
  await user.type(screen.getByLabelText('Ano de publicação'), '1977');
  await user.click(screen.getByRole('button', { name: 'Salvar' }));

  expect(livroService.criar).toHaveBeenCalledWith({
    titulo: 'A Hora da Estrela',
    isbn: null,
    anoPublicacao: 1977,
    genero: null,
    autor: { id: 2 },
  });
  expect(await screen.findByText('Lista de livros')).toBeInTheDocument();
});

test('pré-seleciona o autor que vem na URL', async () => {
  autorService.listar.mockResolvedValue(AUTORES);

  renderizarNaRota(<LivroForm />, '/livros/novo', '/livros/novo?autorId=2', rotaLista);
  await screen.findByRole('option', { name: 'Clarice Lispector' });

  expect(screen.getByLabelText('Autor *')).toHaveValue('2');
});

test('carrega o livro e salva a edição trocando o autor', async () => {
  autorService.listar.mockResolvedValue(AUTORES);
  livroService.buscar.mockResolvedValue({
    id: 10,
    titulo: 'A Hora da Estrela',
    anoPublicacao: 1977,
    genero: 'Romance',
    autor: AUTORES[0],
  });
  livroService.atualizar.mockResolvedValue({});
  const user = userEvent.setup();

  renderizarNaRota(<LivroForm />, '/livros/editar/:id', '/livros/editar/10', rotaLista);
  await screen.findByDisplayValue('A Hora da Estrela');
  await screen.findByRole('option', { name: 'Clarice Lispector' });
  await user.selectOptions(screen.getByLabelText('Autor *'), '2');
  await user.click(screen.getByRole('button', { name: 'Salvar' }));

  expect(livroService.atualizar).toHaveBeenCalledWith(
    '10',
    expect.objectContaining({ titulo: 'A Hora da Estrela', genero: 'Romance', autor: { id: 2 } })
  );
});

test('avisa e bloqueia o envio quando não há autores cadastrados', async () => {
  autorService.listar.mockResolvedValue([]);

  renderizarNaRota(<LivroForm />, '/livros/novo', '/livros/novo', rotaLista);

  expect(await screen.findByText(/Nenhum autor cadastrado/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Salvar' })).toBeDisabled();
});
