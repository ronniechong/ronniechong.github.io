import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../../test/utils';
import { projects } from '../../../terminal/data/content';

const count = vi.fn();

describe('GuiProjects', () => {
  it('renders the projects heading and every project title', () => {
    renderApp('/app/projects');
    expect(
      screen.getByRole('heading', { name: 'Projects' }),
    ).toBeInTheDocument();
    for (const project of projects) {
      expect(
        screen.getByText(project.frontmatter.title ?? project.slug),
      ).toBeInTheDocument();
    }
  });

  it('renders project links that open in a new tab', () => {
    renderApp('/app/projects');
    const linked = projects.find((p) => p.frontmatter.link);
    if (!linked) return;
    const link = screen.getByRole('link', {
      name: linked.frontmatter.title ?? linked.slug,
    });
    expect(link).toHaveAttribute('href', linked.frontmatter.link);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('does not duplicate the leading markdown heading as page content', () => {
    renderApp('/app/projects');
    // Each project body opens with "# <Title>"; the title is rendered once as
    // the card link and must not reappear as an <h1> in the body.
    for (const project of projects) {
      const title = project.frontmatter.title ?? project.slug;
      expect(screen.getAllByText(title).length).toBe(1);
    }
  });

  it('tracks project clicks as goatcounter events', async () => {
    window.goatcounter = { count };
    renderApp('/app/projects');
    const target = projects[0];
    const user = userEvent.setup();
    await user.click(
      screen.getByRole('link', {
        name: target.frontmatter.title ?? target.slug,
      }),
    );
    expect(count).toHaveBeenCalledWith({
      path: `gui:project:${target.slug}`,
      title: `gui:project:${target.slug}`,
      event: true,
    });
  });
});
