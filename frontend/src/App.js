import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import AutorList from './components/AutorList';
import AutorForm from './components/AutorForm';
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
          <Route path="/" element={<Navigate to="/autores" replace />} />
          <Route path="/autores" element={<AutorList />} />
          <Route path="/autores/novo" element={<AutorForm />} />
          <Route path="/autores/editar/:id" element={<AutorForm />} />
          <Route path="*" element={<p className="vazio">Página não encontrada.</p>} />
        </Routes>
      </main>
    </div>
  );
}
