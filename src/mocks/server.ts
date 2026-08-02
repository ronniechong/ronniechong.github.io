import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// Node-based request interceptor for Vitest. Real network calls fail loudly
// (onUnhandledRequest: 'error') so an unmocked request surfaces immediately.
export const server = setupServer(...handlers);
