import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { commands, type ShellState } from '../commands/commands';
import { formatPath } from '../lib/fs';
import { complete, replaceLastToken } from '../commands/complete';
import { green, dimGray, cyan, red } from '../lib/colors';
import { trackEvent } from '../../analytics';
import styles from '../styles/Terminal.module.css';

const BACKSPACE = '';
const ENTER = '\r';
const TAB = '\t';
const ARROW_UP = '\x1b[A';
const ARROW_DOWN = '\x1b[B';

export function Terminal({ visible }: { visible: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const navigate = useNavigate();
  // react-router's useNavigate returns a new function whenever the location
  // changes, which would re-run the setup effect and reset the terminal if it
  // were a dependency. Hold it in a ref so the effect still runs exactly once.
  const navigateRef = useRef(navigate);

  useEffect(() => {
    if (!containerRef.current) return;

    const term = new XTerm({
      cursorBlink: true,
      fontFamily: 'Menlo, Consolas, monospace',
      fontSize: 20,
      theme: {
        background: '#030507',
        foreground: '#e0e0e0',
        green: '#5fd75f',
        cyan: '#56b6c2',
        red: '#e06c75',
        brightBlack: '#767676',
      },
    });
    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(containerRef.current);
    fitAddon.fit();
    term.focus();
    termRef.current = term;
    fitAddonRef.current = fitAddon;

    const handleResize = () => fitAddon.fit();
    window.addEventListener('resize', handleResize);

    const state: ShellState = { cwd: [] };
    const prompt = () =>
      `${green('guest')}${dimGray('@ronniechong')}:${cyan(formatPath(state.cwd))}$ `;

    let line = '';
    const writePrompt = () => term.write(`\r\n${prompt()}`);

    const setLine = (newLine: string) => {
      if (line.length > 0) term.write('\b \b'.repeat(line.length));
      term.write(newLine);
      line = newLine;
    };

    const history: string[] = [];
    let historyIndex = 0;

    const runCommand = async (input: string) => {
      const [name, ...args] = input.trim().split(/\s+/).filter(Boolean);
      if (!name) return;
      trackEvent(input.trim());
      const handler = commands[name];
      const output = handler
        ? await handler(args, state)
        : `command not found: ${name}. Type 'help' for a list of commands.`;
      if (state.pendingLink) {
        window.open(state.pendingLink, '_blank', 'noopener,noreferrer');
        state.pendingLink = undefined;
      }
      if (state.pendingNavigate) {
        navigateRef.current(state.pendingNavigate);
        state.pendingNavigate = undefined;
      }
      const isError = !handler || output.startsWith(`${name}: `);
      if (output) {
        output
          .split('\n')
          .forEach((outputLine) =>
            term.write(`\r\n${isError ? red(outputLine) : outputLine}`),
          );
      }
    };

    term.writeln(
      "Oh hi, internet dweller. Type 'help' to get started. If terminal commands give you hives, just type 'gui' for a UI 😛",
    );
    term.write(prompt());

    const disposable = term.onData((data) => {
      if (data === ENTER) {
        if (line.trim() && history[history.length - 1] !== line) {
          history.push(line);
        }
        historyIndex = history.length;
        const toRun = line;
        line = '';
        // Async so `stats` can fetch before printing; the prompt only
        // reappears once the command's output has been written.
        void runCommand(toRun).then(writePrompt);
      } else if (data === BACKSPACE) {
        if (line.length > 0) {
          line = line.slice(0, -1);
          term.write('\b \b');
        }
      } else if (data === TAB) {
        const candidates = complete(line, state);
        if (candidates.length === 1) {
          setLine(replaceLastToken(line, candidates[0]));
        } else if (candidates.length > 1) {
          term.write(`\r\n${candidates.join('  ')}`);
          writePrompt();
          term.write(line);
        }
      } else if (data === ARROW_UP) {
        if (historyIndex > 0) {
          historyIndex -= 1;
          setLine(history[historyIndex]);
        }
      } else if (data === ARROW_DOWN) {
        if (historyIndex < history.length - 1) {
          historyIndex += 1;
          setLine(history[historyIndex]);
        } else if (historyIndex < history.length) {
          historyIndex += 1;
          setLine('');
        }
      } else if (data.charCodeAt(0) >= 32) {
        line += data;
        term.write(data);
      }
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      disposable.dispose();
      term.dispose();
    };
  }, []);

  // The terminal stays mounted (hidden via CSS) while the GUI routes are
  // active, so its size goes stale and it loses focus. Re-fit and refocus
  // whenever it becomes visible again instead of on every render.
  useEffect(() => {
    if (visible) {
      fitAddonRef.current?.fit();
      termRef.current?.focus();
    }
  }, [visible]);

  return (
    <div className={styles.wrapper}>
      <div ref={containerRef} className={styles.terminal} />
    </div>
  );
}
