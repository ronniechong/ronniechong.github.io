import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { GuiMenu } from '../gui/components/GuiMenu/GuiMenu';
import { GuiPage } from '../gui/components/GuiPage/GuiPage';
import { GuiProjects } from '../gui/components/GuiProjects/GuiProjects';
import { Gui404 } from '../gui/components/Gui404/Gui404';

// Mirrors the route table in App.tsx, swapped to MemoryRouter so component
// tests can drive navigation without a real browser. (The Terminal is left out
// on purpose: xterm.js needs a real browser DOM, so terminal behavior is
// covered by the Playwright specs instead.)
export function renderApp(route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route path="/" element={null} />
        <Route path="/app" element={<GuiMenu />} />
        <Route path="/app/about" element={<GuiPage slug="about" />} />
        <Route path="/app/resume" element={<GuiPage slug="resume" />} />
        <Route path="/app/projects" element={<GuiProjects />} />
        <Route path="*" element={<Gui404 />} />
      </Routes>
    </MemoryRouter>,
  );
}

export function renderWithRouter(ui: ReactElement, route = '/') {
  return render(<MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>);
}
