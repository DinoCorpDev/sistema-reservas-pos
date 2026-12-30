import { type Actor, catalog, loadUserPermissions, locations, people } from '@pos/api';
import type { TaxCategoryKey } from '@pos/core';
import { createDb, schema as s } from '@pos/db';
import { testDatabaseUrl } from '@pos/db/testing';
import { and, eq } from 'drizzle-orm';
import type { GuideLanguage } from './shot-kit';

/**
 * The example restaurant of the guide, in the words of each language. What the pictures show
 * being typed is typed on the screens; the rest is filled in here with the same use cases as the
 * backoffice, so the menu and the floor look like a real small restaurant.
 */
interface Dish {
  name: string;
  price: number;
  tax?: TaxCategoryKey;
}

export interface GuideRestaurant {
  name: string;
  legalName: string;
  owner: { name: string; email: string };
  rooms: [string, string];
  kitchen: string;
  till: string;
  handheld: string;
  /** The first category and dish are the ones created on the screens. */
  menu: { category: string; dishes: Dish[] }[];
  staff: { manager: string; waiter: string; cook: string };
  /** A group of extras and its first option, created on the screens. */
  extras: { group: string; option: string };
  example: string;
}

export const GUIDE_PINS = { owner: '1357', manager: '2468', waiter: '4321', cook: '5678' };
export const GUIDE_OWNER_PASSWORD = 'guide-owner-password-2026';

export const RESTAURANTS: Record<GuideLanguage, GuideRestaurant> = {
  es: {
    name: 'Restaurante Edelweiss',
    legalName: 'Edelweiss GmbH',
    owner: { name: 'Ana Suter', email: 'ana@edelweiss.example' },
    rooms: ['Salón', 'Terraza'],
    kitchen: 'Cocina',
    till: 'Caja 1',
    handheld: 'Celular 1',
    menu: [
      {
        category: 'Platos',
        dishes: [
          { name: 'Rösti de la casa', price: 2200 },
          { name: 'Hamburguesa', price: 2450 },
          { name: 'Pasta al pesto', price: 1950 },
          { name: 'Pollo al limón', price: 2600 },
        ],
      },
      {
        category: 'Entradas',
        dishes: [
          { name: 'Sopa de tomate', price: 950 },
          { name: 'Ensalada verde', price: 850 },
        ],
      },
      {
        category: 'Postres',
        dishes: [
          { name: 'Tarta de chocolate', price: 850 },
          { name: 'Helado', price: 450 },
        ],
      },
      {
        category: 'Bebidas',
        dishes: [
          { name: 'Agua mineral', price: 450, tax: 'non_alcoholic_beverage' },
          { name: 'Café', price: 480, tax: 'non_alcoholic_beverage' },
          { name: 'Cerveza', price: 650, tax: 'alcoholic_beverage' },
        ],
      },
    ],
    staff: { manager: 'Marco Keller', waiter: 'Lena Frei', cook: 'Jonas Weber' },
    extras: { group: 'Salsa', option: 'Pimienta' },
    example: 'EJEMPLO',
  },
  de: {
    name: 'Restaurant Edelweiss',
    legalName: 'Edelweiss GmbH',
    owner: { name: 'Anna Suter', email: 'anna@edelweiss.example' },
    rooms: ['Gaststube', 'Terrasse'],
    kitchen: 'Küche',
    till: 'Kasse 1',
    handheld: 'Handy 1',
    menu: [
      {
        category: 'Hauptgerichte',
        dishes: [
          { name: 'Rösti des Hauses', price: 2200 },
          { name: 'Hamburger', price: 2450 },
          { name: 'Pasta mit Pesto', price: 1950 },
          { name: 'Zitronenpoulet', price: 2600 },
        ],
      },
      {
        category: 'Vorspeisen',
        dishes: [
          { name: 'Tomatensuppe', price: 950 },
          { name: 'Grüner Salat', price: 850 },
        ],
      },
      {
        category: 'Desserts',
        dishes: [
          { name: 'Schokoladenkuchen', price: 850 },
          { name: 'Glace', price: 450 },
        ],
      },
      {
        category: 'Getränke',
        dishes: [
          { name: 'Mineralwasser', price: 450, tax: 'non_alcoholic_beverage' },
          { name: 'Kaffee', price: 480, tax: 'non_alcoholic_beverage' },
          { name: 'Bier', price: 650, tax: 'alcoholic_beverage' },
        ],
      },
    ],
    staff: { manager: 'Marco Keller', waiter: 'Lena Frei', cook: 'Jonas Weber' },
    extras: { group: 'Sauce', option: 'Pfeffer' },
    example: 'BEISPIEL',
  },
};

async function withOwner<T>(
  email: string,
  run: (deps: { db: ReturnType<typeof createDb>['db'] }, actor: Actor) => Promise<T>,
): Promise<T> {
  const { db, pool } = createDb(testDatabaseUrl(), { connectionLimit: 2 });
  try {
    const [owner] = await db.select().from(s.users).where(eq(s.users.email, email));
    if (!owner) throw new Error(`No owner ${email}`);
    const [location] = await db
      .select({ id: s.locations.id })
      .from(s.locations)
      .where(eq(s.locations.organizationId, owner.organizationId));
    const scope = {
      organizationId: owner.organizationId,
      locationId: location!.id,
      userId: owner.id,
    };
    return await run(
      { db },
      {
        kind: 'user',
        ...scope,
        permissions: await loadUserPermissions(db, scope),
        requestId: null,
      },
    );
  } finally {
    await pool.end();
  }
}

/** The rest of the tables, menu and staff, after the screens showed how to create the first. */
export async function fillRestaurant(lang: GuideLanguage): Promise<void> {
  const restaurant = RESTAURANTS[lang];
  await withOwner(restaurant.owner.email, async (deps, actor) => {
    const tenant = { organizationId: actor.organizationId, locationId: actor.locationId! };

    const areas = await locations.listAreas(deps, actor);
    const room = areas.find((area) => area.name === restaurant.rooms[0])!;
    const terrace = await locations.createArea(deps, actor, {
      name: restaurant.rooms[1],
      qrMode: 'view',
      sortOrder: 1,
      isActive: true,
    });
    const table = (areaId: string, label: string, x: number, y: number, round: boolean) =>
      locations.createTable(deps, actor, {
        areaId,
        label,
        capacity: round ? 2 : 4,
        shape: round ? 'round' : 'rect',
        posX: x,
        posY: y,
        width: 1,
        height: 1,
        qrMode: null,
        isActive: true,
      });
    // The first table (label 1) was created on the screen at the first free place.
    for (let index = 1; index < 8; index += 1) {
      const row = Math.trunc(index / 4);
      await table(room.id, String(index + 1), (index % 4) * 2, row * 2, row === 1);
    }
    for (let index = 0; index < 4; index += 1) {
      await table(terrace.id, String(index + 9), index * 2, 0, true);
    }

    const [station] = await people.listKitchenStations(deps, actor);
    const taxes = await deps.db
      .select({ id: s.taxCategories.id, key: s.taxCategories.key })
      .from(s.taxCategories)
      .where(eq(s.taxCategories.organizationId, tenant.organizationId));
    const categories = await catalog.listCategories(deps, actor);
    const products = await catalog.listProducts(deps, actor, {});
    for (const [index, entry] of restaurant.menu.entries()) {
      const category =
        categories.find((known) => known.name === entry.category) ??
        (await catalog.createCategory(deps, actor, {
          name: entry.category,
          description: null,
          parentId: null,
          imageUrl: null,
          sortOrder: index,
          isActive: true,
        }));
      await catalog.replaceCategoryTranslations(deps, actor, category.id, {
        fr: { name: entry.category },
      });
      for (const [order, dish] of entry.dishes.entries()) {
        const product =
          products.find((known) => known.name === dish.name) ??
          (await catalog.createProduct(deps, actor, {
            categoryId: category.id,
            taxCategoryId: taxes.find((tax) => tax.key === (dish.tax ?? 'food'))!.id,
            sku: null,
            name: dish.name,
            description: null,
            basePriceRappen: dish.price as never,
            defaultCourse: 1,
            sortOrder: order,
            isActive: true,
            imageUrl: null,
            requiresOrigin: false,
            publishQr: false,
            publishWeb: false,
          }));
        await catalog.replaceProductTranslations(deps, actor, product.id, {
          fr: { name: dish.name, description: null },
        });
        await catalog.replaceProductStations(deps, actor, product.id, {
          stationIds: [station!.id],
        });
        await catalog.replaceAllergens(deps, actor, product.id, { allergens: [], confirmed: true });
      }
    }

    const person = (displayName: string, pin: string, role: 'manager' | 'waiter' | 'kitchen') =>
      people.createUser(deps, actor, {
        displayName,
        email: null,
        password: null,
        pin,
        uiLanguage: lang,
        roles: [role],
        locationIds: [tenant.locationId],
      });
    await person(restaurant.staff.manager, GUIDE_PINS.manager, 'manager');
    await person(restaurant.staff.cook, GUIDE_PINS.cook, 'kitchen');
    await people.setUserPin(deps, actor, actor.userId!, { pin: GUIDE_PINS.owner });
  });
}

/** A pairing code for a terminal of the restaurant, by its prefix, as the backoffice issues it. */
export async function pairingCodeFor(lang: GuideLanguage, prefix: string): Promise<string> {
  return withOwner(RESTAURANTS[lang].owner.email, async (deps, actor) => {
    const [terminal] = await deps.db
      .select({ id: s.terminals.id })
      .from(s.terminals)
      .where(
        and(
          eq(s.terminals.organizationId, actor.organizationId),
          eq(s.terminals.orderNumberPrefix, prefix),
        ),
      );
    return (await people.issuePairingCode(deps, actor, terminal!.id)).code;
  });
}
