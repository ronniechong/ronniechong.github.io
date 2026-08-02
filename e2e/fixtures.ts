import { test as testBase } from '@playwright/test';
import { defineNetworkFixture, type NetworkFixture } from '@msw/playwright';
import type { AnyHandler } from 'msw';
import { handlers } from '../src/mocks/handlers';

// Wire MSW into Playwright. The shared handlers (also used by Vitest's
// setupServer) become the default network contract, and `network.use()` lets
// individual tests override handlers — e.g. to simulate a live.json failure.
interface Fixtures {
  handlers: Array<AnyHandler>;
  network: NetworkFixture;
}

export const test = testBase.extend<Fixtures>({
  handlers: [handlers, { option: true }],
  network: [
    async ({ context, handlers }, use) => {
      const network = defineNetworkFixture({
        context,
        handlers,
        onUnhandledRequest: 'bypass',
        // MSW treats .json as a common asset and skips it by default; the
        // stats command's /data/live.json fetch must go through the handlers.
        skipAssetRequests: false,
      });
      await network.enable();
      await use(network);
      await network.disable();
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
