import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp, renderWithRouter } from '../../../test/utils';
import { GuiMenu } from './GuiMenu';

const count = vi.fn();

describe('GuiMenu', () => {
  it('shows the three navigation links', () => {
    renderWithRouter(<GuiMenu />, '/app');
    const menu = screen.getByRole('list');
    expect(within(menu).getByRole('link', { name: 'About' })).toHaveAttribute(
      'href',
      '/app/about',
    );
    expect(within(menu).getByRole('link', { name: 'Resume' })).toHaveAttribute(
      'href',
      '/app/resume',
    );
    expect(
      within(menu).getByRole('link', { name: 'Projects' }),
    ).toHaveAttribute('href', '/app/projects');
  });

  it('tracks clicks as goatcounter events', async () => {
    window.goatcounter = { count };
    renderWithRouter(<GuiMenu />, '/app');
    await userEvent.click(screen.getByRole('link', { name: 'About' }));
    expect(count).toHaveBeenCalledWith({
      path: 'gui:menu:about',
      title: 'gui:menu:about',
      event: true,
    });
  });
});

describe('App routing', () => {
  it('navigates from the menu to the About page and back', async () => {
    const user = userEvent.setup();
    renderApp('/app');

    await user.click(screen.getByRole('link', { name: 'About' }));
    expect(
      screen.getByRole('heading', { name: 'About Me' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: '← Back to menu' }));
    expect(
      screen.getByText('Pick a page below, or head back to the terminal.'),
    ).toBeInTheDocument();
  });

  it('renders a deep-linked page directly', () => {
    renderApp('/app/about');
    expect(
      screen.getByRole('heading', { name: 'About Me' }),
    ).toBeInTheDocument();
    expect(screen.getByText('← Back to terminal')).toBeInTheDocument();
  });
});
