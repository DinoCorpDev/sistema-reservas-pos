import { expect, test } from '@playwright/test';
import { issuePairingCode } from './pos-helpers';

/**
 * The QR of a device's pairing code opens `/pos?pair=<code>`: the tablet pairs at once, with
 * nothing to type, and the code leaves the address bar (DEC-059).
 */
test('a tablet pairs by scanning the QR of its code', async ({ page }) => {
  const code = await issuePairingCode('K1');
  await page.goto(`/pos?pair=${encodeURIComponent(code)}`);
  await expect(page.getByRole('heading', { name: 'PIN eingeben' })).toBeVisible({
    timeout: 30_000,
  });
  expect(new URL(page.url()).search).toBe('');
});
