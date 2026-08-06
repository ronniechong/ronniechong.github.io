import { describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { commands, type ShellState } from './commands';
import { server } from '../../mocks/server';
import { pages, projects } from '../data/content';

function freshState(): ShellState {
  return { cwd: [] };
}

describe('help', () => {
  it('lists every command with a description', () => {
    const output = commands.help([], freshState());
    for (const name of Object.keys(commands)) {
      expect(output).toContain(name);
    }
    expect(output).toContain('list available commands');
    expect(output).toContain('live commit/issue stats');
  });
});

describe('whoami', () => {
  it('returns the bio', () => {
    expect(commands.whoami([], freshState())).toContain('tech perp');
  });
});

describe('ls', () => {
  it('lists the root children', async () => {
    const output = await commands.ls([], freshState());
    expect(output.split('\n')).toEqual(['pages', 'projects']);
  });

  it('lists page files for a given directory', async () => {
    const output = await commands.ls(['pages'], freshState());
    expect(output.split('\n')).toEqual(pages.map((p) => `${p.slug}.md`));
  });

  it('lists project files for the cwd', async () => {
    const state = freshState();
    state.cwd = ['projects'];
    const output = await commands.ls([], state);
    expect(output.split('\n')).toEqual(projects.map((p) => `${p.slug}.md`));
  });

  it('prints just the file name when given a file path', () => {
    expect(commands.ls(['pages/about.md'], freshState())).toBe('about.md');
  });

  it('errors on a missing path', () => {
    expect(commands.ls(['nope'], freshState())).toBe(
      'ls: no such file or directory: nope',
    );
  });
});

describe('cd', () => {
  it('descends into a directory', () => {
    const state = freshState();
    expect(commands.cd(['pages'], state)).toBe('');
    expect(state.cwd).toEqual(['pages']);
  });

  it('returns to the root with no args', () => {
    const state = freshState();
    state.cwd = ['pages'];
    expect(commands.cd([], state)).toBe('');
    expect(state.cwd).toEqual([]);
  });

  it('errors on a missing directory', () => {
    const state = freshState();
    expect(commands.cd(['nope'], state)).toBe('cd: no such directory: nope');
    expect(state.cwd).toEqual([]);
  });

  it('errors when cd-ing into a file', () => {
    expect(commands.cd(['pages/about.md'], freshState())).toBe(
      'cd: not a directory: pages/about.md',
    );
  });
});

describe('cat', () => {
  it('prints rendered markdown for a file', () => {
    const state = freshState();
    state.cwd = ['pages'];
    const output = commands.cat(['about.md'], state);
    expect(output).toContain('\x1b[1mAbout Me\x1b[0m');
    expect(output).toContain('internet dweller');
  });

  it('supports absolute paths', () => {
    const output = commands.cat(['/pages/resume.md'], freshState());
    expect(output).toContain('Resume');
  });

  it('asks for a file name when missing', () => {
    expect(commands.cat([], freshState())).toBe(
      "cat: missing file name, e.g. 'cat about.md'",
    );
  });

  it('errors on a missing file', () => {
    expect(commands.cat(['nope.md'], freshState())).toBe(
      'cat: no such file: nope.md',
    );
  });

  it('errors when cat-ing a directory', () => {
    expect(commands.cat(['pages'], freshState())).toBe(
      'cat: is a directory: pages',
    );
  });
});

describe('open', () => {
  it('sets a pending external link and prints the project', () => {
    const target = projects.find((p) => p.frontmatter.link) ?? projects[0];
    const state = freshState();
    const output = commands.open([target.slug], state);
    expect(output).toContain(
      '\x1b[1m' + (target.frontmatter.title ?? target.slug) + '\x1b[0m',
    );
    expect(state.pendingLink).toBe(target.frontmatter.link);
  });

  it('asks for a project name when missing', () => {
    expect(commands.open([], freshState())).toBe(
      "open: missing project name, e.g. 'open generative-art'",
    );
  });

  it('errors on an unknown project', () => {
    const state = freshState();
    expect(commands.open(['nope'], state)).toBe('open: no such project: nope');
    expect(state.pendingLink).toBeUndefined();
  });
});

describe('gui', () => {
  it('requests a route change to /app', () => {
    const state = freshState();
    expect(commands.gui([], state)).toBe('');
    expect(state.pendingNavigate).toBe('/app');
  });
});

describe('contact', () => {
  it('points at the issues page', () => {
    expect(commands.contact([], freshState())).toContain(
      'https://github.com/ronniechong/ronniechong.github.io/issues/new',
    );
  });
});

describe('clear', () => {
  it('emits the ANSI clear + home sequence', () => {
    expect(commands.clear([], freshState())).toBe('\x1b[2J\x1b[3J\x1b[H');
  });
});

describe('stats', () => {
  it('renders live data served by MSW', async () => {
    const output = await commands.stats([], freshState());
    expect(output).toContain('Live stats as of');
    expect(output).toContain('Train Tracker');
    expect(output).toContain('42 commits');
    expect(output).toContain('3 open issues');
    expect(output).toContain('ronniechong/train-tracker');
  });

  it('reports when live data cannot be fetched', async () => {
    server.use(
      http.get('/data/live.json', () => HttpResponse.json({}, { status: 500 })),
    );
    const output = await commands.stats([], freshState());
    expect(output).toBe(
      "stats: live data isn't available right now (this only exists on the deployed site, generated by CI on every push). Try again after the next deploy.",
    );
  });
});
