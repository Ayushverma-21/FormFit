import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import store from '../src/store';
import '../src/utils/i18n';
import HomePage from '../src/pages/home/HomePage';
import Navbar from '../src/components/layout/Navbar';

function renderWithProviders(ui) {
  return render(
    <Provider store={store}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>
  );
}

describe('Phase 1: Foundation UI', () => {
  it('renders homepage hero heading, primary CTAs, and popular tools', () => {
    renderWithProviders(<HomePage />);
    expect(
      screen.getByRole('heading', { name: /Resize Photos & Documents for Any Application/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Resize Photo$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Resize Signature$/i })).toBeInTheDocument();
    expect(screen.getByText('Photo Resizer')).toBeInTheDocument();
    expect(screen.getByText('Signature Resizer')).toBeInTheDocument();
  });

  it('supports switching language between English and Hindi', () => {
    renderWithProviders(
      <>
        <Navbar />
        <HomePage />
      </>
    );
    const langBtn = screen.getByRole('button', { name: /Language/i });
    fireEvent.click(langBtn);
    const hindiBtn = screen.getByRole('button', { name: /हिन्दी/i });
    fireEvent.click(hindiBtn);
    expect(
      screen.getByRole('heading', {
        name: /किसी भी आवेदन के लिए फ़ोटो और दस्तावेज़ रीसाइज़ करें/i,
      })
    ).toBeInTheDocument();

    // Switch back to English for subsequent tests
    fireEvent.click(screen.getByRole('button', { name: /भाषा/i }));
    fireEvent.click(screen.getByRole('button', { name: /English/i }));
  });

  it('supports switching theme mode', () => {
    renderWithProviders(<Navbar />);
    const themeBtn = screen.getByRole('button', { name: /Theme/i });
    fireEvent.click(themeBtn);
    fireEvent.click(screen.getByRole('button', { name: /Dark/i }));
    expect(store.getState().ui.theme).toBe('dark');
  });
});
