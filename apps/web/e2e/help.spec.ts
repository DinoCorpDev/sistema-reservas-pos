import { expect, test } from '@playwright/test';
import { pairPos, unlockPos } from './pos-helpers';

/**
 * Manuals per role (RNF-21): the till opens its role's manual in a new tab, in German; it
 * switches to Spanish and to another role, and a wrong address is a 404.
 */
test('the till opens the manual of its role, in German and in Spanish', async ({ page }) => {
  test.setTimeout(120_000);
  await pairPos(page, 'K1');
  await unlockPos(page, '4001');

  // The manual is in the person's menu (the avatar), with the shift, theme and language.
  await page.getByTestId('person-menu').click();
  const [manual] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByTestId('help-link').click(),
  ]);
  await expect(manual).toHaveURL(/\/help\/de\/(waiter|manager)$/);
  await expect(manual.getByTestId('manual')).toBeVisible();

  await manual.getByRole('link', { name: 'Küche' }).click();
  await expect(manual).toHaveURL(/\/help\/de\/kitchen$/);
  await expect(manual.getByRole('heading', { name: 'Küche: Bons am Küchenmonitor' })).toBeVisible();

  await manual.getByRole('link', { name: 'Español' }).click();
  await expect(manual).toHaveURL(/\/help\/es\/kitchen$/);
  await expect(
    manual.getByRole('heading', { name: 'Cocina: comandas en la pantalla' }),
  ).toBeVisible();

  const missing = await manual.goto('/help/fr/kitchen');
  expect(missing?.status()).toBe(404);
  await manual.close();
});

/**
 * The setup guide in pictures (DEC-062): in both languages every screenshot loads, each number
 * named in a sentence is drawn on its picture, and the whole text of a step opens on demand.
 */
for (const lang of ['de', 'es']) {
  test(`the setup guide shows its pictures in ${lang}`, async ({ page }) => {
    await page.goto(`/help/${lang}/setup`);
    await expect(page.getByTestId('guide-step')).toHaveCount(18);

    const pictures = page.getByTestId('guide-picture');
    const problems = await pictures.evaluateAll(async (items) => {
      const found: string[] = [];
      for (const item of items) {
        const image = item.querySelector('img');
        if (!image) continue;
        image.loading = 'eager';
        const name = image.getAttribute('src') ?? '';
        await image.decode().catch(() => found.push(`${name} does not load`));
        const drawn = [...item.querySelectorAll('[data-testid=guide-mark]')].map((mark) =>
          mark.textContent.trim(),
        );
        const named = new Set(
          [...(item.querySelector('p')?.querySelectorAll('[data-mark]') ?? [])].map((mark) =>
            mark.textContent.trim(),
          ),
        );
        if ([...named].sort().join() !== drawn.join()) {
          found.push(`${name}: the text names ${[...named].join()} and shows ${drawn.join()}`);
        }
      }
      return found;
    });
    expect(problems).toEqual([]);

    const step = page.locator('#step-9');
    const details = step.locator('details');
    await expect(details.getByRole('listitem').first()).toBeHidden();
    await details.locator('summary').click();
    await expect(details.getByRole('listitem').first()).toBeVisible();
  });
}
