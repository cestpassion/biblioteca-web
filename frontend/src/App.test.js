import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { autorService } from './services/api';
import { futuroRouter } from './testUtils';

jest.mock('./services/api', () => ({
  autorService: { listar: jest.fn() },
}));

test('mostra o menu e abre a lista de autores na rota inicial', async () => {
  autorService.listar.mockResolvedValue([]);

  render(
    <MemoryRouter initialEntries={['/']} future={futuroRouter}>
      <App />
    </MemoryRouter>
  );

  expect(screen.getByRole('link', { name: 'Autores' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Livros' })).toBeInTheDocument();
  expect(await screen.findByRole('heading', { name: 'Autores' })).toBeInTheDocument();
});
