import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEMO_BACKOFFICE_PASSWORD, DEMO_USERS } from '@pos/db/testing';
import { expect, type Page, test } from '@playwright/test';
import { SECTIONS } from '../src/components/backoffice/nav-items';
import { pairPos, unlockPos } from './pos-helpers';

/** The words of the backoffice menu, as the screens show them. */
const namesIn = (lang: string) =>
  JSON.parse(
    readFileSync(join(import.meta.dirname, '..', 'messages', lang, 'core.json'), 'utf8'),
  ) as Record<'nav' | 'navSection', Record<string, string>>;
const NAMES = { de: namesIn('de'), es: namesIn('es') };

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

  // The lessons in pictures of that job (DEC-065) need the internet, the manual does not.
  const lessons = manual.getByTestId('job-lessons');
  await expect(lessons).toBeVisible();
  await manual.context().setOffline(true);
  await expect(lessons).toBeHidden();
  await expect(manual.getByTestId('manual')).toBeVisible();
  await manual.context().setOffline(false);
  await expect(lessons).toBeVisible();
  // Setting up a restaurant has its own guide, which nobody who works here needs (DEC-065).
  await expect(manual.locator('a[href*="/setup"]')).toHaveCount(0);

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

  // First how to get there (DEC-064), which whoever is there already skips.
  const say = page.getByTestId('easy-say');
  const part = page.getByTestId('easy-part');
  await expect(say).toContainText('abra Zitas');
  await expect(part).toHaveText('Cómo llegar');
  await page.getByRole('button', { name: 'Ya estoy ahí' }).click();
  await expect(part).toHaveText('Qué hacer');
  await expect(say).toContainText('Toque la mesa.');
  await page.getByTestId('easy-spot').click();
  await expect(say).toContainText('¿Cuántas personas son?');
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await expect(say).toContainText('Toque «Abrir».');
  await page.goBack();
  await expect(say).toContainText('¿Cuántas personas son?');

  const done = page.getByTestId('easy-done');
  for (let step = 4; step <= 9; step += 1) {
    await expect(say).toContainText(`${step} de 9`);
    await page.getByRole('button', { name: 'Siguiente' }).click();
  }
  await expect(done).toContainText('¡Listo!');
  // The next lesson starts at its first picture, and «back» returns to the end of this one.
  await page.getByRole('link', { name: 'Sigue: Cocinar' }).click();
  await expect(page.getByRole('heading', { name: 'Cocinar' })).toBeVisible();
  await expect(say).toContainText('1 de 5');
  await page.goBack();
  await expect(done).toContainText('¡Listo!');
  await page.getByRole('link', { name: 'Inicio' }).click();
  await expect(page.getByTestId('easy-seen')).toHaveCount(1);
});

/**
 * «Where is everything?» (DEC-064): one way for every entry of the backoffice menu, with the name
 * and the address it has there, and from it to the lesson that explains the place.
 */
for (const lang of ['de', 'es'] as const) {
  test(`the easy guide shows the way to every place in ${lang}`, async ({ page }) => {
    const entries = SECTIONS.flatMap(({ items }) => items);
    await page.goto(`/help/${lang}/setup/where`);
    const tiles = page.getByRole('listitem').getByRole('link');
    await expect(tiles).toHaveText(entries.map(({ key }) => NAMES[lang].nav[key]!));
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(
      SECTIONS.map(({ key }) => NAMES[lang].navSection[key]!),
    );

    await page.goto(`/help/${lang}/setup/where-floor`);
    const next = page.getByRole('button', { name: lang === 'de' ? 'Weiter' : 'Siguiente' });
    const address = page.getByTestId('easy-address');
    await expect(address).toHaveText(/\/$/);
    for (let step = 1; step < 5; step += 1) await next.click();
    await expect(address).toHaveText(/\/backoffice\/floor$/);
    const open = page.getByRole('link', {
      name: lang === 'de' ? 'Diese Seite öffnen' : 'Abrir esta página',
    });
    await expect(open).toHaveAttribute('href', '/backoffice/floor');
    await next.click();
    await page
      .getByRole('link', { name: lang === 'de' ? 'Tische anlegen' : 'Crear las mesas' })
      .click();
    await expect(page).toHaveURL(new RegExp(`/help/${lang}/setup/tables$`));
  });
}

/**
 * The backoffice's own help (DEC-065): the four jobs from the menu, the lessons of one, and a
 * lesson that starts inside the backoffice, not at the sign-in.
 */
test('the backoffice helps with the four jobs', async ({ page }) => {
  await page.goto('/login');
  const admin = DEMO_USERS.find((user) => user.email?.startsWith('admin@'))!;
  await page.locator('#email').fill(admin.email!);
  await page.locator('#password').fill(DEMO_BACKOFFICE_PASSWORD);
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click();
  await expect(page).toHaveURL(/\/backoffice$/);

  await page.locator('aside').getByRole('link', { name: 'Hilfe', exact: true }).click();
  await expect(page).toHaveURL(/\/backoffice\/help$/);
  const jobs = page.getByTestId('job-choices').getByRole('link');
  await expect(jobs).toHaveCount(4);
  await page.getByRole('link', { name: 'Español' }).click();
  await expect(jobs).toHaveText([/Backoffice/, /Caja/, /Mesero/, /Cocina/]);

  await jobs.first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Backoffice' })).toBeVisible();
  // Only what a restaurant that already runs needs: nothing about setting one up.
  const lessons = page.getByTestId('job-lessons');
  await expect(lessons.getByRole('link')).toHaveCount(21);
  await expect(lessons).not.toContainText(/Crear|UID|DINOLABS/);
  await expect(page.locator('a[href*="/setup"]')).toHaveCount(0);
  await page.getByRole('link', { name: 'Cambiar un precio' }).click();
  const say = page.getByTestId('easy-say');
  await expect(say).toContainText('A la izquierda está el menú');
  await expect(say).not.toContainText('contraseña');
  await expect(page.locator('aside')).toHaveCount(0);

  await page.getByRole('link', { name: 'Inicio' }).click();
  await expect(page).toHaveURL(/\/backoffice\/help\/owner\?lang=es$/);
  // Every place, and from one of them to the lesson that explains it, all in the backoffice.
  await page.getByRole('link', { name: '¿Dónde está cada cosa?' }).click();
  await page.getByRole('link', { name: 'Áreas y mesas', exact: true }).click();
  await expect(page).toHaveURL(/\/backoffice\/help\/where\/where-floor\?lang=es$/);
  const next = page.getByRole('button', { name: 'Siguiente' });
  const done = page.getByTestId('easy-done');
  while (!(await done.isVisible())) await next.click();
  await page.getByRole('link', { name: 'Agregar áreas y mesas' }).click();
  await expect(page).toHaveURL(/\/backoffice\/help\/owner\/tables\?lang=es$/);

  for (const missing of ['kitchen/price', 'owner/till', 'owner/data']) {
    expect((await page.goto(`/backoffice/help/${missing}`))?.status(), missing).toBe(404);
  }
  // The overview of a restaurant that is not open yet sends to this help too.
  await page.goto('/backoffice');
  await expect(page.locator('a[href*="/setup"]')).toHaveCount(0);
});

for (const lang of ['de', 'es']) {
  test(`every lesson of the easy guide opens in ${lang}`, async ({ page, context }) => {
    test.setTimeout(360_000);
    // A small phone: the long German titles must fit too.
    const phone = { width: 360, height: 640 };
    await page.setViewportSize(phone);
    const linksOf = async (path: string) => {
      await page.goto(`/help/${lang}/${path}`);
      return page
        .getByRole('listitem')
        .getByRole('link')
        .evaluateAll((items) => items.map((item) => item.getAttribute('href')!));
    };
    const lessons = new Set<string>();
    for (const topic of ['day', 'problem', 'first', 'where']) {
      (await linksOf(`setup/${topic}`)).forEach((link) => lessons.add(link));
    }
    expect(lessons.size).toBe(48);
    // The lists of the four jobs (DEC-065): what they share with the topics opens there too.
    const idOf = (link: string) => link.split('/').at(-1)!;
    const known = new Set([...lessons].map(idOf));
    for (const job of ['owner', 'manager', 'waiter', 'kitchen']) {
      for (const link of await linksOf(job)) {
        if (known.has(idOf(link)) || idOf(link) === 'where') {
          expect((await page.request.get(link)).status(), link).toBe(200);
        } else {
          known.add(idOf(link));
          lessons.add(link);
        }
      }
    }
    expect(lessons.size).toBe(75);
    // The way to every place, also from the manual of the backoffice.
    expect(await linksOf('owner/where')).toHaveLength(22);
    const place = await page.request.get(`/help/${lang}/owner/where-floor`);
    expect(place.status()).toBe(200);

    const problems: string[] = [];
    const walk = async (page: Page, lesson: string) => {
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
    };
    // Four tabs share the lessons: one after another they take over a minute.
    const waiting = [...lessons];
    await Promise.all(
      [1, 2, 3, 4].map(async () => {
        const tab = await context.newPage();
        await tab.setViewportSize(phone);
        for (let lesson = waiting.shift(); lesson; lesson = waiting.shift()) {
          await walk(tab, lesson);
        }
        await tab.close();
      }),
    );
    expect(problems).toEqual([]);
  });
}
