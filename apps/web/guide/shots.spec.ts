import { DEMO_SUPPORT_STAFF } from '@pos/db/testing';
import { type Browser, expect, type Locator, type Page, test } from '@playwright/test';
import {
  fillRestaurant,
  GUIDE_OWNER_PASSWORD,
  GUIDE_PINS,
  pairingCodeFor,
  RESTAURANTS,
} from './restaurant';
import { type GuideLanguage, ShotBook, stampExample, wordsIn } from './shot-kit';

/**
 * Plays the whole guide on the real screens, from creating the restaurant to the day's Z, and
 * takes its pictures (DEC-062). Run it again when a screen changes: `pnpm guide:shots`.
 */
const DESK = { width: 1120, height: 1060 };
/** Tables show their row of buttons without scrolling sideways. */
const WIDE = { width: 1440, height: 1060 };
const PHONE = { width: 390, height: 780 };
/** A laptop, for the pictures of the whole screen: how to get to a place (DEC-064). */
const SCREEN = { width: 1280, height: 800 };

/** Every place of the backoffice: its entry in the menu, in German, and its address. */
const PLACES = {
  overview: ['Übersicht', '/backoffice'],
  cash: ['Kasse', '/backoffice/cash'],
  reports: ['Berichte', '/backoffice/reports'],
  time: ['Arbeitszeit', '/backoffice/time'],
  location: ['Standort', '/backoffice/location'],
  floor: ['Bereiche & Tische', '/backoffice/floor'],
  devices: ['Geräte & Stationen', '/backoffice/devices'],
  users: ['Mitarbeitende', '/backoffice/users'],
  products: ['Speisekarte', '/backoffice/catalog'],
  categories: ['Kategorien', '/backoffice/catalog/categories'],
  modifiers: ['Zusatzoptionen', '/backoffice/catalog/modifiers'],
  tax: ['MWST', '/backoffice/tax'],
  inventory: ['Inventar', '/backoffice/inventory'],
  customers: ['Gäste', '/backoffice/customers'],
  audit: ['Protokoll', '/backoffice/audit'],
  syncConflicts: ['Konflikte', '/backoffice/sync-conflicts'],
  supportAccess: ['Support-Zugang', '/backoffice/settings/support'],
  apiKeys: ['API-Schlüssel', '/backoffice/settings/api-keys'],
  brand: ['Marke', '/backoffice/settings/brand'],
  plan: ['Mein Plan', '/backoffice/plan'],
  account: ['Mein Konto', '/backoffice/account'],
  help: ['Hilfe', '/backoffice/help'],
} as const;
type Place = keyof typeof PLACES;
/** What a laptop shows of the menu without scrolling it; the rest is further down. */
const MENU_TOP: Place[] = [
  'overview',
  'cash',
  'reports',
  'time',
  'location',
  'floor',
  'devices',
  'users',
  'products',
  'categories',
  'modifiers',
  'tax',
  'inventory',
];
const MENU_DOWN = (Object.keys(PLACES) as Place[]).filter((place) => !MENU_TOP.includes(place));

async function newPage(browser: Browser, lang: GuideLanguage, viewport = DESK): Promise<Page> {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    locale: lang === 'de' ? 'de-CH' : 'es-ES',
    timezoneId: 'Europe/Zurich',
    colorScheme: 'light',
    hasTouch: viewport === PHONE,
  });
  await context.addCookies([
    { name: 'NEXT_LOCALE', value: lang, url: test.info().project.use.baseURL! },
  ]);
  return context.newPage();
}

for (const lang of ['es', 'de'] as const) {
  test(`the guide in ${lang}`, async ({ browser }) => {
    const w = wordsIn(lang);
    const book = new ShotBook(lang);
    const it = RESTAURANTS[lang];
    const desk = await newPage(browser, lang);
    const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
    const dialog = desk.getByRole('dialog');

    // ── 0. The support console creates the restaurant ─────────────────────
    await desk.goto('/support/login');
    await desk.locator('#email').fill(DEMO_SUPPORT_STAFF.email);
    await desk.locator('#password').fill(DEMO_SUPPORT_STAFF.password);
    await button(desk, w('Anmelden', 'auth.')).click();
    await expect(desk).toHaveURL(/\/support$/);
    const newRestaurant = button(desk, w('Neues Restaurant'));
    await book.take(desk, 'console-new', [newRestaurant], {
      around: desk.getByRole('main'),
      margin: 0,
      tall: 420,
    });
    await newRestaurant.click();
    const next = dialog.getByRole('button', { name: w('Weiter', 'onboarding.') });
    await dialog.locator('#ob-org-name').fill(it.name);
    await dialog.locator('#ob-org-legal').fill(it.legalName);
    await book.take(desk, 'console-organization', [dialog.locator('#ob-org-name'), next], {
      around: dialog,
    });
    await next.click();
    await dialog.locator('#ob-loc-street').fill('Seestrasse 12');
    await dialog.locator('#ob-loc-postal').fill('8002');
    await dialog.locator('#ob-loc-city').fill('Zürich');
    await dialog.locator('#ob-loc-canton').fill('ZH');
    await dialog.getByRole('checkbox', { name: w('Französisch', 'languages.') }).check();
    await book.take(desk, 'console-location', [dialog.locator('#ob-loc-street'), next], {
      around: dialog,
    });
    await next.click();
    await dialog.locator('#ob-owner-name').fill(it.owner.name);
    await dialog.locator('#ob-owner-email').fill(it.owner.email);
    await dialog.locator('#ob-owner-language').click();
    await desk
      .getByRole('option', { name: w(lang === 'es' ? 'Spanisch' : 'Deutsch', 'languages.') })
      .click();
    await book.take(desk, 'console-owner', [dialog.locator('#ob-owner-email'), next], {
      around: dialog,
    });
    await next.click();
    await dialog.getByRole('button', { name: w('Restaurant anlegen', 'onboarding.') }).click();
    const secret = dialog.locator('code').first();
    await expect(secret).toBeVisible();
    const temporaryPassword = (await secret.innerText()).trim();
    await book.take(
      desk,
      'console-password',
      [secret, dialog.getByRole('button', { name: w('Passwort kopieren', 'onboarding.') })],
      { around: dialog },
    );
    await desk.context().clearCookies();
    await desk.context().close();

    // ── 2. The owner signs in and chooses a password ──────────────────────
    const office = await newPage(browser, lang);
    const officeDialog = office.getByRole('dialog');
    const save = officeDialog.getByRole('button', { name: w('Speichern', 'common.'), exact: true });
    const choose = async (trigger: string, option: string) => {
      await office.locator(trigger).click();
      await office.getByRole('option', { name: option, exact: true }).click();
    };
    const saved = async () => {
      await save.click();
      await expect(officeDialog).toBeHidden();
    };
    await office.setViewportSize(SCREEN);
    await office.goto('/');
    await book.take(office, 'front', [office.getByTestId('start-backoffice')]);
    await office.setViewportSize(DESK);
    await office.goto('/login');
    const email = office.locator('#email');
    const password = office.locator('#password');
    await email.fill(it.owner.email);
    await password.fill(temporaryPassword);
    const signIn = button(office, w('Anmelden', 'auth.'));
    await book.take(office, 'login', [email, password, signIn], {
      around: [
        office.locator('form').first(),
        office.getByRole('heading', { name: w('Anmelden', 'auth.title') }),
      ],
      margin: 28,
    });
    await signIn.click();
    await expect(office).toHaveURL(/\/backoffice\/password$/);
    await office.locator('#pw-current').fill(temporaryPassword);
    const newPassword = office.locator('#pw-new');
    const repeat = office.locator('#pw-confirm');
    await newPassword.fill(GUIDE_OWNER_PASSWORD);
    await repeat.fill(GUIDE_OWNER_PASSWORD);
    const change = button(office, w('Passwort ändern'));
    await book.take(office, 'password', [newPassword, repeat, change], {
      around: office.locator('form').first().locator('xpath=../..'),
      margin: 8,
    });
    await change.click();
    await expect(office).toHaveURL(/\/backoffice$/);
    const goTo = office.getByRole('link', { name: w('Öffnen', 'checklist.'), exact: true });
    await expect(goTo.first()).toBeVisible();
    await book.take(office, 'checklist', [goTo.first()], {
      around: office.locator('[data-testid^="check-"]').first().locator('xpath=ancestor::ul/../..'),
      margin: 12,
      tall: 500,
    });

    // How to get everywhere (DEC-064): the whole screen with its menu, on a computer and on a
    // phone, and what each place looks like on arrival.
    const linkOf = (page: Page, place: Place) =>
      page.locator('aside').getByRole('link', { name: w(PLACES[place][0], 'nav.'), exact: true });
    const sidebar = office.locator('aside');
    const inMenu = (places: Place[]) =>
      Object.fromEntries(places.map((place) => [place, linkOf(office, place)]));
    const group = (index: number) => sidebar.locator('nav > div').nth(index);
    await office.setViewportSize(SCREEN);
    // From the top of the page, as one arrives.
    await office.evaluate(() => window.scrollTo(0, 0));
    await book.take(office, 'office', [sidebar], {
      also: {
        ...inMenu(MENU_TOP),
        'group-operation': group(0),
        'group-location': group(1),
        'group-menu': group(2),
      },
    });
    await sidebar.evaluate((element) => element.scrollTo(0, element.scrollHeight));
    await book.take(office, 'office-down', [sidebar], {
      also: { ...inMenu(MENU_DOWN), 'group-control': group(3), 'group-settings': group(4) },
    });
    await office.setViewportSize(PHONE);
    await office.evaluate(() => window.scrollTo(0, 0));
    const menuButton = button(office, w('Menü', 'nav.'));
    await book.take(office, 'office-phone', [menuButton]);
    await menuButton.click();
    await book.take(office, 'office-phone-menu', [
      officeDialog.getByRole('link', { name: w('Bereiche & Tische', 'nav.'), exact: true }),
    ]);
    await office.keyboard.press('Escape');
    await office.setViewportSize(DESK);

    /** The place as one finds it: the whole screen, its title and, by name, what to use there. */
    const arrive = async (
      page: Page,
      place: Place,
      also: (page: Page) => Record<string, Locator>,
    ) => {
      await page.setViewportSize(SCREEN);
      const [, path] = PLACES[place];
      await page.goto(path);
      const title = page.getByRole('heading', { level: 1 }).first();
      await expect(title).toBeVisible();
      await linkOf(page, place).scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      await book.take(page, `at-${place}`, [title], { also: also(page) });
    };
    const useThere: Partial<Record<Place, (page: Page) => Record<string, Locator>>> = {
      modifiers: (page) => ({ main: button(page, w('Neue Gruppe', 'modifiers.')) }),
      inventory: (page) => ({ main: button(page, w('Neue Rohware', 'inventory.new')).first() }),
      customers: (page) => ({ main: button(page, w('Neuer Gast')) }),
      brand: (page) => ({ colors: page.getByTestId('brand-own-colors') }),
      plan: (page) => ({ main: button(page, w('Übungsbetrieb erstellen')) }),
      reports: (page) => ({
        main: page.getByRole('main').getByRole('navigation').first(),
        today: page.getByRole('link', { name: w('Heute', 'reports.period.'), exact: true }),
        total: page.getByTestId('report-sales-total'),
      }),
      time: (page) => ({
        month: page.getByRole('link', { name: w('Dieser Monat', 'reports.period.'), exact: true }),
        export: page.getByRole('link', { name: w('CSV exportieren', 'time.') }),
      }),
      help: (page) => ({ main: page.getByTestId('job-choices') }),
    };
    // With the day's numbers they say more: these are taken once the day is closed.
    const LATER: Place[] = ['cash', 'reports', 'time', 'audit'];
    const arriveAt = async (places: Place[]) => {
      const queue = [...places];
      await Promise.all(
        [1, 2, 3].map(async () => {
          const page = await office.context().newPage();
          for (let place = queue.shift(); place; place = queue.shift()) {
            await arrive(page, place, useThere[place] ?? (() => ({})));
          }
          await page.close();
        }),
      );
    };
    await arriveAt((Object.keys(PLACES) as Place[]).filter((place) => !LATER.includes(place)));

    // The restaurant's own colours and logo.
    await office.goto(PLACES.brand[1]);
    await office.getByTestId('brand-own-colors').click();
    const mainColour = office.locator('input[type=color]').first();
    await book.take(office, 'brand-colors', [mainColour], {
      around: mainColour.locator('xpath=ancestor::*[.//button[@role="switch"]][1]'),
    });
    const upload = button(office, w('Logo hochladen')).first();
    const saveBrand = office.getByTestId('brand-save');
    await book.take(office, 'brand-logo', [upload, saveBrand], {
      around: [office.getByText(w('Für helle Flächen'), { exact: true }), saveBrand],
      margin: [70, 28],
    });

    /** The button at the top of a page that starts something new. */
    const pageButton = async (id: string, mark: Locator, tall = 420) =>
      book.take(office, id, [mark], { around: office.getByRole('main'), margin: 0, tall });

    // ── 3. The location ───────────────────────────────────────────────────
    await office.goto('/backoffice/location');
    const form = office.locator('form').first();
    await form.locator('#loc-vatUid').fill('CHE-109.322.551');
    const saveLocation = form.getByRole('button', { name: w('Speichern', 'common.') });
    await book.take(office, 'location', [form.locator('#loc-name'), form.locator('#loc-vatUid')], {
      around: form,
      tall: 560,
    });
    await book.take(office, 'location-save', [saveLocation], {
      around: saveLocation.locator('xpath=..'),
      margin: [140, 16],
    });
    await saveLocation.click();
    await expect(
      office.getByText(w('Gespeichert', 'common.'), { exact: true }).first(),
    ).toBeVisible();

    const cashField = office
      .getByText(w('Bargeld kassieren'), { exact: true })
      .locator('xpath=ancestor::*[.//button[@role="combobox"]][1]');
    await book.take(office, 'cash-setting', [cashField.getByRole('combobox')], {
      around: [cashField, office.getByText(w('Betriebsregeln', 'location.'), { exact: true })],
      margin: 24,
    });

    // ── 4. Areas and tables ───────────────────────────────────────────────
    await office.goto('/backoffice/floor');
    await pageButton('new-area', button(office, w('Neuer Bereich')));
    await button(office, w('Neuer Bereich')).click();
    const areaName = officeDialog.getByLabel(w('Name', 'common.'), { exact: true });
    await areaName.fill(it.rooms[0]);
    await book.take(office, 'area', [areaName, save], { around: officeDialog });
    await saved();
    await pageButton('new-table', button(office, w('Neuer Tisch')), 580);
    await button(office, w('Neuer Tisch')).click();
    const tableName = officeDialog.locator('#table-label');
    await tableName.fill('1');
    await book.take(office, 'table', [tableName, officeDialog.locator('#table-capacity'), save], {
      around: officeDialog,
    });
    await saved();

    // ── 5. The kitchen station ────────────────────────────────────────────
    await office.goto('/backoffice/devices');
    await pageButton(
      'stations-tab',
      office.getByRole('tab', { name: w('Küchenstationen', 'devices.') }),
    );
    await office.goto('/backoffice/devices?tab=stations');
    await pageButton('new-station', button(office, w('Neue Station')));
    await button(office, w('Neue Station')).click();
    await officeDialog.locator('#station-name').fill(it.kitchen);
    await book.take(office, 'station', [officeDialog.locator('#station-name'), save], {
      around: officeDialog,
    });
    await saved();

    // ── 6. The menu ───────────────────────────────────────────────────────
    await office.goto('/backoffice/catalog/categories');
    await pageButton('new-category', button(office, w('Neue Kategorie')));
    await button(office, w('Neue Kategorie')).click();
    await officeDialog.locator('#category-name').fill(it.menu[0]!.category);
    await book.take(office, 'category', [officeDialog.locator('#category-name'), save], {
      around: officeDialog,
    });
    await saved();
    await office.goto('/backoffice/catalog');
    await pageButton('new-dish', button(office, w('Neues Gericht')).first());
    await button(office, w('Neues Gericht')).first().click();
    const dish = it.menu[0]!.dishes[0]!;
    await officeDialog.locator('#new-product-name').fill(dish.name);
    await officeDialog.locator('#new-product-price').fill((dish.price / 100).toFixed(2));
    await officeDialog.locator('#new-product-price').blur();
    const create = officeDialog.getByRole('button', { name: w('Erstellen', 'common.') });
    await book.take(
      office,
      'dish',
      [
        officeDialog.locator('#new-product-name'),
        officeDialog.locator('#new-product-price'),
        create,
      ],
      {
        around: officeDialog,
        also: {
          group: officeDialog.getByRole('combobox').nth(0),
          tax: officeDialog.getByRole('combobox').nth(1),
        },
      },
    );
    await create.click();
    await expect(office).toHaveURL(/\/catalog\/products\/[0-9a-f-]{36}/);
    const panel = office.getByRole('tabpanel');
    const tab = (name: string) => office.getByRole('tab', { name: new RegExp(name) });
    const stationsTab = tab(w('Stationen', 'productEditor.'));
    await stationsTab.click();
    const kitchenBox = panel.getByRole('checkbox', { name: it.kitchen });
    await kitchenBox.check();
    const saveTab = panel.getByRole('button', { name: w('Speichern', 'common.') }).first();
    // The row of tabs scrolls sideways: bring the tab back before the picture.
    await stationsTab.evaluate((element) =>
      element.scrollIntoView({ inline: 'center', block: 'nearest' }),
    );
    await book.take(office, 'dish-station', [stationsTab, kitchenBox, saveTab], {
      around: [office.getByRole('tablist').first(), panel],
      margin: 12,
    });
    await saveTab.click();
    await expect(
      office.getByText(w('Gespeichert', 'common.'), { exact: true }).first(),
    ).toBeVisible();
    const allergensTab = tab(w('Allergene & Herkunft'));
    await allergensTab.evaluate((element) =>
      element.scrollIntoView({ inline: 'center', block: 'nearest' }),
    );
    await book.take(office, 'allergens-tab', [allergensTab], {
      around: [office.getByRole('tablist').first(), panel],
      margin: 12,
    });
    await allergensTab.click();
    const reviewed = panel.getByRole('checkbox', { name: w('Allergene geprüft und vollständig') });
    await reviewed.check();
    await reviewed.scrollIntoViewIfNeeded();
    await book.take(office, 'dish-allergens', [reviewed], {
      around: reviewed.locator('xpath=..'),
      margin: [150, 16],
    });
    const saveAllergens = panel.getByRole('button', { name: w('Speichern', 'common.') }).first();
    await book.take(office, 'allergens-save', [saveAllergens], {
      around: saveAllergens.locator('xpath=..'),
      margin: [140, 16],
    });
    await saveAllergens.click();

    // ── 7. The staff ──────────────────────────────────────────────────────
    await office.goto('/backoffice/users');
    await pageButton('new-person', button(office, w('Neue Person')));
    await button(office, w('Neue Person')).click();
    await officeDialog.locator('#user-name').fill(it.staff.waiter);
    await officeDialog.locator('#user-pin').fill(GUIDE_PINS.waiter);
    await choose('#user-language', w(lang === 'es' ? 'Spanisch' : 'Deutsch', 'languages.'));
    const role = officeDialog.getByRole('checkbox', { name: w('Service', 'roles.'), exact: true });
    await role.check();
    await officeDialog.locator('#user-name').scrollIntoViewIfNeeded();
    await book.take(
      office,
      'person',
      [officeDialog.locator('#user-name'), officeDialog.locator('#user-pin'), role, create],
      { around: officeDialog },
    );
    await create.click();
    await expect(officeDialog).toBeHidden();
    const ownRow = office.getByRole('row').filter({ hasText: it.owner.name });
    const ownPin = ownRow.getByRole('button', { name: w('PIN setzen') });
    await office.setViewportSize(WIDE);
    await book.take(office, 'own-pin', [ownPin], {
      around: ownRow.locator('xpath=ancestor::table'),
    });

    await office.setViewportSize(DESK);

    // ── 8. The devices ────────────────────────────────────────────────────
    await office.goto('/backoffice/devices?tab=terminals');
    await pageButton('new-device', button(office, w('Neues Gerät')));
    const devicePrefix = officeDialog.locator('#terminal-prefix');
    const device = async (name: string, prefix: string, type?: string, station?: string) => {
      await button(office, w('Neues Gerät')).click();
      await officeDialog.locator('#terminal-name').fill(name);
      if (type) await choose('#terminal-type', type);
      if (station) await choose('#terminal-station', station);
      await devicePrefix.fill(prefix);
    };
    await device(it.till, 'K1');
    await book.take(
      office,
      'device-till',
      [officeDialog.locator('#terminal-name'), officeDialog.locator('#terminal-type'), save],
      { around: officeDialog, also: { prefix: devicePrefix } },
    );
    await saved();
    await device(it.kitchen, 'KD1', w('Küchenbildschirm (KDS)', 'terminals.'), it.kitchen);
    await book.take(
      office,
      'device-kitchen',
      [officeDialog.locator('#terminal-type'), officeDialog.locator('#terminal-station'), save],
      {
        around: officeDialog,
        also: { name: officeDialog.locator('#terminal-name'), prefix: devicePrefix },
      },
    );
    await saved();

    await fillRestaurant(lang);

    // The plan of the room, now with its tables.
    await office.goto('/backoffice/floor');
    await office
      .getByRole('link', { name: w('Tischplan', 'floor.') })
      .first()
      .click();
    const plan = office.getByTestId('floor-canvas');
    await expect(plan).toBeVisible();
    await office.waitForTimeout(800);
    // Move a table, so the plan has something to save.
    const moved = office.getByTestId('plan-table-2');
    const from = (await moved.boundingBox())!;
    await office.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await office.mouse.down();
    await office.mouse.move(from.x + from.width / 2, from.y + from.height * 1.5, { steps: 8 });
    await office.mouse.up();
    const savePlan = office.getByRole('button', { name: w('Plan speichern') });
    await book.take(office, 'floor-plan', [moved, savePlan], {
      around: office.getByRole('main'),
      margin: 0,
      tall: 700,
    });

    // ── 9. Pairing: the code in the backoffice ────────────────────────────
    await office.goto('/backoffice/devices?tab=terminals');
    await office.setViewportSize(WIDE);
    const row = office.getByRole('row').filter({ hasText: it.till });
    const pair = row.getByRole('button', { name: w('Kopplungscode erzeugen'), exact: true });
    await book.take(office, 'devices', [pair], {
      around: row.locator('xpath=ancestor::table'),
      tall: 420,
    });
    await office.setViewportSize(DESK);
    await pair.click();
    const code = officeDialog.getByTestId('pairing-code');
    await expect(code).toBeVisible();
    const qr = officeDialog.locator('svg[role=img]');
    await stampExample(qr, it.example);
    await book.take(office, 'pairing-code', [qr, code], { around: officeDialog });
    await officeDialog.getByRole('button', { name: w('Fertig', 'terminals.') }).click();

    // ── 10. Practice ──────────────────────────────────────────────────────
    await office.goto('/backoffice/plan');
    const training = office.getByTestId('training-card');
    const createTraining = training.getByRole('button');
    await training.scrollIntoViewIfNeeded();
    await book.take(office, 'practice', [createTraining], { around: training });
    await createTraining.click();
    const practiceRow = training.getByTestId('training-terminal').filter({ hasText: it.till });
    await expect(practiceRow).toBeVisible({ timeout: 60_000 });
    const practicePair = practiceRow.getByRole('button');
    const renew = training.getByRole('button').last();
    await book.take(office, 'practice-devices', [practicePair, renew], { around: training });
    await practicePair.click();
    await expect(code).toBeVisible();
    const practiceCode = (await code.innerText()).trim();

    // ── The till on a phone ───────────────────────────────────────────────
    const unlock = async (page: Page, pin: string) => {
      const keypad = page.getByRole('group', { name: w('Zifferntastatur') }).last();
      for (const digit of pin)
        await keypad.getByRole('button', { name: digit, exact: true }).click();
      await button(page, w('Entsperren')).click();
      await expect(page.getByTestId('person-menu')).toBeVisible();
    };
    const pairWith = async (page: Page, app: 'pos' | 'kds', value: string) => {
      await page.goto(`/${app}`);
      const field = page.getByLabel(w('Kopplungscode', 'pos.pairing.'));
      await field.fill(value);
      const go = button(page, w('Koppeln', 'pos.pairing.'));
      await go.click();
      // Afterwards the PIN screen speaks the location's language, until someone picks another one.
      const globe = page.getByTestId('language-menu');
      await expect(page.getByTestId('pin-dots')).toBeVisible({ timeout: 40_000 });
      if (app === 'pos' && !(await page.getByTestId('training-band').isVisible())) {
        await book.take(page, 'pin-language', [globe]);
      }
      await globe.click();
      await page
        .getByRole('menuitemradio', { name: lang === 'es' ? 'Español' : 'Deutsch', exact: true })
        .click();
      await expect(
        page.getByRole('heading', { name: w('PIN eingeben', 'pos.pin.') }),
      ).toBeVisible();
    };

    const practice = await newPage(browser, lang, PHONE);
    await practice.goto('/');
    await book.take(practice, 'front-phone', [
      practice.getByTestId('start-pos'),
      practice.getByTestId('start-kds'),
    ]);
    await practice.goto('/pos');
    const codeField = practice.getByLabel(w('Kopplungscode', 'pos.pairing.'));
    await codeField.fill('ABCD-2345');
    await book.take(practice, 'phone-code', [
      codeField,
      button(practice, w('Koppeln', 'pos.pairing.')),
    ]);
    await pairWith(practice, 'pos', practiceCode);
    await unlock(practice, GUIDE_PINS.waiter);
    await expect(practice.getByTestId('table-1')).toBeVisible();
    await practice.waitForTimeout(1500);
    await book.take(practice, 'practice-band', [practice.getByTestId('training-band')]);
    await practice.context().close();

    // ── 12. Going live ────────────────────────────────────────────────────
    await office.goto('/backoffice');
    const activate = button(office, w('Betrieb aktivieren'));
    await expect(activate).toBeEnabled();
    await book.take(office, 'activate', [activate], {
      around: activate.locator('xpath=../..'),
      margin: 12,
    });
    await activate.click();
    await expect(activate).toBeHidden();

    // ── 13. Opening the day ───────────────────────────────────────────────
    const till = await newPage(browser, lang, PHONE);
    await pairWith(till, 'pos', await pairingCodeFor(lang, 'K1'));
    const keypad = till.getByRole('group', { name: w('Zifferntastatur') }).last();
    for (const digit of ['2', '4', '6', '8']) {
      await keypad.getByRole('button', { name: digit, exact: true }).click();
    }
    await book.take(till, 'pin', [keypad, button(till, w('Entsperren'))]);
    await button(till, w('Löschen', 'pos.')).click();
    await unlock(till, GUIDE_PINS.manager);
    await expect(till.getByTestId('table-1')).toBeVisible();
    await till.waitForTimeout(1500);
    const clockIn = button(till, w('Einstempeln', 'pos.'));
    await book.take(till, 'clock-in', [clockIn]);
    await clockIn.click();
    await expect(clockIn).toBeHidden();
    await book.take(till, 'nav-cash', [till.getByTestId('nav-cash')]);
    await till.getByTestId('nav-cash').click();
    await till.getByTestId('count-10000').fill('1');
    await till.getByTestId('count-2000').fill('5');
    await book.take(till, 'cash-count', [
      till.getByTestId('nav-cash'),
      till.getByTestId('count-2000'),
    ]);
    await till.getByTestId('open-shift-confirm').scrollIntoViewIfNeeded();
    await book.take(till, 'cash-open', [till.getByTestId('open-shift-confirm')]);
    await till.getByTestId('open-shift-confirm').click();
    await expect(till.getByTestId('shift-open')).toBeVisible();

    // ── 11. The kitchen on a phone, and a waiter's own phone ──────────────
    const kitchen = await newPage(browser, lang, PHONE);
    await pairWith(kitchen, 'kds', await pairingCodeFor(lang, 'KD1'));
    await unlock(kitchen, GUIDE_PINS.cook);
    const cookIn = button(kitchen, w('Einstempeln', 'pos.'));
    await expect(cookIn).toBeVisible();
    await kitchen.waitForTimeout(800);
    await book.take(kitchen, 'kds-clock-in', [cookIn]);
    await cookIn.click();
    await expect(kitchen.getByTestId('kds-station')).toHaveText(it.kitchen);

    const nav = till.getByRole('navigation', { name: w('Kasse', 'pos.') });
    const phoneButton = button(till, w('Service-Telefon koppeln', 'pos.')).first();
    await book.take(till, 'phone-button', [phoneButton]);
    await phoneButton.click();
    const phoneCode = till.getByTestId('phone-code');
    await expect(phoneCode).toBeVisible();
    const sharedCode = (await phoneCode.innerText()).trim();
    const phoneQr = till.getByRole('dialog').locator('svg[role=img]');
    await stampExample(phoneQr, it.example);
    await book.take(till, 'phone-qr', [phoneQr]);
    await till.keyboard.press('Escape');
    const own = await newPage(browser, lang, PHONE);
    await own.goto(`/pos?phone=${encodeURIComponent(sharedCode)}`);
    await expect(own.getByTestId('phone-pin-step')).toBeVisible();
    await book.take(own, 'phone-pin', [
      own.getByRole('group', { name: w('Zifferntastatur') }).last(),
    ]);
    // From here on it belongs to the waiter: what a waiter does, seen by a waiter (DEC-065).
    const typePin = async (page: Page, pin: string) => {
      const keys = page.getByRole('group', { name: w('Zifferntastatur') }).last();
      for (const digit of pin) await keys.getByRole('button', { name: digit, exact: true }).click();
    };
    await typePin(own, GUIDE_PINS.waiter);
    await button(own, w('Koppeln', 'pos.pairing.')).click();
    await expect(own.getByTestId('person-menu')).toBeVisible({ timeout: 60_000 });
    await button(own, w('Einstempeln', 'pos.')).click();

    // ── 14. Selling ───────────────────────────────────────────────────────
    await nav.getByRole('button', { name: w('Tische', 'pos.') }).click();
    const table = till.getByTestId('table-3');
    await expect(table).toBeVisible();
    await till.waitForTimeout(1500);
    await book.take(till, 'floor', [table]);
    await table.click();
    const sheet = till.getByRole('dialog');
    const open = sheet.getByRole('button', { name: w('Öffnen', 'posOrder.'), exact: true });
    await expect(open).toBeVisible();
    await book.take(till, 'guests', [open], {
      also: { more: button(till, w('Plus', 'posOrder.common.')) },
    });
    await open.click();
    const product = (index: number, item: number) =>
      till.getByTestId('product').filter({ hasText: it.menu[index]!.dishes[item]!.name }).first();
    const category = (index: number) =>
      till.getByRole('button', { name: it.menu[index]!.category, exact: true });
    await category(0).click();
    await expect(product(0, 0)).toBeVisible();
    await product(0, 0).click();
    await product(0, 1).click();
    await till.waitForTimeout(300);
    const send = button(till, w('Senden', 'posOrder.'));
    await book.take(till, 'add', [category(1), product(0, 0), till.getByRole('tab').nth(1)]);
    await category(3).click();
    await product(3, 0).click();
    await till.getByRole('tab').nth(1).click();
    await expect(till.getByTestId('line')).toHaveCount(3);
    await book.take(till, 'send', [send]);
    await send.click();

    const ticket = kitchen.getByTestId('kds-ticket').first();
    await expect(ticket).toBeVisible({ timeout: 60_000 });
    const start = ticket.getByRole('button', { name: w('Beginnen', 'kds.'), exact: true }).first();
    const ready = ticket.getByRole('button', { name: w('Fertig', 'kds.'), exact: true }).first();
    await book.take(kitchen, 'kitchen', [start, ready]);
    await start.click();
    await kitchen.waitForTimeout(500);
    await ready.click();
    await expect(kitchen.getByTestId('kds-ticket')).toHaveCount(0);

    const served = button(till, w('Serviert', 'posOrder.actions.'));
    await expect(served).toBeEnabled({ timeout: 60_000 });
    // The way back into the order: the table shows that it is occupied.
    const backToTables = w('Zurück zu: {place}').split('{')[0]!.trim();
    await till.getByRole('button', { name: new RegExp(`^${backToTables}`) }).click();
    await expect(table).toBeVisible();
    await till.waitForTimeout(1500);
    await book.take(till, 'floor-busy', [table]);
    await table.click();
    await expect(served).toBeEnabled();
    await till.getByRole('tab').nth(1).click();
    await book.take(till, 'served', [served]);
    await served.click();
    const pay = button(till, w('Bezahlen', 'posOrder.'));
    await expect(pay).toBeEnabled();
    await till.waitForTimeout(500);
    await book.take(till, 'pay', [pay]);
    await pay.click();
    const cash = button(till, w('Bar', 'posPayment.methods.'));
    const card = button(till, w('Karte', 'posPayment.methods.'));
    await cash.click();
    await button(till, w('Passend', 'posPayment.')).click();
    const confirm = button(till, w('Zahlung bestätigen'));
    // Below the bar that stays at the top.
    await cash.evaluate((element) => {
      element.style.scrollMarginTop = '72px';
      element.scrollIntoView({ block: 'start' });
    });
    await book.take(till, 'payment', [cash, card, confirm], {
      also: { note: button(till, 'CHF 100.00') },
    });
    // A guest who pays with a note of 100: the change to give back.
    await button(till, 'CHF 100.00').click();
    await cash.evaluate((element) => element.scrollIntoView({ block: 'start' }));
    await book.take(till, 'payment-note', [
      till.getByText(w('Rückgeld', 'posPayment.'), { exact: true }).locator('xpath=..'),
      confirm,
    ]);
    await confirm.click();
    await expect(till.getByTestId('receipt-text')).toBeVisible();
    const done = button(till, w('Fertig', 'posPayment.'));
    await book.take(till, 'receipt', [done]);
    await done.click();

    // A second table paid by card, so the day's close has something to reconcile.
    await nav.getByRole('button', { name: w('Tische', 'pos.') }).click();
    await till.getByTestId('table-5').click();
    await open.click();
    await category(1).click();
    await product(1, 0).click();
    await send.click();
    await expect(ticket).toBeVisible({ timeout: 60_000 });
    await ready.click();
    await expect(served).toBeEnabled({ timeout: 60_000 });
    await served.click();
    await expect(pay).toBeEnabled();
    await pay.click();
    await card.click();
    await card.evaluate((element) => {
      element.style.scrollMarginTop = '72px';
      element.scrollIntoView({ block: 'start' });
    });
    await book.take(till, 'payment-card', [card, confirm], {
      also: { amount: till.getByLabel(w('Bestätigter Betrag'), { exact: true }) },
    });
    await confirm.click();
    await expect(till.getByTestId('receipt-text')).toBeVisible();
    await done.click();

    // ── What the service does besides selling (DEC-065) ───────────────────
    // On the waiter's phone, table 2: an allergy, a dish that is cancelled and another table.
    const tabOf = (page: Page, index: number) => page.getByRole('tab').nth(index);
    /** Away from the bars that stay at the top and at the bottom of a phone. */
    const toMiddle = (target: Locator) =>
      target.evaluate((element) => element.scrollIntoView({ block: 'center' }));
    const ownSheet = own.getByRole('dialog');
    await own.getByTestId('table-2').click();
    await ownSheet.getByRole('button', { name: w('Öffnen', 'posOrder.'), exact: true }).click();
    const allergyButton = own.getByTestId('allergy-button');
    await expect(allergyButton).toBeVisible();
    await own.waitForTimeout(500);
    await book.take(own, 'allergy', [allergyButton]);
    await allergyButton.click();
    const peanuts = button(own, w('Erdnüsse', 'posOrder.allergens.'));
    await peanuts.click();
    await book.take(own, 'allergy-pick', [peanuts]);
    const saveAllergy = ownSheet.getByRole('button', {
      name: w('Speichern', 'posOrder.allergy.'),
      exact: true,
    });
    await saveAllergy.scrollIntoViewIfNeeded();
    await book.take(own, 'allergy-save', [saveAllergy]);
    await saveAllergy.click();
    await expect(ownSheet).toBeHidden();
    const ownDish = async (index: number, item: number) => {
      const { category: name, dishes } = it.menu[index]!;
      await button(own, name).click();
      await own.getByTestId('product').filter({ hasText: dishes[item]!.name }).first().click();
    };
    await ownDish(0, 0);
    await ownDish(0, 3);
    await ownDish(1, 1);
    await tabOf(own, 1).click();
    await expect(own.getByTestId('line')).toHaveCount(3);
    await button(own, w('Senden', 'posOrder.')).click();

    await expect(ticket).toBeVisible({ timeout: 60_000 });
    const item = ticket.getByTestId('kds-item').first();
    await kitchen.waitForTimeout(500);
    await book.take(kitchen, 'kds-allergy', [ticket.getByTestId('kds-allergy')]);
    await book.take(kitchen, 'kds-item', [item]);
    await item.click();
    await expect(item).toHaveAttribute('data-status', 'preparing');
    await book.take(kitchen, 'kds-item-started', [item]);

    const wrong = own.getByTestId('line').nth(2);
    await own.waitForTimeout(500);
    await book.take(own, 'line', [wrong], { also: { tab: tabOf(own, 1) } });
    await wrong.click();
    const cancelDish = ownSheet.getByRole('button', {
      name: w('Stornieren', 'posOrder.line.'),
      exact: true,
    });
    await expect(cancelDish).toBeVisible();
    await book.take(own, 'line-actions', [cancelDish]);
    await cancelDish.click();
    const why = ownSheet.getByRole('radio', { name: w('Gast verzichtet', 'posOrder.voidReason.') });
    await why.click();
    const confirmVoid = ownSheet.getByRole('button', {
      name: w('Stornieren', 'posOrder.void.'),
      exact: true,
    });
    await confirmVoid.scrollIntoViewIfNeeded();
    await book.take(own, 'void-reason', [why, confirmVoid]);
    await confirmVoid.click();
    const approve = button(own, w('Freigeben', 'pos.approval.'));
    await expect(approve).toBeVisible();
    await typePin(own, GUIDE_PINS.manager);
    await book.take(own, 'approval', [
      own.getByRole('group', { name: w('Zifferntastatur') }).last(),
      approve,
    ]);
    await approve.click();
    await expect(ownSheet).toBeHidden();

    const storno = kitchen.getByTestId('kds-storno');
    await expect(storno).toBeVisible({ timeout: 60_000 });
    const seenIt = storno.getByRole('button', { name: w('Gesehen', 'kds.') });
    await book.take(kitchen, 'kds-storno', [storno, seenIt]);
    await seenIt.click();
    await ready.click();
    await expect(kitchen.getByTestId('kds-ticket')).toHaveCount(0);
    const doneTab = kitchen.getByRole('tab', { name: w('Erledigt', 'kds.tabs.') });
    await book.take(kitchen, 'kds-done', [doneTab]);
    await doneTab.click();
    const recall = kitchen
      .getByRole('button', { name: w('Zurückholen', 'kds.'), exact: true })
      .first();
    await expect(recall).toBeVisible();
    await book.take(kitchen, 'kds-recall', [recall]);
    await recall.click();
    await kitchen.getByRole('tab').first().click();
    await expect(ticket).toBeVisible();
    await ready.click();
    await expect(kitchen.getByTestId('kds-ticket')).toHaveCount(0);

    const ownMore = button(own, w('Mehr', 'posOrder.actions.'));
    await book.take(own, 'more', [ownMore]);
    await ownMore.click();
    const move = ownSheet.getByRole('button', { name: w('Tisch wechseln', 'posOrder.more.') });
    const discount = ownSheet.getByRole('button', {
      name: w('Rabatt auf Bestellung', 'posOrder.more.'),
    });
    await expect(move).toBeVisible();
    await book.take(own, 'more-menu', [], { also: { move, discount } });
    await move.click();
    const newTable = ownSheet.getByRole('button', {
      name: w('Tisch {label}', 'posOrder.common.').replace('{label}', '4'),
      exact: true,
    });
    await book.take(own, 'move-table', [newTable]);
    await newTable.click();
    await expect(ownSheet).toBeHidden();
    await ownMore.click();
    await discount.click();
    const promotion = ownSheet.getByRole('button', {
      name: new RegExp(w('Aktion', 'posOrder.discountReason.')),
    });
    await expect(promotion.first()).toBeVisible();
    await book.take(own, 'discount-form', [promotion.first()]);
    await promotion.first().click();
    await expect(ownSheet).toBeHidden();
    const ownServed = button(own, w('Serviert', 'posOrder.actions.'));
    await expect(ownServed).toBeEnabled({ timeout: 60_000 });
    await ownServed.click();
    await expect(own.getByTestId('sync-pending')).toHaveAttribute('data-pending', '0', {
      timeout: 60_000,
    });

    // At the till: the same table pays in three parts.
    await nav.getByRole('button', { name: w('Tische', 'pos.') }).click();
    const fourth = till.getByTestId('table-4');
    await till.waitForTimeout(1500);
    await fourth.click();
    await expect(pay).toBeEnabled({ timeout: 60_000 });
    await pay.click();
    const equal = button(till, w('Gleich teilen', 'posPayment.split.equal')).first();
    const byItems = button(till, w('Nach Positionen', 'posPayment.split.'));
    await toMiddle(equal);
    await book.take(till, 'split', [equal, byItems]);
    await byItems.click();
    const first = sheet.locator('button[aria-pressed]').first();
    await first.click();
    await book.take(till, 'split-items', [
      first,
      sheet.getByRole('button', { name: w('Separat kassieren', 'posPayment.split.') }),
    ]);
    await till.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await equal.click();
    const three = sheet.getByRole('button', { name: '3', exact: true });
    await three.click();
    const applySplit = sheet.getByRole('button', { name: w('Übernehmen', 'posPayment.split.') });
    await book.take(till, 'split-parts', [applySplit], { also: { three } });
    await applySplit.click();
    const current = till
      .getByTestId('payment-split')
      .getByText(w('Jetzt', 'posPayment.split.'), { exact: true })
      .locator('xpath=ancestor::li[1]');
    await expect(current).toBeVisible();
    await toMiddle(current);
    await book.take(till, 'split-now', [current]);
    const goOnPaying = button(till, w('Weiter kassieren', 'posPayment.receipt.'));
    for (const part of [1, 2, 3]) {
      await card.click();
      if (part === 1) {
        await card.evaluate((element) => {
          element.style.scrollMarginTop = '72px';
          element.scrollIntoView({ block: 'start' });
        });
        await book.take(till, 'split-pay', [card.locator('xpath=..'), confirm]);
      }
      await confirm.click();
      await expect(till.getByTestId('receipt-text')).toBeVisible();
      if (part === 1) {
        await toMiddle(goOnPaying);
        await book.take(till, 'split-next', [goOnPaying]);
      }
      if (part < 3) await goOnPaying.click();
    }
    await done.click();

    // To take away.
    const toGo = nav.getByRole('button', { name: w('Take-away', 'pos.') });
    await book.take(till, 'nav-takeaway', [toGo]);
    await toGo.click();
    const newOrder = button(till, w('Neue Bestellung', 'pos.counter.'));
    await expect(newOrder).toBeVisible();
    await book.take(till, 'takeaway-new', [newOrder]);
    await newOrder.click();
    await category(0).click();
    await product(0, 1).click();
    await product(0, 2).click();
    await till.waitForTimeout(300);
    await book.take(till, 'takeaway-add', [product(0, 1), tabOf(till, 1)]);
    await tabOf(till, 1).click();
    await expect(till.getByTestId('line')).toHaveCount(2);
    await book.take(till, 'takeaway-send', [send]);
    await send.click();
    await expect(ticket).toBeVisible({ timeout: 60_000 });
    await ready.click();
    const handedOver = button(till, w('Ausgegeben', 'posOrder.actions.'));
    await expect(handedOver).toBeEnabled();
    await till.waitForTimeout(1500);
    await book.take(till, 'takeaway-out', [handedOver]);
    await handedOver.click();
    await till.waitForTimeout(500);
    await book.take(till, 'takeaway-pay', [pay]);
    await pay.click();
    await cash.click();
    await button(till, w('Passend', 'posPayment.')).click();
    await confirm.click();
    await expect(till.getByTestId('receipt-text')).toBeVisible();
    await done.click();

    // Money that goes out of the till, and an order that was already closed.
    await till.getByTestId('nav-cash').click();
    const movement = button(till, w('Bewegung', 'posCash.'));
    await movement.scrollIntoViewIfNeeded();
    await book.take(till, 'movement', [movement]);
    await movement.click();
    const expense = sheet.getByText(w('Ausgabe', 'posCash.movement.'), { exact: true });
    await expense.click();
    await sheet.locator('#movement-amount').fill('20');
    await sheet.locator('#movement-reason').fill(lang === 'es' ? 'Pan' : 'Brot');
    const record = sheet.getByRole('button', { name: w('Erfassen', 'posCash.movement.') });
    await book.take(
      till,
      'movement-form',
      [sheet.locator('#movement-amount'), sheet.locator('#movement-reason'), record],
      { also: { expense } },
    );
    await record.click();
    await expect(sheet).toBeHidden();
    const toOrders = nav.getByRole('button', { name: w('Bestellungen', 'pos.') });
    await book.take(till, 'nav-orders', [toOrders]);
    await toOrders.click();
    const closedToday = till.getByRole('tab', { name: w('Heute abgeschlossen', 'posOrder.') });
    await closedToday.click();
    const closedOrder = till.getByTestId('closed-order-row').first();
    await expect(closedOrder).toBeVisible();
    await book.take(till, 'orders-closed', [closedToday, closedOrder]);
    await closedOrder.click();
    const closedPanel = till.getByTestId('closed-order-panel');
    const refund = closedPanel.getByRole('button', { name: w('Rückerstatten', 'posPayment.') });
    const copy = closedPanel.getByRole('button', { name: w('Kopie drucken', 'posPayment.') });
    await expect(refund).toBeVisible();
    await toMiddle(refund);
    await book.take(till, 'closed-order', [refund, copy]);
    await refund.click();
    const amountBack = sheet.locator('#refund-amount');
    const complaint = sheet.getByRole('button', { name: w('Reklamation', 'posPayment.refund.') });
    await complaint.click();
    const confirmRefund = sheet.getByRole('button', {
      name: w('Rückerstatten', 'posPayment.refund.confirm'),
      exact: true,
    });
    await confirmRefund.scrollIntoViewIfNeeded();
    await book.take(till, 'refund-form', [complaint, confirmRefund], {
      also: { amount: amountBack },
    });
    await till.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await copy.click();
    await expect(till.getByTestId('receipt-text')).toBeVisible();
    await book.take(till, 'receipt-copy', [button(till, w('Drucken', 'posPayment.receipt.'))]);
    await done.click();
    await own.context().close();

    // ── 16. Without internet: the yellow cloud ────────────────────────────
    await nav.getByRole('button', { name: w('Tische', 'pos.') }).click();
    await till.context().setOffline(true);
    await till.getByTestId('table-6').click();
    await open.click();
    await category(3).click();
    await product(3, 1).click();
    await expect(till.getByTestId('sync-level')).toHaveAttribute('data-level', 'standalone', {
      timeout: 60_000,
    });
    await book.take(till, 'offline', [till.getByTestId('sync-level')]);
    await till.context().setOffline(false);
    await expect(till.getByTestId('sync-level')).toHaveAttribute('data-level', 'cloud', {
      timeout: 90_000,
    });
    await send.click();
    await expect(ticket).toBeVisible({ timeout: 60_000 });
    await ready.click();
    await expect(served).toBeEnabled({ timeout: 60_000 });
    await served.click();
    await expect(pay).toBeEnabled();
    await pay.click();
    await card.click();
    await confirm.click();
    await done.click();

    // ── 15. Closing the day ───────────────────────────────────────────────
    await till.getByTestId('nav-cash').click();
    const closeShift = till.getByTestId('close-shift-open');
    await closeShift.scrollIntoViewIfNeeded();
    await book.take(till, 'close-shift', [closeShift]);
    const expected = Number(
      (await till.getByTestId('shift-expected').innerText()).replace(/[^\d.]/g, ''),
    );
    await closeShift.click();
    const cents = Math.round(expected * 100);
    await sheet.getByTestId('count-10000').fill(String(Math.trunc(cents / 10_000)));
    await sheet.getByTestId('count-5').fill(String((cents % 10_000) / 5));
    const confirmShift = sheet.getByTestId('close-shift-confirm');
    await confirmShift.scrollIntoViewIfNeeded();
    await book.take(till, 'close-count', [confirmShift], {
      also: { notes: sheet.getByTestId('count-10000') },
    });
    await confirmShift.click();
    await till.getByTestId('close-shift-done').click();
    await expect(till.getByTestId('sync-pending')).toHaveAttribute('data-pending', '0', {
      timeout: 60_000,
    });
    const closeDay = till.getByTestId('day-close-open');
    await closeDay.scrollIntoViewIfNeeded();
    await book.take(till, 'close-day', [closeDay]);
    await closeDay.click();
    const pin = sheet.getByTestId('day-close-pin');
    await pin.fill(GUIDE_PINS.manager);
    const goOn = sheet.getByRole('button', { name: w('Weiter', 'posCash.') });
    await book.take(till, 'close-pin', [pin, goOn]);
    await goOn.click();
    const confirmDay = sheet.getByTestId('day-close-confirm');
    await expect(confirmDay).toBeEnabled({ timeout: 60_000 });
    await confirmDay.scrollIntoViewIfNeeded();
    await book.take(till, 'close-terminal', [sheet.getByTestId('terminal-total-card'), confirmDay]);
    await confirmDay.click();
    await expect(sheet.getByTestId('day-closed')).toBeVisible({ timeout: 60_000 });
    await book.take(till, 'day-closed');
    await sheet.getByRole('button', { name: w('Fertig', 'posCash.day.') }).click();
    await till.getByTestId('person-menu').click();
    const clockOut = till.getByRole('menuitem', { name: w('Ausstempeln', 'pos.') });
    await book.take(till, 'clock-out', [till.getByTestId('person-menu'), clockOut]);
    await clockOut.click();
    const lockTill = sheet.getByRole('button', { name: w('Ausstempeln und sperren', 'pos.') });
    await expect(lockTill).toBeVisible();
    await book.take(till, 'clock-out-confirm', [lockTill]);
    await till.keyboard.press('Escape');

    // ── 17 and 18. Numbers and changes, in the backoffice ─────────────────
    await arriveAt(LATER);
    await office.goto('/backoffice/reports');
    await expect(office.getByRole('main')).toBeVisible();
    await office.waitForTimeout(800);
    await book.take(office, 'reports', [office.getByRole('main').getByRole('navigation').first()], {
      around: office.getByRole('main'),
      margin: 0,
      tall: 700,
    });
    await office.setViewportSize(WIDE);
    await office.goto('/backoffice/catalog');
    const soldOut = office.getByRole('button', {
      name: w('{name} als ausverkauft markieren').replace('{name}', dish.name),
    });
    await book.take(office, 'sold-out', [soldOut], {
      around: office.getByRole('main'),
      margin: 0,
      tall: 560,
    });
    await soldOut.click();
    const untilTomorrow = office.getByRole('menuitem').first();
    await expect(untilTomorrow).toBeVisible();
    await book.take(office, 'sold-out-until', [untilTomorrow]);
    await office.keyboard.press('Escape');

    // Changes of every week (DEC-065): a price, the extras of a dish, a PIN, someone who leaves.
    const dishRow = office.getByRole('link', { name: dish.name, exact: true }).first();
    await book.take(office, 'dish-row', [dishRow], {
      around: office.getByRole('main'),
      margin: 0,
      tall: 560,
    });
    await office.setViewportSize(DESK);
    await dishRow.click();
    const price = office.locator('#basics-price');
    await price.fill('24.00');
    await price.blur();
    await book.take(office, 'dish-price', [price], {
      around: office.locator('form').filter({ has: price }),
      tall: 620,
    });
    const savePrice = office
      .locator('form')
      .filter({ has: price })
      .getByRole('button', { name: w('Speichern', 'common.'), exact: true });
    await book.take(office, 'dish-price-save', [savePrice], {
      around: savePrice.locator('xpath=..'),
      margin: [140, 16],
    });
    const dishPage = office.url();

    await office.goto('/backoffice/catalog/modifiers');
    await button(office, w('Neue Gruppe', 'modifiers.')).click();
    const groupName = officeDialog.locator('#group-name');
    await groupName.fill(it.extras.group);
    await book.take(office, 'extras-group', [groupName, create], { around: officeDialog });
    await create.click();
    await expect(office).toHaveURL(/\/modifiers\/[0-9a-f-]{36}/);
    const addOption = button(office, w('Option hinzufügen', 'modifiers.'));
    const options = office.locator('form').filter({ has: addOption });
    await book.take(office, 'extras-add', [addOption], { around: options });
    await addOption.click();
    const optionName = options.locator('input[id^="option-"][id$="-name"]').first();
    const optionPrice = options.locator('input[id^="option-"][id$="-price"]').first();
    await optionName.fill(it.extras.option);
    await optionPrice.fill('2.00');
    await optionPrice.blur();
    const saveOptions = options.getByRole('button', {
      name: w('Speichern', 'common.'),
      exact: true,
    });
    await book.take(office, 'extras-option', [optionName, optionPrice, saveOptions], {
      around: options,
    });
    await saveOptions.click();
    await expect(
      office.getByText(w('Gespeichert', 'common.'), { exact: true }).first(),
    ).toBeVisible();
    await office.goto(dishPage);
    const extrasTab = tab(w('Zusatzoptionen', 'productEditor.'));
    await extrasTab.click();
    await extrasTab.evaluate((element) =>
      element.scrollIntoView({ inline: 'center', block: 'nearest' }),
    );
    const chooseGroup = panel.getByRole('combobox', { name: w('Gruppe hinzufügen') });
    const editor = { around: [office.getByRole('tablist').first(), panel], margin: 12 };
    await book.take(office, 'dish-extras-tab', [extrasTab], {
      ...editor,
      also: { choose: chooseGroup },
    });
    await chooseGroup.click();
    await office.getByRole('option', { name: new RegExp(it.extras.group) }).click();
    await book.take(
      office,
      'dish-extras',
      [panel.getByRole('button', { name: w('Speichern', 'common.'), exact: true }).first()],
      editor,
    );

    await office.goto('/backoffice/floor');
    await pageButton(
      'plan-link',
      office.getByRole('link', { name: w('Tischplan', 'floor.') }).first(),
      580,
    );
    await office.setViewportSize(WIDE);
    await office.goto('/backoffice/users');
    const waiterRow = office.getByRole('row').filter({ hasText: it.staff.waiter });
    const people = { around: waiterRow.locator('xpath=ancestor::table') };
    const setPin = waiterRow.getByRole('button', { name: w('PIN setzen') });
    await book.take(office, 'person-pin', [setPin], people);
    const leave = waiterRow.getByRole('button', { name: w('Person deaktivieren') });
    await book.take(office, 'person-leaves', [leave], people);
    await office.setViewportSize(DESK);
    await setPin.click();
    await officeDialog.locator('#pin-new').fill('8642');
    await book.take(
      office,
      'pin-form',
      [
        officeDialog.locator('#pin-new'),
        officeDialog.getByRole('button', { name: w('PIN setzen'), exact: true }),
      ],
      { around: officeDialog },
    );
    await office.keyboard.press('Escape');
    await expect(officeDialog).toBeHidden();
    await leave.click();
    const question = office.getByRole('dialog').or(office.getByRole('alertdialog'));
    await book.take(
      office,
      'person-leaves-confirm',
      [question.getByRole('button', { name: w('Deaktivieren', 'common.') })],
      { around: question },
    );
    await office.keyboard.press('Escape');

    await office.goto('/backoffice/cash');
    const dayLink = office.getByRole('link', { name: /^Z \d+$/ }).first();
    await book.take(office, 'day-list', [dayLink], {
      around: dayLink.locator('xpath=ancestor::table'),
      margin: [80, 24],
    });
    await dayLink.click();
    const dayTitle = office.getByRole('heading', { level: 1 });
    await expect(office).toHaveURL(/\/closings\//);
    await expect(dayTitle).toBeVisible();
    await office.waitForTimeout(500);
    await book.take(office, 'day-detail', [dayTitle], {
      around: office.getByRole('main'),
      margin: 0,
      tall: 760,
      also: { print: office.getByRole('main').getByRole('button').first() },
    });
    await office.setViewportSize(WIDE);
    await office.goto('/backoffice/devices?tab=terminals');
    await office.setViewportSize(WIDE);
    const deactivate = row.getByRole('button', { name: w('Gerät deaktivieren') });
    await book.take(office, 'deactivate', [deactivate], {
      around: row.locator('xpath=ancestor::table'),
    });
    await deactivate.click();
    await book.take(
      office,
      'deactivate-confirm',
      [officeDialog.getByRole('button', { name: w('Deaktivieren', 'common.') })],
      { around: officeDialog },
    );
    await office.keyboard.press('Escape');
    await office.setViewportSize(DESK);
    await office.goto('/backoffice/settings/support');
    const grant = button(office, w('Zugang gewähren', 'supportAccess.'));
    await book.take(office, 'support-access', [grant], {
      around: office.getByRole('main'),
      margin: 0,
      tall: 620,
    });
    await grant.click();
    const reason = officeDialog.locator('textarea, input[type=text]').first();
    await reason.fill(lang === 'es' ? 'Ayuda' : 'Hilfe');
    await book.take(
      office,
      'support-grant',
      [
        officeDialog.getByRole('combobox').first(),
        officeDialog.getByRole('button', { name: w('Zugang gewähren', 'supportAccess.') }),
      ],
      { around: officeDialog, also: { reason } },
    );
    await book.save();
    expect(book.problems).toEqual([]);
  });
}
