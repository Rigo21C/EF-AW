import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EntityForm from '../components/EntityForm';
const setup = () => {
  const onSubmit = jest.fn().mockResolvedValue(true);
  render(<EntityForm fields={[{ name: 'nombre', label: 'Nombre' }]} onSubmit={onSubmit} submitLabel="Guardar" />);
  return onSubmit;
};
test('valida campos vacíos', async () => {
  const onSubmit = setup();
  await userEvent.click(screen.getByText('Guardar'));
  expect(screen.getByRole('alert')).toHaveTextContent('Completa todos los campos');
  expect(onSubmit).not.toHaveBeenCalled();
});
test('envía los datos', async () => {
  const onSubmit = setup();
  await userEvent.type(screen.getByLabelText('Nombre'), 'Ana');
  await userEvent.click(screen.getByText('Guardar'));
  expect(onSubmit).toHaveBeenCalledWith({ nombre: 'Ana' });
});
