import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackEvent } from './analytics';

const count = vi.fn();

afterEach(() => {
  count.mockReset();
  delete window.goatcounter;
});

describe('trackEvent', () => {
  it('forwards the path as a goatcounter event', () => {
    window.goatcounter = { count };
    trackEvent('gui:menu:about');
    expect(count).toHaveBeenCalledWith({
      path: 'gui:menu:about',
      title: 'gui:menu:about',
      event: true,
    });
  });

  it('is a no-op when goatcounter is not installed', () => {
    expect(() => trackEvent('help')).not.toThrow();
  });
});
