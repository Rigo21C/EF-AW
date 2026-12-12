import { useState } from 'react';
export default function EntityForm({ fields, initial = {}, onSubmit, submitLabel }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState('');
  const send = async (e) => {
    e.preventDefault();
    if (fields.some((f) => !String(values[f.name] ?? '').trim())) return setError('Completa todos los campos.');
    setError('');
    if (await onSubmit(values)) setValues({});
  };
  return (
    <form onSubmit={send} noValidate className="card card-body mb-4">
      <div className="row g-3">
        {fields.map((f) => (
          <div className="col-md-6" key={f.name}>
            <label className="form-label" htmlFor={f.name}>{f.label}</label>
            {f.options ? (
              <select id={f.name} className="form-select" value={values[f.name] ?? ''} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}>
                <option value="">Selecciona</option>
                {f.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input id={f.name} type={f.type || 'text'} min={f.type === 'number' ? 1 : undefined} className="form-control" value={values[f.name] ?? ''} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
            )}
          </div>
        ))}
      </div>
      {error && <p role="alert" className="text-danger mt-3 mb-0">{error}</p>}
      <button className="btn btn-primary mt-3 align-self-start">{submitLabel}</button>
    </form>
  );
}
