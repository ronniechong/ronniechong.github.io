import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Terminal } from './terminal/components/Terminal';
import { GuiMenu } from './gui/components/GuiMenu/GuiMenu';
import { GuiPage } from './gui/components/GuiPage/GuiPage';
import { GuiProjects } from './gui/components/GuiProjects/GuiProjects';
import { Gui404 } from './gui/components/Gui404/Gui404';
import styles from './App.module.css';

function AppShell() {
  const { pathname } = useLocation();
  const showTerminal = pathname === '/';

  // Page-level scroll clipping (theme.css) only applies while the terminal
  // is the visible route — GUI routes need normal document scroll.
  useEffect(() => {
    document.documentElement.classList.toggle('terminal-route', showTerminal);
    document.body.classList.toggle('terminal-route', showTerminal);
  }, [showTerminal]);

  return (
    <>
      {/* Terminal stays mounted across GUI navigation (hidden via CSS, not
          unmounted) so its cwd/command history survive a round-trip to /app. */}
      <div
        className={showTerminal ? styles.terminalWrapper : undefined}
        style={{ display: showTerminal ? 'block' : 'none' }}
      >
        <Terminal visible={showTerminal} />
      </div>
      <Routes>
        <Route path="/" element={null} />
        <Route path="/app" element={<GuiMenu key={pathname} />} />
        <Route
          path="/app/about"
          element={<GuiPage key={pathname} slug="about" />}
        />
        <Route
          path="/app/resume"
          element={<GuiPage key={pathname} slug="resume" />}
        />
        <Route path="/app/projects" element={<GuiProjects key={pathname} />} />
        <Route path="*" element={<Gui404 key={pathname} />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
