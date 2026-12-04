import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

// Remove avisos do React Router 6 sobre a migração para a v7
export const futuroRouter = { v7_startTransition: true, v7_relativeSplatPath: true };

/**
 * Renderiza um componente numa rota, junto com rotas "falsas" para conferir a navegação.
 * Ex.: renderizarNaRota(<AutorForm />, '/autores/novo', '/autores/novo')
 */
export function renderizarNaRota(elemento, caminho, url, outrasRotas = {}) {
  return render(
    <MemoryRouter initialEntries={[url]} future={futuroRouter}>
      <Routes>
        <Route path={caminho} element={elemento} />
        {Object.entries(outrasRotas).map(([rota, texto]) => (
          <Route key={rota} path={rota} element={<p>{texto}</p>} />
        ))}
      </Routes>
    </MemoryRouter>
  );
}
