import { describe, expect, it } from 'vitest';
import { getPage, getProject, notFound, pages, projects } from './content';

describe('pages collection', () => {
  it('loads the page files and parses frontmatter', () => {
    expect(pages.length).toBeGreaterThan(0);
    for (const page of pages) {
      expect(page.slug).toMatch(/^[a-z0-9-]+$/);
      expect(page.body.length).toBeGreaterThan(0);
    }
  });

  it('sorts pages alphabetically by slug', () => {
    const slugs = pages.map((p) => p.slug);
    expect(slugs).toEqual([...slugs].sort());
  });

  it('exposes known pages', () => {
    expect(pages.map((p) => p.slug)).toContain('about');
    expect(pages.map((p) => p.slug)).toContain('resume');
  });

  it('does not treat the 404 page as a browsable page', () => {
    expect(pages.some((p) => p.slug === '404')).toBe(false);
  });

  it('gets a page by slug', () => {
    const about = getPage('about');
    expect(about?.frontmatter.title).toBe('About Me');
    expect(about?.body).toContain('internet dweller');
  });

  it('returns undefined for an unknown slug', () => {
    expect(getPage('nope')).toBeUndefined();
  });
});

describe('projects collection', () => {
  it('loads project files', () => {
    expect(projects.length).toBeGreaterThan(0);
    for (const project of projects) {
      expect(project.slug).toMatch(/^[a-z0-9-]+$/);
      expect(project.body.length).toBeGreaterThan(0);
    }
  });

  it('sorts projects newest-first by the added date', () => {
    const dates = projects.map((p) => p.frontmatter.added ?? '');
    const sorted = [...dates].sort((a, b) => b.localeCompare(a));
    expect(dates).toEqual(sorted);
  });

  it('gets a project by slug', () => {
    const project = getProject('train-tracker');
    expect(project?.frontmatter.title).toBe('Train Tracker');
    expect(project?.frontmatter.link).toContain('train-tracker');
  });

  it('returns undefined for an unknown slug', () => {
    expect(getProject('nope')).toBeUndefined();
  });
});

describe('notFound page', () => {
  it('is a standalone entry with content', () => {
    expect(notFound.slug).toBe('404');
    expect(notFound.body.length).toBeGreaterThan(0);
    expect(notFound.body).toContain('You broke me');
  });
});
