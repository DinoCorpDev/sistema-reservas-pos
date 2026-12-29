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
    await page.goto(`/help/${lang}/setup/all`);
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

/**
 * The guide one tap at a time (DEC-063): from the question to a lesson, going on both with the
 * button and with the thing the hand points at, back with the browser, and the tick at the end.
 */
test('the easy guide goes one tap at a time', async ({ page }) => {
  await page.goto('/help/es/setup');
  await expect(page.getByRole('heading', { name: '¿Qué quiere hacer?' })).toBeVisible();
  await page.getByRole('link', { name: 'Trabajar hoy' }).click();
  await page.getByRole('link', { name: 'Tomar un pedido' }).click();

  const say = page.getByTestId('easy-say');
  await expect(say).toContainText('Toque la mesa.');
  await page.getByTestId('easy-spot').click();
  await expect(say).toContainText('¿Cuántas personas son?');
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await expect(say).toContainText('Toque «Abrir».');
  await page.goBack();
  await expect(say).toContainText('¿Cuántas personas son?');

  const done = page.getByTestId('easy-done');
  for (let step = 2; step <= 7; step += 1) {
    await expect(say).toContainText(`${step} de 7`);
    await page.getByRole('button', { name: 'Siguiente' }).click();
  }
  await expect(done).toContainText('¡Listo!');
  // The next lesson starts at its first picture, and «back» returns to the end of this one.
  await page.getByRole('link', { name: 'Sigue: Cocinar' }).click();
  await expect(page.getByRole('heading', { name: 'Cocinar' })).toBeVisible();
  await expect(say).toContainText('1 de 3');
  await page.goBack();
  await expect(done).toContainText('¡Listo!');
  await page.getByRole('link', { name: 'Inicio' }).click();
  await expect(page.getByTestId('easy-seen')).toHaveCount(1);
});

for (const lang of ['de', 'es']) {
  test(`every lesson of the easy guide opens in ${lang}`, async ({ page }) => {
    test.setTimeout(120_000);
    // A small phone: the long German titles must fit too.
    await page.setViewportSize({ width: 360, height: 640 });
    const lessons = new Set<string>();
    for (const topic of ['day', 'problem', 'first']) {
      await page.goto(`/help/${lang}/setup/${topic}`);
      const links = await page
        .getByRole('listitem')
        .getByRole('link')
        .evaluateAll((items) => items.map((item) => item.getAttribute('href')!));
      links.forEach((link) => lessons.add(link));
    }
    expect(lessons.size).toBe(24);

    const problems: string[] = [];
    for (const lesson of lessons) {
      await page.goto(lesson);
      const next = page.getByRole('button', { name: lang === 'de' ? 'Weiter' : 'Siguiente' });
      const say = page.getByTestId('easy-say');
      const total = Number((await say.innerText()).match(/\d+ (?:de|von) (\d+)/)![1]);
      for (let step = 1; step <= total; step += 1) {
        await expect(say).toContainText(`${step} ${lang === 'de' ? 'von' : 'de'} ${total}`);
        problems.push(
          ...(await page.getByTestId('easy-player').evaluate(async (player, at) => {
            const found: string[] = [];
            const image = player.querySelector<HTMLImageElement>('img:not(.hidden)');
            if (image) {
              await image.decode().catch(() => found.push(`${at}: ${image.src} does not load`));
            } else if (!player.querySelector('svg[viewBox="0 0 320 240"]')) {
              found.push(`${at}: no picture`);
            }
            if (document.documentElement.scrollWidth > window.innerWidth) {
              found.push(`${at}: wider than the window`);
            }
            return found;
          }, `${lesson}#${step}`)),
        );
        await next.click();
      }
      await expect(page.getByTestId('easy-done')).toBeVisible();
    }
    expect(problems).toEqual([]);
  });
}
