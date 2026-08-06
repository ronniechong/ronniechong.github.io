import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderApp } from '../../../test/utils';

describe('Gui404', () => {
  it('renders the not-found content for an unknown route', () => {
    renderApp('/app/does-not-exist');
    expect(
      screen.getByRole('heading', { name: /You broke me/ }),
    ).toBeInTheDocument();
    expect(screen.getByText('← Back to menu')).toBeInTheDocument();
    expect(screen.getByText('← Back to terminal')).toBeInTheDocument();
  });

  it('does not render the 404 page at the root route', () => {
    renderApp('/');
    expect(
      screen.queryByRole('heading', { name: /You broke me/ }),
    ).not.toBeInTheDocument();
  });
});
