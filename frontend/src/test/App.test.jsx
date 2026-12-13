import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { StatusBadge } from '../components/ui/Badge';

function renderWithProviders(ui) {
  return render(
    <AuthProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </AuthProvider>
  );
}

describe('SB Frontend Component & Localisation Tests', () => {
  it('renders LandingPage in English and switches to Tamil', () => {
    renderWithProviders(<LandingPage />);
    expect(screen.getByText(/Connecting Government Schools with College Expertise/i)).toBeInTheDocument();

    const switcher = screen.getByTestId('language-switcher');
    fireEvent.click(switcher);

    expect(screen.getByText(/அரசுப் பள்ளிகளைக் கல்லூரி நிபுணத்துவத்துடன் இணைத்தல்/i)).toBeInTheDocument();

    // Switch back to English
    fireEvent.click(switcher);
    expect(screen.getByText(/Connecting Government Schools with College Expertise/i)).toBeInTheDocument();
  });

  it('renders LoginPage with demo credential buttons', () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getByLabelText(/Official Email Address/i)).toBeInTheDocument();
    const demoBtn = screen.getByText('School (Demo 1)');
    fireEvent.click(demoBtn);
    expect(screen.getByLabelText(/Official Email Address/i)).toHaveValue('school1@schoolbridge.demo');
  });

  it('renders RegisterPage with only school and college self-registration roles', () => {
    renderWithProviders(<RegisterPage />);
    const select = screen.getByLabelText(/Account Role/i);
    const options = Array.from(select.querySelectorAll('option')).map((o) => o.value);
    expect(options).toEqual(['school_management', 'college_management']);
  });

  it('renders StatusBadge with appropriate labels', () => {
    render(<StatusBadge status="mutually_confirmed" />);
    expect(screen.getByText(/Mutually Confirmed/i)).toBeInTheDocument();
  });
});
