import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('Dashboard Financiero React (App)', () => {
  it('renderiza el encabezado y los 4 KPIs del Resumen Ejecutivo por defecto', () => {
    render(<App />);

    expect(screen.getByText('Banco Caribe Digital')).toBeInTheDocument();
    expect(screen.getByText('Transacciones')).toBeInTheDocument();
    expect(screen.getByText('Tasa de Éxito')).toBeInTheDocument();
    expect(screen.getByText('Cartera Activa')).toBeInTheDocument();
    expect(screen.getByText('PAR30 Cartera')).toBeInTheDocument();
  });

  it('permite navegar entre las pestañas Canales y SLA y Alertas y Riesgo', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: /Canales y SLA/i }));
    expect(
      screen.getByText('Comparativa Operativa de Canales')
    ).toBeInTheDocument();
    expect(screen.getByText('Latencia P95 vs. Objetivo SLA por Canal')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Alertas y Riesgo/i }));
    expect(
      screen.getByText('Calidad de Cartera por Producto (PAR30 vs. PAR90)')
    ).toBeInTheDocument();
  });

  it('filtra alertas por texto y abre el panel de detalle al hacer clic en una alerta', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: /Alertas y Riesgo/i }));

    const searchInput = screen.getByLabelText('Buscar alertas');
    await user.type(searchInput, 'Microcrédito');

    const alertTitle = screen.getByText('Repunte de PAR30 en cartera de Microcrédito');
    expect(alertTitle).toBeInTheDocument();

    await user.click(alertTitle);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Acción Recomendada')).toBeInTheDocument();
  });
});
