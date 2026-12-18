import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAppStore } from '../../store/useAppStore.js';
import { NavBar } from './NavBar.jsx';
import { NAV_ITEMS } from './navItems.js';

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <NavBar />
    </MemoryRouter>,
  );

describe('NavBar', () => {
  beforeEach(() => useAppStore.setState({ lang: 'en' }));

  it('renders the five tabs', () => {
    renderAt('/');
    expect(NAV_ITEMS).toHaveLength(5);
    for (const name of ['Home', 'Chat', 'Club House', 'News', 'Profile']) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument();
    }
  });

  it('marks the current tab and moves the indicator', () => {
    const { container } = renderAt('/news');
    expect(screen.getByRole('link', { name: 'News' })).toHaveAttribute('aria-current', 'page');
    expect(container.querySelector('nav').style.getPropertyValue('--active')).toBe('3');
  });

  it('translates the labels', () => {
    useAppStore.setState({ lang: 'es' });
    renderAt('/');
    expect(screen.getByRole('link', { name: 'Inicio' })).toBeInTheDocument();
  });

  it('can be hidden (logged out): parked, inert and out of the tab order', () => {
    const { container } = render(
      <MemoryRouter>
        <NavBar hidden />
      </MemoryRouter>,
    );
    const nav = container.querySelector('nav');
    expect(nav).toHaveAttribute('data-hidden', 'true');
    expect(nav).toHaveAttribute('inert');
  });
});
