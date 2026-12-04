import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { futuroRouter } from './testUtils';

test('mostra o menu com Autores e Livros', () => {
  render(
    <MemoryRouter initialEntries={['/']} future={futuroRouter}>
      <App />
    </MemoryRouter>
  );

  expect(screen.getByRole('link', { name: 'Autores' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Livros' })).toBeInTheDocument();
});
