import { NavLink, Route, Routes } from 'react-router-dom';
import Eventos from './pages/Eventos';
import Participantes from './pages/Participantes';
import Inscripciones from './pages/Inscripciones';
export default function App() {
  return (
    <>
      <nav className="navbar navbar-dark nav-uni"><div className="container justify-content-start gap-3">
        <span className="navbar-brand">Eventos Universitarios</span>
        {[['/', 'Eventos'], ['/participantes', 'Participantes'], ['/inscripciones', 'Inscripciones']].map(([to, t]) => <NavLink key={to} to={to} className="nav-link text-white">{t}</NavLink>)}
      </div></nav>
      <main className="container py-4">
        <Routes>
          <Route path="/" element={<Eventos />} />
          <Route path="/participantes" element={<Participantes />} />
          <Route path="/inscripciones" element={<Inscripciones />} />
        </Routes>
      </main>
    </>
  );
}
