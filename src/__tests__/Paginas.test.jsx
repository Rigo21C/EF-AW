import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { api } from '../api/api';

jest.mock('../api/api', () => ({ api: { list: jest.fn(), create: jest.fn(), update: jest.fn(), remove: jest.fn() } }));

const base = () => ({
  eventos: [
    { id: 1, titulo: 'Taller de React', tipo: 'Taller', fecha: '2027-01-15', lugar: 'Lab 3', cupo: 1 },
    { id: 2, titulo: 'Seminario de Datos', tipo: 'Seminario', fecha: '2027-02-01', lugar: 'Aula 2', cupo: 5 },
  ],
  participantes: [
    { id: 1, nombre: 'Ana Quispe', correo: 'ana@uni.edu.pe', rol: 'Estudiante' },
    { id: 2, nombre: 'Luis Rojas', correo: 'luis@uni.edu.pe', rol: 'Docente' },
  ],
  inscripciones: [{ id: 1, eventoId: 1, participanteId: 1 }],
});
let db;
const open = (path = '/') => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

beforeEach(() => {
  jest.clearAllMocks();
  db = base();
  api.list.mockImplementation(async (r) => db[r]);
  api.create.mockResolvedValue({});
  api.update.mockResolvedValue({});
  api.remove.mockResolvedValue({});
});

describe('Eventos', () => {
  test('registra un evento nuevo', async () => {
    open();
    await screen.findByText('Taller de React');
    await userEvent.type(screen.getByLabelText('Título'), 'Congreso');
    await userEvent.selectOptions(screen.getByLabelText('Tipo'), 'Conferencia');
    fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: '2027-03-01' } });
    await userEvent.type(screen.getByLabelText('Lugar'), 'Auditorio');
    await userEvent.type(screen.getByLabelText('Cupo'), '10');
    await userEvent.click(screen.getByText('Registrar evento'));
    expect(api.create).toHaveBeenCalledWith('eventos', { titulo: 'Congreso', tipo: 'Conferencia', fecha: '2027-03-01', lugar: 'Auditorio', cupo: 10 });
  });

  test('edita un evento existente', async () => {
    open();
    await screen.findByText('Taller de React');
    await userEvent.click(screen.getAllByText('Editar')[0]);
    const titulo = screen.getByLabelText('Título');
    expect(titulo).toHaveValue('Taller de React');
    await userEvent.clear(titulo);
    await userEvent.type(titulo, 'Taller Avanzado');
    await userEvent.click(screen.getByText('Guardar cambios'));
    expect(api.update).toHaveBeenCalledWith('eventos', 1, expect.objectContaining({ titulo: 'Taller Avanzado', cupo: 1 }));
  });

  test('cancela la edición', async () => {
    open();
    await screen.findByText('Taller de React');
    await userEvent.click(screen.getAllByText('Editar')[0]);
    await userEvent.click(screen.getByText('Cancelar edición'));
    expect(screen.getByText('Registrar evento')).toBeInTheDocument();
  });

  test('no elimina si se cancela la confirmación', async () => {
    window.confirm = jest.fn(() => false);
    open();
    await screen.findByText('Taller de React');
    await userEvent.click(screen.getAllByText('Eliminar')[0]);
    expect(api.remove).not.toHaveBeenCalled();
  });

  test('muestra mensaje cuando la búsqueda no encuentra eventos', async () => {
    open();
    await screen.findByText('Taller de React');
    await userEvent.type(screen.getByLabelText('Buscar eventos'), 'zzz');
    expect(screen.getByText('No hay eventos que mostrar.')).toBeInTheDocument();
  });
});

describe('Participantes', () => {
  test('lista los participantes', async () => {
    open('/participantes');
    expect(await screen.findByText(/Ana Quispe/)).toBeInTheDocument();
    expect(screen.getByText(/Luis Rojas/)).toBeInTheDocument();
  });

  test('registra un participante', async () => {
    open('/participantes');
    await screen.findByText(/Ana Quispe/);
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Maria Torres');
    await userEvent.type(screen.getByLabelText('Correo'), 'maria@ejemplo.com');
    await userEvent.selectOptions(screen.getByLabelText('Rol'), 'Estudiante');
    await userEvent.click(screen.getByText('Registrar participante'));
    expect(api.create).toHaveBeenCalledWith('participantes', { nombre: 'Maria Torres', correo: 'maria@ejemplo.com', rol: 'Estudiante' });
  });

  test('valida el formulario vacío', async () => {
    open('/participantes');
    await screen.findByText(/Ana Quispe/);
    await userEvent.click(screen.getByText('Registrar participante'));
    expect(screen.getByRole('alert')).toHaveTextContent('Completa todos los campos');
    expect(api.create).not.toHaveBeenCalled();
  });
});

describe('Inscripciones', () => {
  const elegir = async (evento, participante) => {
    await screen.findByRole('option', { name: 'Luis Rojas' });
    if (evento) await userEvent.selectOptions(screen.getByLabelText('Evento'), evento);
    if (participante) await userEvent.selectOptions(screen.getByLabelText('Participante'), participante);
    await userEvent.click(screen.getByText('Inscribir'));
  };

  test('rechaza una inscripción duplicada', async () => {
    open('/inscripciones');
    await elegir('1', '1');
    expect(screen.getByRole('status')).toHaveTextContent('Esa persona ya está inscrita');
    expect(api.create).not.toHaveBeenCalled();
  });

  test('rechaza la inscripción cuando no hay cupo', async () => {
    open('/inscripciones');
    await elegir('1', '2');
    expect(screen.getByRole('status')).toHaveTextContent('El evento no tiene cupos');
    expect(api.create).not.toHaveBeenCalled();
  });

  test('pide elegir evento y participante', async () => {
    open('/inscripciones');
    await elegir();
    expect(screen.getByRole('status')).toHaveTextContent('Elige un evento y un participante');
  });

  test('muestra los inscritos del evento elegido', async () => {
    open('/inscripciones');
    await screen.findByRole('option', { name: 'Luis Rojas' });
    await userEvent.selectOptions(screen.getByLabelText('Evento'), '1');
    expect(screen.getByText('Inscritos: 1 de 1')).toBeInTheDocument();
  });
});
