import { useState } from 'react';
import { useResource } from '../api/useResource';
import EntityForm from '../components/EntityForm';
import Status from '../components/Status';
const fields = [
  { name: 'titulo', label: 'Título' },
  { name: 'tipo', label: 'Tipo', options: ['Conferencia', 'Taller', 'Seminario'] },
  { name: 'fecha', label: 'Fecha', type: 'date' },
  { name: 'lugar', label: 'Lugar' },
  { name: 'cupo', label: 'Cupo', type: 'number' },
];
export default function Eventos() {
  const { items, loading, error, save, remove } = useResource('eventos');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const shown = items.filter((e) => `${e.titulo} ${e.tipo}`.toLowerCase().includes(query.toLowerCase()));
  const submit = async (v) => {
    const ok = await save({ ...v, cupo: Number(v.cupo) });
    if (ok) setEditing(null);
    return ok;
  };
  return (
    <>
      <h1>Eventos</h1>
      <Status loading={loading} error={error} />
      <EntityForm key={editing?.id ?? 'new'} fields={fields} initial={editing ?? {}} onSubmit={submit} submitLabel={editing ? 'Guardar cambios' : 'Registrar evento'} />
      {editing && <button className="btn btn-link" onClick={() => setEditing(null)}>Cancelar edición</button>}
      <input aria-label="Buscar eventos" placeholder="Buscar por título o tipo" className="form-control mb-3" value={query} onChange={(e) => setQuery(e.target.value)} />
      {!loading && shown.length === 0 && <p>No hay eventos que mostrar.</p>}
      <ul className="list-group">
        {shown.map((e) => (
          <li key={e.id} className="list-group-item d-flex flex-wrap gap-2 align-items-center">
            <div className="me-auto"><strong>{e.titulo}</strong><div>{e.tipo}, {e.fecha}, {e.lugar}. Cupo: {e.cupo}</div></div>
            <button className="btn btn-outline-primary btn-sm" onClick={() => setEditing(e)}>Editar</button>
            <button className="btn btn-outline-danger btn-sm" onClick={() => window.confirm(`¿Eliminar "${e.titulo}"?`) && remove(e.id)}>Eliminar</button>
          </li>
        ))}
      </ul>
    </>
  );
}
