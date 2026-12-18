import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '../../auth/useAuthStore.js';
import { DEMO_PROFILE } from '../../profile/demoProfile.js';
import ProfilePage from '../../pages/ProfilePage.jsx';
import { useAppStore } from '../../store/useAppStore.js';
import { ProfileDashboard } from './ProfileDashboard.jsx';

beforeEach(() => {
  useAppStore.setState({ lang: 'en' });
});

describe('ProfileDashboard', () => {
  it('shows the resident, property and land progress', () => {
    render(
      <ProfileDashboard profile={DEMO_PROFILE} onSignOut={() => {}} signOutLabel="Sign out" />,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Eliel Lopez Garzon');
    expect(screen.getByText('lgeliel92@gmail.com')).toBeInTheDocument();
    expect(screen.getByText('89')).toBeInTheDocument();
    expect(screen.getByText('33%')).toBeInTheDocument();
    expect(screen.getAllByText('40 of 120').length).toBeGreaterThan(0);
    expect(screen.getByText('1,119.79 USD')).toBeInTheDocument();
  });

  it('lists 12 maintenance records and filters pending ones', () => {
    render(
      <ProfileDashboard profile={DEMO_PROFILE} onSignOut={() => {}} signOutLabel="Sign out" />,
    );
    const list = screen.getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(12);
    fireEvent.click(screen.getByRole('button', { name: 'Pending' }));
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    items.forEach((li) => expect(li).toHaveTextContent('Pending'));
  });

  it('calls onSignOut', () => {
    const onSignOut = vi.fn();
    render(
      <ProfileDashboard profile={DEMO_PROFILE} onSignOut={onSignOut} signOutLabel="Sign out" />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });
});

describe('ProfilePage', () => {
  it('signs out through the auth store', () => {
    const logout = vi.fn();
    useAuthStore.setState({ authed: true, logout });
    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: /sign out/i }));
    expect(logout).toHaveBeenCalled();
  });
});
