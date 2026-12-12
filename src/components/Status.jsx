export default function Status({ loading, error }) {
  if (error) return <div role="alert" className="alert alert-danger">{error}</div>;
  return loading ? <p>Cargando…</p> : null;
}
