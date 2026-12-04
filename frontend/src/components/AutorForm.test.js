import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AutorForm from './AutorForm';
import { autorService } from '../services/api';
import { renderizarNaRota } from '../testUtils';

jest.mock('../services/api', () => ({
  autorService: { buscar: jest.fn(), criar: jest.fn(), atualizar: jest.fn() },
}));

const rotaLista = { '/autores': 'Lista de autores' };

test('cadastra um novo autor e volta para a lista', async () => {
  autorService.criar.mockResolvedValue({ id: 1 });
  const user = userEvent.setup();

  renderizarNaRota(<AutorForm />, '/autores/novo', '/autores/novo', rotaLista);
  await user.type(screen.getByLabelText('Nome *'), 'Clarice Lispector');
  await user.type(screen.getByLabelText('Nacionalidade'), 'Brasileira');
  await user.click(screen.getByRole('button', { name: 'Salvar' }));

  expect(autorService.criar).toHaveBeenCalledWith({
    nome: 'Clarice Lispector',
    nacionalidade: 'Brasileira',
    dataNascimento: null,
  });
  expect(await screen.findByText('Lista de autores')).toBeInTheDocument();
});

test('carrega os dados do autor e salva a edição', async () => {
  autorService.buscar.mockResolvedValue({
    id: 7,
    nome: 'Machado',
    nacionalidade: 'Brasileira',
    dataNascimento: '1839-06-21',
  });
  autorService.atualizar.mockResolvedValue({});
  const user = userEvent.setup();

  renderizarNaRota(<AutorForm />, '/autores/editar/:id', '/autores/editar/7', rotaLista);
  const nome = await screen.findByDisplayValue('Machado');
  await user.type(nome, ' de Assis');
  await user.click(screen.getByRole('button', { name: 'Salvar' }));

  expect(autorService.buscar).toHaveBeenCalledWith('7');
  expect(autorService.atualizar).toHaveBeenCalledWith(
    '7',
    expect.objectContaining({ nome: 'Machado de Assis', dataNascimento: '1839-06-21' })
  );
  expect(await screen.findByText('Lista de autores')).toBeInTheDocument();
});

test('mostra a mensagem de validação devolvida pelo backend (400)', async () => {
  autorService.criar.mockRejectedValue({
    response: { status: 400, data: { dataNascimento: 'A data de nascimento deve estar no passado' } },
  });
  const user = userEvent.setup();

  renderizarNaRota(<AutorForm />, '/autores/novo', '/autores/novo', rotaLista);
  await user.type(screen.getByLabelText('Nome *'), 'Autor do Futuro');
  await user.click(screen.getByRole('button', { name: 'Salvar' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('A data de nascimento deve estar no passado');
  expect(screen.queryByText('Lista de autores')).not.toBeInTheDocument();
});
