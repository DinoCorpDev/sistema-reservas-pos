import type { EasyLesson, EasyStep } from './easy-guide';
import type { InBoth, ShotId } from './picture-guide';

/** The entries of the backoffice menu, by their key in `nav-items.ts`. */
export type PlaceKey =
  | 'overview'
  | 'cash'
  | 'reports'
  | 'time'
  | 'location'
  | 'floor'
  | 'devices'
  | 'users'
  | 'products'
  | 'categories'
  | 'modifiers'
  | 'tax'
  | 'inventory'
  | 'customers'
  | 'audit'
  | 'syncConflicts'
  | 'supportAccess'
  | 'apiKeys'
  | 'brand'
  | 'plan'
  | 'account'
  | 'help';

/**
 * How to get to every place of the system, in pictures (DEC-064): the front page, the menu on the
 * left, its entry and what one sees on arrival. The lessons start with this way, and «Where is
 * everything?» has one for each entry of the menu.
 */
interface Place {
  /** Its name in the menu. */
  name: InBoth;
  /** What it is for, said on arrival. */
  what: InBoth;
  /** More to look at once there: a spot of its picture. */
  then?: { spot: string; say: InBoth }[];
  /** The lesson that explains how to use it. */
  lesson?: string;
}

/** In the order of the menu, under its own headings. */
export const PLACE_GROUPS: { title: InBoth; places: Partial<Record<PlaceKey, Place>> }[] = [
  {
    title: { es: 'Operación', de: 'Tagesgeschäft' },
    places: {
      overview: {
        name: { es: 'Resumen', de: 'Übersicht' },
        what: { es: 'Aquí ve cómo va el día.', de: 'Hier sehen Sie, wie der Tag läuft.' },
      },
      cash: {
        name: { es: 'Caja', de: 'Kasse' },
        what: { es: 'Aquí está el dinero de cada día.', de: 'Hier steht das Geld jedes Tages.' },
      },
      reports: {
        name: { es: 'Reportes', de: 'Berichte' },
        what: { es: 'Aquí ve cuánto vendió.', de: 'Hier sehen Sie, wie viel Sie verkauft haben.' },
        then: [
          {
            spot: 'main',
            say: {
              es: '¿Quiere ver el IVA o las propinas? Toque aquí.',
              de: 'MWST oder Trinkgeld ansehen? Hier tippen.',
            },
          },
        ],
      },
      time: {
        name: { es: 'Horario', de: 'Arbeitszeit' },
        what: {
          es: 'Aquí ve las horas de cada persona.',
          de: 'Hier sehen Sie die Stunden jeder Person.',
        },
      },
    },
  },
  {
    title: { es: 'Local', de: 'Standort' },
    places: {
      location: {
        name: { es: 'Sede', de: 'Standort' },
        what: {
          es: 'Aquí van los datos del restaurante.',
          de: 'Hier stehen die Angaben zum Restaurant.',
        },
        lesson: 'data',
      },
      floor: {
        name: { es: 'Áreas y mesas', de: 'Bereiche & Tische' },
        what: {
          es: 'Aquí se crean las áreas y las mesas.',
          de: 'Hier legen Sie Bereiche und Tische an.',
        },
        lesson: 'tables',
      },
      devices: {
        name: { es: 'Dispositivos y estaciones', de: 'Geräte & Stationen' },
        what: {
          es: 'Aquí están la caja, la cocina y los celulares.',
          de: 'Hier sind Kasse, Küche und Handys.',
        },
        lesson: 'till',
      },
      users: {
        name: { es: 'Personal', de: 'Mitarbeitende' },
        what: { es: 'Aquí se agregan los empleados.', de: 'Hier fügen Sie das Team hinzu.' },
        lesson: 'people',
      },
    },
  },
  {
    title: { es: 'Carta e inventario', de: 'Speisekarte & Lager' },
    places: {
      products: {
        name: { es: 'Carta', de: 'Speisekarte' },
        what: {
          es: 'Aquí están los platos y sus precios.',
          de: 'Hier sind die Gerichte und ihre Preise.',
        },
        lesson: 'dish',
      },
      categories: {
        name: { es: 'Categorías', de: 'Kategorien' },
        what: { es: 'Aquí están los grupos de la carta.', de: 'Hier sind die Gruppen der Karte.' },
        lesson: 'groups',
      },
      modifiers: {
        name: { es: 'Modificadores', de: 'Zusatzoptionen' },
        what: {
          es: 'Aquí van los extras: la salsa, la guarnición…',
          de: 'Hier sind die Extras: Sauce, Beilage …',
        },
        then: [
          {
            spot: 'main',
            say: {
              es: '¿Quiere agregar uno? Toque «Nuevo grupo».',
              de: 'Etwas hinzufügen? Auf «Neue Gruppe» tippen.',
            },
          },
        ],
      },
      tax: {
        name: { es: 'IVA (MWST)', de: 'MWST' },
        what: { es: 'Aquí están los porcentajes del IVA.', de: 'Hier stehen die MWST-Sätze.' },
      },
      inventory: {
        name: { es: 'Inventario', de: 'Inventar' },
        what: {
          es: 'Aquí ve qué queda en la despensa.',
          de: 'Hier sehen Sie, was noch im Lager ist.',
        },
        then: [
          {
            spot: 'main',
            say: {
              es: '¿Llegó algo nuevo? Toque este botón.',
              de: 'Etwas Neues im Lager? Auf diesen Knopf tippen.',
            },
          },
        ],
      },
    },
  },
  {
    title: { es: 'Clientes y control', de: 'Gäste & Kontrolle' },
    places: {
      customers: {
        name: { es: 'Clientes', de: 'Gäste' },
        what: {
          es: 'Aquí están los clientes que dejaron sus datos.',
          de: 'Hier sind Gäste, die ihre Angaben hinterlassen haben.',
        },
        then: [
          {
            spot: 'main',
            say: {
              es: '¿Quiere agregar uno? Toque este botón.',
              de: 'Jemanden hinzufügen? Auf diesen Knopf tippen.',
            },
          },
        ],
      },
      audit: {
        name: { es: 'Registro de auditoría', de: 'Protokoll' },
        what: { es: 'Aquí ve quién hizo qué.', de: 'Hier sehen Sie, wer was gemacht hat.' },
      },
      syncConflicts: {
        name: { es: 'Conflictos', de: 'Konflikte' },
        what: {
          es: '¿Dos personas cambiaron lo mismo sin internet? Sale aquí.',
          de: 'Zwei haben ohne Internet dasselbe geändert? Es steht hier.',
        },
      },
    },
  },
  {
    title: { es: 'Ajustes', de: 'Einstellungen' },
    places: {
      supportAccess: {
        name: { es: 'Acceso de soporte', de: 'Support-Zugang' },
        what: {
          es: 'Aquí deja entrar a DINOLABS para que le ayude.',
          de: 'Hier lassen Sie DINOLABS zum Helfen herein.',
        },
        lesson: 'help',
      },
      apiKeys: {
        name: { es: 'Claves de API', de: 'API-Schlüssel' },
        what: {
          es: 'Aquí se conectan otros programas. De esto se encarga DINOLABS.',
          de: 'Hier werden andere Programme verbunden. Das macht DINOLABS.',
        },
      },
      brand: {
        name: { es: 'Marca', de: 'Marke' },
        what: {
          es: 'Aquí cambia los colores y el logo.',
          de: 'Hier ändern Sie Farben und Logo.',
        },
        lesson: 'brand',
      },
      plan: {
        name: { es: 'Mi plan', de: 'Mein Plan' },
        what: { es: 'Aquí ve lo que tiene contratado.', de: 'Hier sehen Sie Ihr Abo.' },
        then: [
          {
            spot: 'main',
            say: {
              es: '¿Quiere practicar sin miedo? Toque «Crear práctica».',
              de: 'Ohne Risiko üben? Auf «Übungsbetrieb erstellen» tippen.',
            },
          },
        ],
      },
      account: {
        name: { es: 'Mi cuenta', de: 'Mein Konto' },
        what: {
          es: 'Aquí cambia su idioma y su contraseña.',
          de: 'Hier ändern Sie Sprache und Passwort.',
        },
      },
      help: {
        name: { es: 'Ayuda', de: 'Hilfe' },
        what: { es: 'Aquí están las guías.', de: 'Hier sind die Anleitungen.' },
        then: [
          {
            spot: 'main',
            say: {
              es: '¿Qué quiere aprender? Toque su dibujo.',
              de: 'Was möchten Sie lernen? Auf das Bild tippen.',
            },
          },
        ],
      },
    },
  },
];

const PLACES = Object.assign({}, ...PLACE_GROUPS.map((group) => group.places)) as Record<
  PlaceKey,
  Place
>;

/** A laptop shows the first three groups of the menu; for the others one scrolls it down. */
const isDown = (key: PlaceKey): boolean =>
  PLACE_GROUPS.slice(3).some((group) => group.places[key] !== undefined);

/** From the front page of Zitas to a place of the backoffice, on the computer. */
export function wayTo(key: PlaceKey): EasyStep[] {
  const { name, what } = PLACES[key];
  const down = isDown(key);
  const steps: EasyStep[] = [
    {
      shot: 'front',
      tap: 1,
      whole: true,
      page: '/',
      open: true,
      outside: true,
      say: {
        es: 'En el computador, abra Zitas y toque «Backoffice».',
        de: 'Am Computer Zitas öffnen und auf «Backoffice» tippen.',
      },
    },
    {
      shot: 'login',
      tap: 3,
      outside: true,
      say: {
        es: '¿Le pide su correo? Entre como siempre.',
        de: 'Fragt es nach der E-Mail? Wie immer anmelden.',
      },
    },
    {
      shot: 'office',
      tap: 1,
      whole: true,
      page: '/backoffice',
      say: { es: 'A la izquierda está el menú.', de: 'Links ist das Menü.' },
    },
  ];
  if (down) {
    steps.push({
      shot: 'office-down',
      tap: 1,
      whole: true,
      page: '/backoffice',
      say: { es: 'Baje hasta el final del menú.', de: 'Im Menü ganz nach unten scrollen.' },
    });
  }
  steps.push(
    {
      shot: down ? 'office-down' : 'office',
      tap: key,
      say: { es: `Toque «${name.es}».`, de: `Auf «${name.de}» tippen.` },
    },
    {
      shot: `at-${key}` as ShotId,
      tap: 1,
      whole: true,
      page: key,
      open: true,
      say: { es: `Ya llegó. ${what.es}`, de: `Sie sind da. ${what.de}` },
    },
  );
  return steps.map((step) => ({ ...step, way: true }));
}

/** From the front page to the till or the kitchen screen, on a phone or a tablet. */
export function wayToDevice(device: 'pos' | 'kds'): EasyStep[] {
  const steps: EasyStep[] = [
    {
      shot: 'front-phone',
      tap: device === 'pos' ? 1 : 2,
      whole: true,
      page: '/',
      open: true,
      say:
        device === 'pos'
          ? {
              es: 'En el celular, abra Zitas y toque «Caja y servicio».',
              de: 'Am Handy Zitas öffnen und auf «Kasse & Service» tippen.',
            }
          : {
              es: 'En el celular de la cocina, abra Zitas y toque «Cocina (KDS)».',
              de: 'Am Küchenhandy Zitas öffnen und auf «Küche (KDS)» tippen.',
            },
    },
    {
      shot: 'pin',
      tap: 1,
      whole: true,
      say: { es: '¿Le pide el PIN? Escríbalo.', de: 'Fragt es nach dem PIN? Eintippen.' },
    },
  ];
  return steps.map((step) => ({ ...step, way: true }));
}

/** «Where is everything?»: one short way for each entry of the menu, with the menu's own icon. */
export const WHERE: EasyLesson[] = PLACE_GROUPS.flatMap(({ title: group, places }) =>
  (Object.entries(places) as [PlaceKey, Place][]).map(([key, place]) => ({
    id: `where-${key}`,
    title: place.name,
    icon: key,
    group,
    steps: [
      ...wayTo(key),
      ...(place.then ?? []).map(({ spot, say }): EasyStep => ({
        shot: `at-${key}` as ShotId,
        tap: spot,
        say,
        way: true,
      })),
    ],
    done: {
      es: `Ya sabe dónde está «${place.name.es}».`,
      de: `Sie wissen jetzt, wo «${place.name.de}» ist.`,
    },
    then: place.lesson,
  })),
);
