import { useResource } from '../api/useResource';
import EntityForm from '../components/EntityForm';
import Status from '../components/Status';
const fields = [
  { name: 'nombre', label: 'Nombre completo' },
  { name: 'correo', label: 'Correo', type: 'email' },
  { name: 'rol', label: 'Rol', options: ['Estudiante', 'Docente'] },
];
export default function Participantes() {
  const { items, loading, error, save } = useResource('participantes');
  return (
    <>
      <h1>Participantes</h1>
      <Status loading={loading} error={error} />
      <EntityForm fields={fields} onSubmit={save} submitLabel="Registrar participante" />
      <ul className="list-group">{items.map((p) => <li key={p.id} className="list-group-item">{p.nombre} ({p.rol}), {p.correo}</li>)}</ul>
    </>
  );
}
