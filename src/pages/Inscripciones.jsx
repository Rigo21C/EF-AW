import { useState } from 'react';
import { useResource } from '../api/useResource';
import Status from '../components/Status';
export default function Inscripciones() {
  const ev = useResource('eventos');
  const pa = useResource('participantes');
  const ins = useResource('inscripciones');
  const [eventoId, setEvento] = useState('');
  const [participanteId, setParticipante] = useState('');
  const [msg, setMsg] = useState('');
  const event = ev.items.find((e) => String(e.id) === eventoId);
  const enrolled = ins.items.filter((i) => String(i.eventoId) === eventoId);
  const enroll = async () => {
    if (!event || !participanteId) return setMsg('Elige un evento y un participante.');
    if (enrolled.some((i) => String(i.participanteId) === participanteId)) return setMsg('Esa persona ya está inscrita.');
    if (enrolled.length >= event.cupo) return setMsg('El evento no tiene cupos.');
    const ok = await ins.save({ eventoId: event.id, participanteId: Number(participanteId) });
    setMsg(ok ? 'Inscripción registrada.' : '');
  };
  const select = (label, value, set, list, key) => (
    <label className="d-block mb-3">{label}
      <select className="form-select" value={value} onChange={(e) => { set(e.target.value); setMsg(''); }}>
        <option value="">Selecciona</option>
        {list.map((x) => <option key={x.id} value={x.id}>{x[key]}</option>)}
      </select>
    </label>
  );
  return (
    <>
      <h1>Inscripciones</h1>
      <Status loading={ins.loading} error={ev.error || pa.error || ins.error} />
      {select('Evento', eventoId, setEvento, ev.items, 'titulo')}
      {select('Participante', participanteId, setParticipante, pa.items, 'nombre')}
      <button className="btn btn-primary" onClick={enroll}>Inscribir</button>
      {msg && <p role="status" className="mt-3">{msg}</p>}
      {event && <><h2 className="h4 mt-4">Inscritos: {enrolled.length} de {event.cupo}</h2>
        <ul className="list-group">{enrolled.map((i) => <li key={i.id} className="list-group-item">{pa.items.find((p) => p.id === i.participanteId)?.nombre}</li>)}</ul></>}
    </>
  );
}
