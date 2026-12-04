import { NavLink, Route, Routes } from 'react-router-dom';
import './App.css';

export default function App() {
  return (
    <div className="app">
      <header className="topo">
        <div className="topo-conteudo">
          <span className="marca">Biblioteca Web</span>
          <nav className="menu">
            <NavLink to="/autores">Autores</NavLink>
            <NavLink to="/livros">Livros</NavLink>
          </nav>
        </div>
      </header>

      <main className="conteudo">
        <Routes>
          <Route path="*" element={<p className="vazio">Bem-vindo à Biblioteca Web.</p>} />
        </Routes>
      </main>
    </div>
  );
}
