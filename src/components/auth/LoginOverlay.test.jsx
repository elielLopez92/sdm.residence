import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../auth/credentials.js', () => ({
  DEMO_CREDENTIALS: { email: 'lgeliel92@gmail.com', password: 'helloworld' },
  DEMO_LATENCY_MS: 0,
}));

const { useAuthStore } = await import('../../auth/useAuthStore.js');
const { useAppStore } = await import('../../store/useAppStore.js');
const { LoginOverlay } = await import('./LoginOverlay.jsx');

const fill = (email, password) => {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
};
const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

describe('LoginOverlay', () => {
  beforeEach(() => {
    useAppStore.setState({ lang: 'en' });
    useAuthStore.setState({ authed: false, user: null });
  });

  it('shows an email + password form (no sign-up) and is open while logged out', () => {
    const { container } = render(<LoginOverlay />);
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    expect(screen.queryByText(/sign up|register|crear cuenta/i)).toBeNull();
    expect(container.querySelector('.login')).toHaveAttribute('data-open', 'true');
  });

  it('validates the fields before calling login', () => {
    render(<LoginOverlay />);
    fill('not-an-email', 'x');
    submit();
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email.');
    fill('a@b.co', '');
    submit();
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your password.');
    expect(useAuthStore.getState().authed).toBe(false);
  });

  it('rejects wrong credentials with a message and clears the password', async () => {
    render(<LoginOverlay />);
    fill('lgeliel92@gmail.com', 'wrong');
    submit();
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Wrong email or password.'),
    );
    expect(screen.getByLabelText('Password')).toHaveValue('');
    expect(useAuthStore.getState().authed).toBe(false);
  });

  it('accepts the demo account: authed flips and the overlay closes (CSS fades it out)', async () => {
    const { container } = render(<LoginOverlay />);
    fill('lgeliel92@gmail.com', 'helloworld');
    submit();
    await waitFor(() => expect(useAuthStore.getState().authed).toBe(true));
    const root = container.querySelector('.login');
    expect(root).toHaveAttribute('data-open', 'false');
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByLabelText('Password', { selector: 'input' })).toHaveValue('');
  });

  it('can show / hide the password', () => {
    render(<LoginOverlay />);
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  });
});
