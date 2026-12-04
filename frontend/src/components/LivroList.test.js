import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LivroList from './LivroList';
import { autorService, livroService } from '../services/api';
import { renderizarNaRota } from '../testUtils';

jest.mock('../services/api', () => ({
  autorService: { listar: jest.fn() },
  livroService: { listar: jest.fn(), listarPorAutor: jest.fn(), deletar: jest.fn() },
}));

const MACHADO = { id: 1, nome: 'Machado de Assis' };
const DOM_CASMURRO = { id: 10, titulo: 'Dom Casmurro', anoPublicacao: 1899, isbn: '978-8535910667', autor: MACHADO };

const renderizar = (url = '/livros') => renderizarNaRota(<LivroList />, '/livros', url);

test('lista os livros com o nome do autor', async () => {
  autorService.listar.mockResolvedValue([MACHADO]);
  livroService.listar.mockResolvedValue([DOM_CASMURRO]);

  renderizar();

  expect(await screen.findByText('Dom Casmurro')).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: 'Machado de Assis' })).toBeInTheDocument();
  expect(screen.getByText('1899')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Editar' })).toHaveAttribute('href', '/livros/editar/10');
});

test('filtra pelos livros do autor escolhido', async () => {
  autorService.listar.mockResolvedValue([MACHADO]);
  livroService.listar.mockResolvedValue([]);
  livroService.listarPorAutor.mockResolvedValue([]);
  const user = userEvent.setup();

  renderizar();
  await screen.findByRole('option', { name: 'Machado de Assis' });
  await user.selectOptions(screen.getByLabelText('Filtrar por autor'), '1');

  await waitFor(() => expect(livroService.listarPorAutor).toHaveBeenCalledWith('1'));
  expect(screen.getByRole('link', { name: 'Novo livro' })).toHaveAttribute('href', '/livros/novo?autorId=1');
});

test('aplica o filtro que vem na URL (?autorId=1)', async () => {
  autorService.listar.mockResolvedValue([MACHADO]);
  livroService.listarPorAutor.mockResolvedValue([DOM_CASMURRO]);

  renderizar('/livros?autorId=1');

  expect(await screen.findByText('Dom Casmurro')).toBeInTheDocument();
  expect(livroService.listarPorAutor).toHaveBeenCalledWith('1');
  expect(livroService.listar).not.toHaveBeenCalled();
  expect(screen.getByText(/deste autor/)).toBeInTheDocument();
});

test('exclui o livro depois da confirmação', async () => {
  autorService.listar.mockResolvedValue([MACHADO]);
  livroService.listar.mockResolvedValueOnce([DOM_CASMURRO]).mockResolvedValueOnce([]);
  livroService.deletar.mockResolvedValue({});
  jest.spyOn(window, 'confirm').mockReturnValue(true);
  const user = userEvent.setup();

  renderizar();
  await user.click(await screen.findByRole('button', { name: 'Excluir Dom Casmurro' }));

  expect(livroService.deletar).toHaveBeenCalledWith(10);
  expect(await screen.findByText('Nenhum livro encontrado.')).toBeInTheDocument();
});

test('não exclui quando o usuário cancela', async () => {
  autorService.listar.mockResolvedValue([MACHADO]);
  livroService.listar.mockResolvedValue([DOM_CASMURRO]);
  jest.spyOn(window, 'confirm').mockReturnValue(false);
  const user = userEvent.setup();

  renderizar();
  await user.click(await screen.findByRole('button', { name: 'Excluir Dom Casmurro' }));

  expect(livroService.deletar).not.toHaveBeenCalled();
  expect(screen.getByText('Dom Casmurro')).toBeInTheDocument();
});
