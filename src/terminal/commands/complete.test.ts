import { describe, expect, it } from 'vitest';
import { complete, replaceLastToken } from './complete';
import type { ShellState } from './commands';
import { commands } from './commands';
import { projects } from '../data/content';

const rootState: ShellState = { cwd: [] };
const pagesState: ShellState = { cwd: ['pages'] };

describe('complete — command names', () => {
  it('completes an empty line to every command', () => {
    expect(complete('', rootState).sort()).toEqual(
      Object.keys(commands).sort(),
    );
  });

  it('completes a partial command name', () => {
    expect(complete('ca', rootState)).toEqual(['cat']);
    expect(complete('cle', rootState)).toEqual(['clear']);
  });

  it('returns every command sharing the prefix', () => {
    expect(complete('c', rootState).sort()).toEqual(
      ['cat', 'cd', 'clear', 'contact'].sort(),
    );
  });

  it('returns nothing for a prefix with no matches', () => {
    expect(complete('zzz', rootState)).toEqual([]);
  });
});

describe('complete — arguments', () => {
  it('completes directory names for path-aware commands', () => {
    expect(complete('ls ', rootState)).toEqual(['pages', 'projects']);
    expect(complete('cd p', rootState)).toEqual(['pages', 'projects']);
    expect(complete('cat p', rootState)).toEqual(['pages', 'projects']);
  });

  it('completes a partial file name including its dir prefix', () => {
    expect(complete('cat pages/ab', rootState)).toEqual(['pages/about.md']);
  });

  it('completes absolute paths', () => {
    expect(complete('cat /pages/ab', rootState)).toEqual(['/pages/about.md']);
  });

  it('completes against the cwd, not the root', () => {
    expect(complete('ls ab', pagesState)).toEqual(['about.md']);
  });

  it('resolves ".." segments', () => {
    expect(complete('cd ../', pagesState)).toEqual(['../pages', '../projects']);
  });

  it('returns nothing for a missing directory', () => {
    expect(complete('cd nope/', rootState)).toEqual([]);
    expect(complete('cat pages/nope/', rootState)).toEqual([]);
  });

  it('returns nothing for non-path-aware commands', () => {
    expect(complete('whoami ', rootState)).toEqual([]);
  });
});

describe('complete — open projects', () => {
  it('completes every project slug after "open "', () => {
    expect(complete('open ', rootState)).toEqual(projects.map((p) => p.slug));
  });

  it('completes a partial project slug', () => {
    expect(complete('open gen', rootState)).toEqual(['generative-art']);
  });
});

describe('replaceLastToken', () => {
  it('replaces the trailing token and appends a space', () => {
    expect(replaceLastToken('cd p', 'pages')).toBe('cd pages ');
  });

  it('replaces a single-token line entirely', () => {
    expect(replaceLastToken('cd', 'pages')).toBe('pages ');
  });

  it('appends after a trailing space or empty line', () => {
    expect(replaceLastToken('cd ', 'pages')).toBe('cd pages ');
    expect(replaceLastToken('', 'pages')).toBe('pages ');
  });
});
