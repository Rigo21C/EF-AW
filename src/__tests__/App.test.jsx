import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { api } from '../api/api';
jest.mock('../api/api', () => ({ api: { list: jest.fn(), create: jest.fn(), update: jest.fn(), remove: jest.fn() } }));
const db = {
  eventos: [{ id: 1, titulo: 'Taller de React', tipo: 'Taller', cupo: 1 }, { id: 2, titulo: 'Seminario de Datos', tipo: 'Seminario', cupo: 5 }],
  participantes: [{ id: 1, nombre: 'Ana' }],
  inscripciones: [],
};
const open = (path = '/') => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
beforeEach(() => api.list.mockImplementation(async (r) => db[r]));
test('lista y busca eventos', async () => {
  open();
  await screen.findByText('Taller de React');
  await userEvent.type(screen.getByLabelText('Buscar eventos'), 'datos');
  expect(screen.queryByText('Taller de React')).not.toBeInTheDocument();
  expect(screen.getByText('Seminario de Datos')).toBeInTheDocument();
});
test('elimina un evento tras confirmar', async () => {
  window.confirm = jest.fn(() => true);
  open();
  await screen.findByText('Taller de React');
  await userEvent.click(screen.getAllByText('Eliminar')[0]);
  expect(api.remove).toHaveBeenCalledWith('eventos', 1);
});
test('inscribe un participante', async () => {
  open('/inscripciones');
  await screen.findByRole('option', { name: 'Ana' });
  await userEvent.selectOptions(screen.getByLabelText('Evento'), '1');
  await userEvent.selectOptions(screen.getByLabelText('Participante'), '1');
  await userEvent.click(screen.getByText('Inscribir'));
  expect(api.create).toHaveBeenCalledWith('inscripciones', { eventoId: 1, participanteId: 1 });
});
test('muestra error si la API falla', async () => {
  api.list.mockRejectedValue(new Error());
  open();
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo conectar');
});
