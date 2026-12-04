import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { autorService, livroService } from './services/api';
import { futuroRouter } from './testUtils';

jest.mock('./services/api', () => ({
  autorService: { listar: jest.fn() },
  livroService: { listar: jest.fn(), listarPorAutor: jest.fn() },
}));

test('mostra o menu e abre a lista de livros na rota inicial', async () => {
  autorService.listar.mockResolvedValue([]);
  livroService.listar.mockResolvedValue([]);

  render(
    <MemoryRouter initialEntries={['/']} future={futuroRouter}>
      <App />
    </MemoryRouter>
  );

  expect(screen.getByRole('link', { name: 'Autores' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Livros' })).toBeInTheDocument();
  expect(await screen.findByRole('heading', { name: 'Livros' })).toBeInTheDocument();
  expect(await screen.findByText('Nenhum livro encontrado.')).toBeInTheDocument();
});
