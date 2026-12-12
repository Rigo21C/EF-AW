import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
export function useResource(name) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const run = useCallback(async (action) => {
    try {
      setError('');
      if (action) await action();
      setItems(await api.list(name));
      return true;
    } catch {
      setError('No se pudo conectar con la API. Verifica que esté encendida (npm run api).');
      return false;
    } finally { setLoading(false); }
  }, [name]);
  useEffect(() => { run(); }, [run]);
  return {
    items, loading, error,
    save: (x) => run(() => (x.id ? api.update(name, x.id, x) : api.create(name, x))),
    remove: (id) => run(() => api.remove(name, id)),
  };
}
