import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AutorList, { formatarData } from './AutorList';
import { autorService } from '../services/api';
import { renderizarNaRota } from '../testUtils';

// O componente não fala com o backend de verdade: a API é um mock.
jest.mock('../services/api', () => ({
  autorService: { listar: jest.fn(), deletar: jest.fn() },
}));

const renderizar = () => renderizarNaRota(<AutorList />, '/autores', '/autores');

test('exibe os autores retornados pela API', async () => {
  autorService.listar.mockResolvedValue([
    { id: 2, nome: 'Clarice Lispector', nacionalidade: 'Brasileira' },
    { id: 1, nome: 'Machado de Assis', nacionalidade: 'Brasileira', dataNascimento: '1839-06-21' },
  ]);

  renderizar();

  expect(await screen.findByText('Machado de Assis')).toBeInTheDocument();
  expect(screen.getByText('Clarice Lispector')).toBeInTheDocument();
  expect(screen.getByText('21/06/1839')).toBeInTheDocument();
  expect(screen.getByText('2 autores cadastrados')).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: 'Editar' })[1]).toHaveAttribute('href', '/autores/editar/1');
});

test('mostra mensagem quando não há autores', async () => {
  autorService.listar.mockResolvedValue([]);

  renderizar();

  expect(await screen.findByText('Nenhum autor cadastrado ainda.')).toBeInTheDocument();
});

test('exclui o autor depois da confirmação e recarrega a lista', async () => {
  autorService.listar.mockResolvedValueOnce([{ id: 1, nome: 'Machado de Assis' }]).mockResolvedValueOnce([]);
  autorService.deletar.mockResolvedValue({});
  jest.spyOn(window, 'confirm').mockReturnValue(true);
  const user = userEvent.setup();

  renderizar();
  await user.click(await screen.findByRole('button', { name: 'Excluir Machado de Assis' }));

  expect(autorService.deletar).toHaveBeenCalledWith(1);
  expect(await screen.findByText('Nenhum autor cadastrado ainda.')).toBeInTheDocument();
});

test('mostra o erro do backend ao excluir autor que tem livros (409)', async () => {
  autorService.listar.mockResolvedValue([{ id: 1, nome: 'Machado de Assis' }]);
  autorService.deletar.mockRejectedValue({
    response: { status: 409, data: { erro: 'Remova primeiro os livros deste autor.' } },
  });
  jest.spyOn(window, 'confirm').mockReturnValue(true);
  const user = userEvent.setup();

  renderizar();
  await user.click(await screen.findByRole('button', { name: 'Excluir Machado de Assis' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Remova primeiro os livros deste autor.');
});

test('formata a data no padrão brasileiro', () => {
  expect(formatarData('2026-11-19')).toBe('19/11/2026');
  expect(formatarData(null)).toBe('—');
});
