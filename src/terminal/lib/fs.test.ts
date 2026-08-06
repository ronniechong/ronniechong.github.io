import { describe, expect, it } from 'vitest';
import { resolvePath, getNode, formatPath } from './fs';
import { pages, projects } from '../data/content';

describe('resolvePath', () => {
  it('resolves a plain name against the cwd', () => {
    expect(resolvePath(['pages'], 'about.md')).toEqual(['pages', 'about.md']);
  });

  it('resolves an absolute path from the root regardless of cwd', () => {
    expect(resolvePath(['projects'], '/pages/about.md')).toEqual([
      'pages',
      'about.md',
    ]);
  });

  it('treats the empty string as the cwd', () => {
    expect(resolvePath(['pages'], '')).toEqual(['pages']);
  });

  it('skips empty parts and "."', () => {
    expect(resolvePath([], './pages//about.md')).toEqual(['pages', 'about.md']);
  });

  it('pops one level per ".."', () => {
    expect(resolvePath(['pages', 'nested'], '../about.md')).toEqual([
      'pages',
      'about.md',
    ]);
    expect(resolvePath(['pages'], '../projects')).toEqual(['projects']);
  });

  it('does not climb above the root', () => {
    expect(resolvePath(['pages'], '../../../x')).toEqual(['x']);
  });

  it('starts from the cwd when no leading slash', () => {
    expect(resolvePath(['projects'], '..')).toEqual([]);
  });
});

describe('getNode', () => {
  it('returns the root for an empty path', () => {
    expect(getNode([])?.type).toBe('dir');
  });

  it('finds directories', () => {
    const pagesDir = getNode(['pages']);
    expect(pagesDir?.type).toBe('dir');
  });

  it('finds files and exposes the backing content entry', () => {
    const node = getNode(['pages', 'about.md']);
    expect(node?.type).toBe('file');
    if (node?.type === 'file') {
      expect(node.entry.slug).toBe('about');
    }
  });

  it('returns undefined for a missing node', () => {
    expect(getNode(['does-not-exist'])).toBeUndefined();
    expect(getNode(['pages', 'nope.md'])).toBeUndefined();
  });

  it('returns undefined when descending through a file', () => {
    expect(getNode(['pages', 'about.md', 'inner'])).toBeUndefined();
  });

  it('exposes every page and project slug as a .md file', () => {
    const pagesNode = getNode(['pages']);
    const pageNames =
      pagesNode?.type === 'dir' ? Object.keys(pagesNode.children) : [];
    expect(pageNames).toEqual(pages.map((p) => `${p.slug}.md`));

    const projectsNode = getNode(['projects']);
    const projectNames =
      projectsNode?.type === 'dir' ? Object.keys(projectsNode.children) : [];
    expect(projectNames).toEqual(projects.map((p) => `${p.slug}.md`));
  });
});

describe('formatPath', () => {
  it('renders the root as ~', () => {
    expect(formatPath([])).toBe('~');
  });

  it('joins nested parts under ~/', () => {
    expect(formatPath(['pages', 'about.md'])).toBe('~/pages/about.md');
  });
});
