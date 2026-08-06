import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderApp } from '../../../test/utils';
import { GuiPage } from './GuiPage';
import { renderWithRouter } from '../../../test/utils';

describe('GuiPage', () => {
  it('renders the about page content from markdown', () => {
    renderWithRouter(<GuiPage slug="about" />, '/app/about');
    expect(
      screen.getByRole('heading', { name: 'About Me' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/internet dweller/)).toBeInTheDocument();
  });

  it('renders the resume page', () => {
    renderApp('/app/resume');
    expect(screen.getByRole('heading', { name: 'Resume' })).toBeInTheDocument();
    expect(screen.getByText('OpenTable')).toBeInTheDocument();
  });

  it('renders headings and bare URLs from the markdown body', () => {
    renderWithRouter(<GuiPage slug="about" />, '/app/about');
    expect(
      screen.getByRole('heading', { name: 'Linkedin' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('https://www.linkedin.com/in/ronniechong/'),
    ).toBeInTheDocument();
  });

  it('shows a fallback for an unknown slug', () => {
    renderWithRouter(<GuiPage slug="nope" />, '/app/nope');
    expect(screen.getByText('Content not found.')).toBeInTheDocument();
  });
});
