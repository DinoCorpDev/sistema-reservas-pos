import type { DrawingId } from './drawings';
import type { PlaceKey } from './easy-places';
import type { HelpLanguage } from './manuals';
import type SHOTS from './shots.es.json';

/**
 * The guide in pictures (DEC-062): every step of the written guide as a strip of screenshots and
 * drawings with one short sentence each. `[1]`, `[2]`… in a text are the numbers drawn on its
 * screenshot, in the same order. The long text of the step stays one tap away.
 */
export type ShotId = keyof typeof SHOTS;
export type InBoth = Record<HelpLanguage, string>;

export type GuidePicture = { text: InBoth } & (
  | {
      shot: ShotId;
      /** Only this place of the screenshot, by its name, as [1] (DEC-064). */
      spot?: string;
      drawing?: undefined;
    }
  | { drawing: DrawingId; shot?: undefined; spot?: undefined }
);

export interface PictureStep {
  /** What one has at the end of the step, in one line. */
  goal: InBoth;
  pictures: GuidePicture[];
}

export interface GuideStage {
  title: InBoth;
  text: InBoth;
  /** Numbers of the first and the last step. */
  from: number;
  to: number;
}

export const GUIDE_STAGES: GuideStage[] = [
  {
    title: { es: 'Preparar', de: 'Einrichten' },
    text: { es: 'En el computador, una sola vez', de: 'Am Computer, nur einmal' },
    from: 1,
    to: 8,
  },
  {
    title: { es: 'Conectar', de: 'Verbinden' },
    text: { es: 'Los celulares y las tablets', de: 'Die Handys und Tablets' },
    from: 9,
    to: 12,
  },
  {
    title: { es: 'Cada día', de: 'Jeden Tag' },
    text: { es: 'Abrir, vender y cerrar', de: 'Öffnen, verkaufen, abschliessen' },
    from: 13,
    to: 15,
  },
  {
    title: { es: 'Si algo pasa', de: 'Wenn etwas ist' },
    text: { es: 'Sin internet, cambios, ayuda', de: 'Kein Internet, Änderungen, Hilfe' },
    from: 16,
    to: 18,
  },
];

export const GUIDE_WORDS: Record<
  HelpLanguage,
  {
    stages: string;
    numbers: string;
    details: string;
    step: string;
    restaurant: string;
    enlarge: string;
  }
> = {
  es: {
    stages: 'Son 4 partes. Toque una para ir allá.',
    numbers: 'Los números de las imágenes dicen qué tocar y en qué orden.',
    details: 'Más detalles',
    step: 'Paso',
    restaurant: 'El restaurante y las personas de las imágenes son un ejemplo.',
    enlarge: 'Ver en grande',
  },
  de: {
    stages: 'Es sind 4 Teile. Tippen Sie auf einen, um dorthin zu springen.',
    numbers: 'Die Zahlen in den Bildern zeigen, was Sie antippen und in welcher Reihenfolge.',
    details: 'Mehr Details',
    step: 'Schritt',
    restaurant: 'Das Restaurant und die Personen auf den Bildern sind ein Beispiel.',
    enlarge: 'Gross ansehen',
  },
};

/** Step 0, only in the support console. */
export const CONSOLE_PICTURES: PictureStep = {
  goal: {
    es: 'El restaurante existe y usted tiene el correo y la contraseña para entregar.',
    de: 'Das Restaurant ist angelegt, und Sie haben E-Mail und Passwort zum Weitergeben.',
  },
  pictures: [
    {
      shot: 'console-new',
      text: {
        es: 'En «Organizaciones», toque [1] «Nuevo restaurante».',
        de: 'Unter «Organisationen» auf [1] «Neues Restaurant» tippen.',
      },
    },
    {
      shot: 'console-organization',
      text: {
        es: 'Escriba [1] el nombre del restaurante y, debajo, su razón social. Luego [2] «Siguiente».',
        de: '[1] Name des Restaurants und darunter die Firma eingeben. Dann [2] «Weiter».',
      },
    },
    {
      shot: 'console-location',
      text: {
        es: 'Escriba [1] la dirección y marque al menos dos idiomas. Luego [2] «Siguiente».',
        de: '[1] Adresse eingeben und mindestens zwei Sprachen wählen. Dann [2] «Weiter».',
      },
    },
    {
      shot: 'console-owner',
      text: {
        es: 'El nombre y [1] el correo de quien va a manejar el restaurante. Luego [2] «Siguiente» y «Crear restaurante».',
        de: 'Name und [1] E-Mail der Person, die das Restaurant führt. Dann [2] «Weiter» und «Restaurant anlegen».',
      },
    },
    {
      shot: 'console-password',
      text: {
        es: 'Aparece [1] la contraseña temporal. Cópiela con [2]: solo se ve esta vez. Désela a esa persona por teléfono.',
        de: 'Hier steht [1] das temporäre Passwort. Mit [2] kopieren: Es erscheint nur dieses eine Mal. Geben Sie es der Person am Telefon.',
      },
    },
  ],
};

/** The entry of the menu that a step starts from, on the whole screen of the backoffice. */
const inMenu = (spot: PlaceKey, es: string, de: string, down = false): GuidePicture => ({
  shot: down ? 'office-down' : 'office',
  spot,
  text: down
    ? {
        es: `Cómo llegar: en el computador, baje en el menú de la izquierda y toque [1] «${es}».`,
        de: `So kommen Sie hin: am Computer im Menü links nach unten scrollen und auf [1] «${de}» tippen.`,
      }
    : {
        es: `Cómo llegar: en el computador, en el menú de la izquierda, toque [1] «${es}».`,
        de: `So kommen Sie hin: am Computer im Menü links auf [1] «${de}» tippen.`,
      },
});
const DEVICES = inMenu('devices', 'Dispositivos y estaciones', 'Geräte & Stationen');

/** Steps 1 to 18, in the order of the written guide. */
export const SETUP_PICTURES: PictureStep[] = [
  {
    goal: { es: 'Tiene todo sobre la mesa.', de: 'Alles liegt bereit.' },
    pictures: [
      {
        drawing: 'overview',
        text: {
          es: 'Así funciona: usted configura en el computador, y los celulares o tablets trabajan por internet.',
          de: 'So funktioniert es: Sie richten am Computer ein, und die Handys oder Tablets arbeiten über das Internet.',
        },
      },
      {
        drawing: 'internet',
        text: {
          es: 'Un wifi estable. Y un celular con datos, por si el wifi se cae.',
          de: 'Ein stabiles WLAN. Und ein Handy mit Daten, falls das WLAN ausfällt.',
        },
      },
      {
        drawing: 'devices',
        text: {
          es: 'Un celular o tablet para la caja y otro para la cocina, con cargador.',
          de: 'Ein Handy oder Tablet für die Kasse und eines für die Küche, mit Ladegerät.',
        },
      },
      {
        drawing: 'terminal',
        text: {
          es: 'El terminal de tarjetas de siempre. Trabaja aparte: no se conecta a la caja.',
          de: 'Ihr gewohntes Kartenterminal. Es arbeitet für sich und wird nicht mit der Kasse verbunden.',
        },
      },
      {
        drawing: 'papers',
        text: {
          es: 'Los datos del restaurante con el UID, la carta con precios y alérgenos, y la lista del personal.',
          de: 'Die Angaben zum Restaurant mit UID, die Karte mit Preisen und Allergenen und die Personalliste.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'Está adentro y tiene su propia contraseña.',
      de: 'Sie sind angemeldet und haben Ihr eigenes Passwort.',
    },
    pictures: [
      {
        shot: 'front',
        text: {
          es: 'En el computador, abra la dirección que le dieron y toque [1] «Backoffice».',
          de: 'Am Computer die Adresse öffnen, die Sie erhalten haben, und auf [1] «Backoffice» tippen.',
        },
      },
      {
        shot: 'login',
        text: {
          es: 'Escriba [1] su correo y [2] la contraseña temporal. Toque [3].',
          de: '[1] E-Mail und [2] vorläufiges Passwort eingeben, dann [3].',
        },
      },
      {
        shot: 'password',
        text: {
          es: 'Invente una contraseña nueva, de 10 letras o números o más. Escríbala dos veces, [1] y [2], y toque [3].',
          de: 'Ein neues Passwort mit mindestens 10 Zeichen ausdenken. Zweimal eingeben, [1] und [2], dann [3].',
        },
      },
      {
        shot: 'checklist',
        text: {
          es: 'Esta lista le dice qué falta. Toque [1] «Abrir» en cada punto naranja: los pasos 3 a 8 la completan.',
          de: 'Diese Liste zeigt, was noch fehlt. Bei jedem orangen Punkt auf [1] «Öffnen» tippen: Die Schritte 3 bis 8 füllen sie aus.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'El recibo sale con los datos correctos.',
      de: 'Auf dem Beleg stehen die richtigen Angaben.',
    },
    pictures: [
      inMenu('location', 'Sede', 'Standort'),
      {
        shot: 'location',
        text: {
          es: 'En «Sede», revise [1] el nombre y escriba [2] el número UID. Al final de la página, «Guardar».',
          de: 'Unter «Standort» [1] den Namen prüfen und [2] die UID-Nummer eingeben. Unten auf der Seite «Speichern».',
        },
      },
      {
        shot: 'cash-setting',
        text: {
          es: 'Más abajo, en [1] «Cobro en efectivo», deje «Solo en caja»: es lo más simple.',
          de: 'Weiter unten bei [1] «Bargeld kassieren» am besten «Nur an der Kasse» wählen: So ist es am einfachsten.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'La caja muestra sus mesas como están en el local.',
      de: 'Die Kasse zeigt Ihre Tische so, wie sie im Lokal stehen.',
    },
    pictures: [
      inMenu('floor', 'Áreas y mesas', 'Bereiche & Tische'),
      {
        shot: 'area',
        text: {
          es: 'En «Áreas y mesas», «Nueva área». Escriba [1] un nombre, por ejemplo «Salón», y [2] guarde.',
          de: 'Unter «Bereiche & Tische» auf «Neuer Bereich». [1] Namen eingeben, zum Beispiel «Gaststube», und [2] speichern.',
        },
      },
      {
        shot: 'table',
        text: {
          es: '«Nueva mesa»: [1] el número de la mesa y [2] cuántas personas caben. [3] Guarde. Repita con cada mesa.',
          de: '«Neuer Tisch»: [1] Tischnummer und [2] Anzahl Plätze. [3] Speichern. Für jeden Tisch wiederholen.',
        },
      },
      {
        shot: 'floor-plan',
        text: {
          es: 'En «Plano de mesas», arrastre cada mesa [1] a su lugar y toque [2] «Guardar plano».',
          de: 'Im «Tischplan» jeden Tisch [1] an seinen Platz ziehen und auf [2] «Plan speichern» tippen.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'El sistema sabe a dónde mandar los pedidos.',
      de: 'Das System weiss, wohin die Bestellungen gehen.',
    },
    pictures: [
      DEVICES,
      {
        shot: 'station',
        text: {
          es: 'En «Dispositivos y estaciones» → «Estaciones de cocina», «Nueva estación». Escriba [1] «Cocina» y [2] guarde. Deje la impresora vacía.',
          de: 'Unter «Geräte & Stationen» → «Küchenstationen» auf «Neue Station». [1] «Küche» eingeben und [2] speichern. Den Drucker leer lassen.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'Sus platos están en la caja, con precio.',
      de: 'Ihre Gerichte sind an der Kasse, mit Preis.',
    },
    pictures: [
      inMenu('categories', 'Categorías', 'Kategorien'),
      {
        shot: 'category',
        text: {
          es: 'Primero los grupos: «Categorías» → «Nueva categoría». Escriba [1] «Platos» y [2] guarde. Luego entradas, postres, bebidas…',
          de: 'Zuerst die Gruppen: «Kategorien» → «Neue Kategorie». [1] «Hauptgerichte» eingeben und [2] speichern. Dann Vorspeisen, Desserts, Getränke …',
        },
      },
      inMenu('products', 'Carta', 'Speisekarte'),
      {
        shot: 'dish',
        text: {
          es: '«Carta» → «Nuevo plato»: [1] el nombre y [2] el precio que paga el cliente, con el IVA ya incluido. Toque [3].',
          de: '«Speisekarte» → «Neues Gericht»: [1] Name und [2] Preis, den der Gast bezahlt, MWST schon inbegriffen. Dann [3].',
        },
      },
      {
        shot: 'dish-station',
        text: {
          es: 'Muy importante: en la pestaña [1] «Estaciones», marque [2] «Cocina» y [3] guarde. Sin esto, la cocina no ve el pedido.',
          de: 'Ganz wichtig: im Register [1] «Stationen» [2] «Küche» ankreuzen und [3] speichern. Sonst sieht die Küche die Bestellung nicht.',
        },
      },
      {
        shot: 'dish-allergens',
        text: {
          es: 'En «Alérgenos y origen», marque lo que lleva el plato y confirme [1], también si no lleva ninguno.',
          de: 'Unter «Allergene & Herkunft» ankreuzen, was enthalten ist, und [1] bestätigen, auch wenn es nichts ist.',
        },
      },
      {
        drawing: 'send-menu',
        text: {
          es: '¿Son muchos platos? Mande la carta a DINOLABS en Excel o PDF y se carga de una vez.',
          de: 'Viele Gerichte? Schicken Sie die Karte als Excel oder PDF an DINOLABS: Sie wird in einem Schritt geladen.',
        },
      },
    ],
  },
  {
    goal: { es: 'Cada persona tiene su PIN.', de: 'Jede Person hat ihren PIN.' },
    pictures: [
      {
        drawing: 'pins',
        text: {
          es: 'Cada persona entra con su propio PIN. El PIN no se presta.',
          de: 'Jede Person meldet sich mit ihrem eigenen PIN an. Der PIN wird nie weitergegeben.',
        },
      },
      inMenu('users', 'Personal', 'Mitarbeitende'),
      {
        shot: 'person',
        text: {
          es: '«Personal» → «Nueva persona»: [1] el nombre, [2] un PIN de 4 a 6 números y [3] lo que hace. Toque [4] «Crear».',
          de: '«Mitarbeitende» → «Neue Person»: [1] Name, [2] PIN mit 4 bis 6 Ziffern und [3] die Aufgabe. Auf [4] «Erstellen» tippen.',
        },
      },
      {
        shot: 'own-pin',
        text: {
          es: 'Hace falta al menos una persona de «Gerencia» y una de «Cocina». Para ponerse un PIN a usted, toque el # [1] en su fila. ¿No lo ve? Deslice la tabla hacia la derecha.',
          de: 'Es braucht mindestens eine Person für «Geschäftsführung» und eine für «Küche». Für Ihren eigenen PIN in Ihrer Zeile auf das # [1] tippen. Nicht zu sehen? Die Tabelle nach rechts schieben.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'La caja y la cocina están en la lista, listas para vincular.',
      de: 'Kasse und Küche stehen in der Liste, bereit zum Koppeln.',
    },
    pictures: [
      DEVICES,
      {
        shot: 'device-till',
        text: {
          es: '«Dispositivos y estaciones» → «Nuevo dispositivo». La caja: [1] nombre «Caja 1», [2] tipo «Caja», prefijo K1. [3] Guarde.',
          de: '«Geräte & Stationen» → «Neues Gerät». Die Kasse: [1] Name «Kasse 1», [2] Typ «Kasse», Präfix K1. [3] Speichern.',
        },
      },
      {
        shot: 'device-kitchen',
        text: {
          es: 'Otra vez «Nuevo dispositivo». La cocina: [1] tipo «Pantalla de cocina (KDS)», [2] estación «Cocina», prefijo KD1. [3] Guarde.',
          de: 'Nochmals «Neues Gerät». Die Küche: [1] Typ «Küchenbildschirm (KDS)», [2] Station «Küche», Präfix KD1. [3] Speichern.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'El celular o la tablet ya es la caja (o la cocina).',
      de: 'Das Handy oder Tablet ist jetzt die Kasse (oder die Küche).',
    },
    pictures: [
      DEVICES,
      {
        shot: 'devices',
        text: {
          es: 'En el computador, junto a «Caja 1», toque [1] «Vincular». ¿No lo ve? Deslice la tabla hacia la derecha.',
          de: 'Am Computer bei «Kasse 1» auf [1] «Koppeln» tippen. Nicht zu sehen? Die Tabelle nach rechts schieben.',
        },
      },
      {
        shot: 'pairing-code',
        text: {
          es: 'Aparecen [1] un QR, para Android, y [2] un código, para iPhone. Duran 15 minutos.',
          de: 'Es erscheinen [1] ein QR-Code, für Android, und [2] ein Code, fürs iPhone. Beide gelten 15 Minuten.',
        },
      },
      {
        drawing: 'scan-android',
        text: {
          es: 'Android: abra la cámara, apunte al QR y toque el enlace. ¡Listo! Después, en Chrome: menú ⋮ → «Instalar app».',
          de: 'Android: Kamera öffnen, auf den QR-Code richten und auf den Link tippen. Fertig! Danach in Chrome: Menü ⋮ → «App installieren».',
        },
      },
      {
        drawing: 'iphone-no-qr',
        text: {
          es: 'iPhone o iPad: no escanee el QR. Se hace en los tres pasos que siguen.',
          de: 'iPhone oder iPad: den QR-Code nicht scannen. Es geht in den drei Schritten, die folgen.',
        },
      },
      {
        drawing: 'iphone-share',
        text: {
          es: 'iPhone, uno: en Safari abra la dirección con /pos al final (/kds para la cocina). Toque compartir → «Agregar a inicio».',
          de: 'iPhone, eins: in Safari die Adresse mit /pos am Ende öffnen (/kds für die Küche). Auf Teilen tippen → «Zum Home-Bildschirm».',
        },
      },
      {
        drawing: 'iphone-icon',
        text: {
          es: 'iPhone, dos: abra la app con el ícono nuevo. Desde hoy, siempre por ahí.',
          de: 'iPhone, zwei: die App über das neue Symbol öffnen. Ab heute immer dort.',
        },
      },
      {
        shot: 'phone-code',
        text: {
          es: 'iPhone, tres: escriba [1] el código que muestra el computador y toque [2] «Vincular».',
          de: 'iPhone, drei: [1] den Code vom Computer eingeben und auf [2] «Koppeln» tippen.',
        },
      },
      {
        shot: 'pin-language',
        text: {
          es: '¿La pantalla sale en otro idioma? Toque el globo [1] y elija el suyo.',
          de: 'Eine andere Sprache? Auf die Weltkugel [1] tippen und Ihre wählen.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'El equipo practicó sin miedo: nada de esto cuenta.',
      de: 'Das Team hat ohne Risiko geübt: Nichts davon zählt.',
    },
    pictures: [
      inMenu('plan', 'Mi plan', 'Mein Plan', true),
      {
        shot: 'practice',
        text: {
          es: 'En «Mi plan», toque [1] «Crear práctica»: una copia del restaurante para ensayar.',
          de: 'Unter «Mein Plan» auf [1] «Übungsbetrieb erstellen» tippen: eine Kopie des Restaurants zum Üben.',
        },
      },
      {
        shot: 'practice-devices',
        text: {
          es: 'Vincule los celulares desde aquí [1], como en el paso 9. Al terminar de practicar, toque [2] «Copiar de nuevo».',
          de: 'Die Handys von hier aus koppeln [1], wie in Schritt 9. Nach dem Üben auf [2] «Neu kopieren» tippen.',
        },
      },
      {
        shot: 'practice-band',
        text: {
          es: 'Mientras vea la franja naranja [1], nada es real: pida, cobre y equivóquese tranquilo.',
          de: 'Solange Sie das orange Band [1] sehen, ist nichts echt: Bestellen, kassieren und Fehler machen ist erlaubt.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'La caja, la cocina y los meseros están conectados.',
      de: 'Kasse, Küche und Service sind verbunden.',
    },
    pictures: [
      DEVICES,
      {
        shot: 'devices',
        text: {
          es: 'Ahora de verdad: vincule la caja con [1], y haga lo mismo con la cocina, como en el paso 9.',
          de: 'Jetzt richtig: die Kasse mit [1] koppeln und dasselbe mit der Küche tun, wie in Schritt 9.',
        },
      },
      {
        drawing: 'kitchen-stand',
        text: {
          es: 'El celular o tablet de la cocina va en un soporte, enchufado y siempre encendido: ahí llegan los pedidos.',
          de: 'Das Handy oder Tablet der Küche steht in einer Halterung, am Strom und immer an: Dort kommen die Bestellungen an.',
        },
      },
      {
        shot: 'phone-button',
        text: {
          es: '¿Un mesero usa su propio celular? En la caja, toque el teléfono [1].',
          de: 'Benutzt der Service das eigene Handy? An der Kasse auf das Telefon [1] tippen.',
        },
      },
      {
        shot: 'phone-qr',
        text: {
          es: 'El mesero apunta la cámara de su celular a este QR [1]. Aquí sí sirve también con iPhone.',
          de: 'Die Servicekraft richtet die Kamera ihres Handys auf diesen QR-Code [1]. Hier geht es auch mit dem iPhone.',
        },
      },
      {
        shot: 'phone-pin',
        text: {
          es: 'Escribe su PIN [1] y ya puede tomar pedidos. Al irse, toca «Cerrar sesión».',
          de: 'PIN eingeben [1], und schon kann sie Bestellungen aufnehmen. Am Schluss auf «Abmelden» tippen.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'El restaurante está abierto en el sistema.',
      de: 'Das Restaurant ist im System offen.',
    },
    pictures: [
      inMenu('overview', 'Resumen', 'Übersicht'),
      {
        shot: 'activate',
        text: {
          es: 'Cuando la lista esté completa, y el día que empieza a vender de verdad, toque [1] «Activar operación».',
          de: 'Ist die Liste vollständig und beginnen Sie wirklich zu verkaufen, auf [1] «Betrieb aktivieren» tippen.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'La caja está abierta y lista para cobrar.',
      de: 'Die Kasse ist offen und bereit.',
    },
    pictures: [
      {
        shot: 'front-phone',
        text: {
          es: 'Cómo llegar: en el celular o la tablet, abra Zitas. En la caja, toque [1]; en la cocina, [2].',
          de: 'So kommen Sie hin: am Handy oder Tablet Zitas öffnen. An der Kasse auf [1] tippen, in der Küche auf [2].',
        },
      },
      {
        shot: 'pin',
        text: {
          es: 'Escriba su PIN [1] y toque [2] «Desbloquear».',
          de: 'Ihren PIN eingeben [1] und auf [2] «Entsperren» tippen.',
        },
      },
      {
        shot: 'clock-in',
        text: {
          es: 'Cada persona, al llegar, toca [1] «Empezar turno»: así cuentan sus horas.',
          de: 'Jede Person tippt beim Kommen auf [1] «Einstempeln»: So zählen ihre Stunden.',
        },
      },
      {
        drawing: 'cash-count',
        text: {
          es: 'El gerente cuenta los billetes y las monedas con los que empieza la caja.',
          de: 'Die Geschäftsführung zählt die Noten und Münzen, mit denen die Kasse beginnt.',
        },
      },
      {
        shot: 'cash-count',
        text: {
          es: 'En [1] «Caja», escriba cuántos hay de cada uno. Aquí [2]: cinco billetes de 20.',
          de: 'Unter [1] «Kasse» eingeben, wie viele es von jedem sind. Hier [2]: fünf Zwanzigernoten.',
        },
      },
      {
        shot: 'cash-open',
        text: {
          es: 'Baje y toque [1]. Sin esto no se puede cobrar en efectivo.',
          de: 'Nach unten scrollen und auf [1] tippen. Ohne das kann kein Bargeld angenommen werden.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'Del pedido al cobro, sin papel.',
      de: 'Von der Bestellung bis zum Kassieren, ohne Papier.',
    },
    pictures: [
      {
        drawing: 'order-way',
        text: {
          es: 'El camino de un pedido: el mesero pide, la cocina lo ve, se sirve y se cobra.',
          de: 'Der Weg einer Bestellung: Der Service bestellt, die Küche sieht es, es wird serviert und kassiert.',
        },
      },
      {
        shot: 'floor',
        text: { es: 'Toque la mesa [1].', de: 'Den Tisch antippen [1].' },
      },
      {
        shot: 'guests',
        text: {
          es: 'Diga cuántas personas son y toque [1] «Abrir».',
          de: 'Anzahl Gäste wählen und auf [1] «Öffnen» tippen.',
        },
      },
      {
        shot: 'add',
        text: {
          es: 'Elija el grupo [1] y toque cada plato [2]: un toque, uno. Lo pedido está en [3] «Comanda».',
          de: 'Gruppe wählen [1] und jedes Gericht antippen [2]: einmal tippen, eines. Das Bestellte steht unter [3] «Bon».',
        },
      },
      {
        shot: 'send',
        text: {
          es: 'Revise y toque [1] «Enviar». El pedido se va a la cocina.',
          de: 'Prüfen und auf [1] «Senden» tippen. Die Bestellung geht in die Küche.',
        },
      },
      {
        shot: 'kitchen',
        text: {
          es: 'En la cocina: [1] «Empezar» al cocinar y [2] «Listo» al terminar.',
          de: 'In der Küche: [1] «Beginnen» beim Start und [2] «Fertig» am Schluss.',
        },
      },
      {
        shot: 'served',
        text: {
          es: 'Lleve los platos a la mesa y toque [1] «Servido».',
          de: 'Die Teller an den Tisch bringen und auf [1] «Serviert» tippen.',
        },
      },
      {
        shot: 'pay',
        text: {
          es: '¿Piden la cuenta? Toque [1] «Cobrar».',
          de: 'Die Gäste möchten zahlen? Auf [1] «Bezahlen» tippen.',
        },
      },
      {
        shot: 'payment',
        text: {
          es: 'Elija [1] «Efectivo» o [2] «Tarjeta» y toque [3] «Confirmar pago».',
          de: '[1] «Bar» oder [2] «Karte» wählen und auf [3] «Zahlung bestätigen» tippen.',
        },
      },
      {
        drawing: 'pay-card',
        text: {
          es: 'Con tarjeta: primero se pasa en el terminal; después se marca en la caja.',
          de: 'Mit Karte: zuerst am Terminal bezahlen lassen, dann an der Kasse erfassen.',
        },
      },
      {
        shot: 'receipt',
        text: {
          es: 'Sale el recibo. Toque [1] «Listo» y la mesa queda libre.',
          de: 'Der Beleg erscheint. Auf [1] «Fertig» tippen, und der Tisch ist wieder frei.',
        },
      },
    ],
  },
  {
    goal: { es: 'El día queda cerrado y cuadrado.', de: 'Der Tag ist abgeschlossen und stimmt.' },
    pictures: [
      {
        shot: 'nav-cash',
        text: {
          es: 'Cómo llegar: en la caja, toque [1] «Caja», abajo.',
          de: 'So kommen Sie hin: an der Kasse unten auf [1] «Kasse» tippen.',
        },
      },
      {
        shot: 'close-shift',
        text: {
          es: 'Con todas las mesas cobradas, vaya a «Caja» y toque [1] «Cerrar turno».',
          de: 'Sind alle Tische kassiert, zu «Kasse» gehen und auf [1] «Schicht abschliessen» tippen.',
        },
      },
      {
        shot: 'close-count',
        text: {
          es: 'Cuente el efectivo, igual que en la mañana, y toque [1]. Si no cuadra, escriba por qué.',
          de: 'Das Bargeld zählen, wie am Morgen, und auf [1] tippen. Stimmt es nicht, den Grund angeben.',
        },
      },
      {
        shot: 'close-day',
        text: {
          es: 'Ahora el día completo: toque [1] «Cierre del día».',
          de: 'Jetzt der ganze Tag: auf [1] «Tagesabschluss» tippen.',
        },
      },
      {
        shot: 'close-pin',
        text: {
          es: 'El gerente escribe su PIN [1] y toca [2] «Continuar».',
          de: 'Die Geschäftsführung gibt ihren PIN ein [1] und tippt auf [2] «Weiter».',
        },
      },
      {
        shot: 'close-terminal',
        text: {
          es: 'Mire el total del día en el terminal de tarjetas y escríbalo en [1]. Luego toque [2].',
          de: 'Das Tagestotal am Kartenterminal ablesen und bei [1] eingeben. Dann auf [2] tippen.',
        },
      },
      {
        shot: 'day-closed',
        text: {
          es: '¡Día cerrado! Aquí está cuánto se vendió. Este cierre ya no se cambia.',
          de: 'Tag abgeschlossen! Hier steht der Umsatz. Dieser Abschluss wird nicht mehr geändert.',
        },
      },
      {
        shot: 'clock-out',
        text: {
          es: 'Cada persona, al irse, toca [1] sus iniciales y [2] «Terminar mi turno».',
          de: 'Jede Person tippt beim Gehen auf [1] ihre Initialen und [2] «Ausstempeln».',
        },
      },
      {
        drawing: 'good-night',
        text: {
          es: 'Deje todos los celulares y tablets cargando para mañana.',
          de: 'Alle Handys und Tablets für morgen am Strom lassen.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'Sigue vendiendo aunque no haya internet.',
      de: 'Sie verkaufen weiter, auch ohne Internet.',
    },
    pictures: [
      {
        drawing: 'cloud-colours',
        text: {
          es: 'Mire la nube de arriba. Verde: todo bien. Amarilla: no hay internet.',
          de: 'Auf die Wolke oben achten. Grün: alles gut. Gelb: kein Internet.',
        },
      },
      {
        shot: 'offline',
        text: {
          es: 'Con la nube amarilla [1] puede seguir pidiendo y cobrando. El número es lo que falta por enviar: sale solo.',
          de: 'Bei gelber Wolke [1] können Sie weiter bestellen und kassieren. Die Zahl zeigt, was noch gesendet wird: Das geht von selbst.',
        },
      },
      {
        drawing: 'carry-ticket',
        text: {
          es: 'Ojo: la cocina no ve los pedidos nuevos. El mesero los lleva en persona.',
          de: 'Achtung: Die Küche sieht neue Bestellungen nicht. Der Service bringt sie persönlich.',
        },
      },
      {
        drawing: 'hotspot',
        text: {
          es: 'Para volver rápido: comparta internet desde un celular con datos.',
          de: 'Schnell wieder online: Internet von einem Handy mit Daten teilen (Hotspot).',
        },
      },
      {
        drawing: 'never-delete',
        text: {
          es: 'Nunca borre los datos del navegador ni desinstale la app: ahí está lo que falta por enviar.',
          de: 'Nie Browserdaten löschen oder die App deinstallieren: Dort liegt, was noch nicht gesendet ist.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'Sabe cuánto vendió y qué mandar a la fiduciaria.',
      de: 'Sie kennen Ihren Umsatz und die Zahlen für die Treuhand.',
    },
    pictures: [
      inMenu('reports', 'Reportes', 'Berichte'),
      {
        shot: 'reports',
        text: {
          es: 'En «Reportes» están las ventas, el IVA y las propinas. Cambie de tema en [1]. En «Exportar» están los archivos para la fiduciaria.',
          de: 'Unter «Berichte» stehen Umsatz, MWST und Trinkgeld. Das Thema wechseln Sie bei [1]. Unter «Export» sind die Dateien für die Treuhand.',
        },
      },
    ],
  },
  {
    goal: {
      es: 'Resuelve lo de todos los días sin llamar.',
      de: 'Sie lösen das Alltägliche ohne Anruf.',
    },
    pictures: [
      inMenu('products', 'Carta', 'Speisekarte'),
      {
        shot: 'sold-out',
        text: {
          es: '¿Se acabó un plato? En «Carta», toque [1] «Disponible» en su fila y elija hasta cuándo.',
          de: 'Ein Gericht ist aus? In der «Speisekarte» in seiner Zeile auf [1] «Verfügbar» tippen und wählen, bis wann.',
        },
      },
      DEVICES,
      {
        shot: 'deactivate',
        text: {
          es: '¿Se perdió un celular? En «Dispositivos y estaciones», toque el botón de apagar [1] en su fila. Deja de servir al instante.',
          de: 'Ein Handy ist weg? Unter «Geräte & Stationen» in seiner Zeile auf das Ausschalt-Symbol [1] tippen. Es funktioniert sofort nicht mehr.',
        },
      },
      inMenu('supportAccess', 'Acceso de soporte', 'Support-Zugang', true),
      {
        shot: 'support-access',
        text: {
          es: '¿Necesita ayuda? En «Acceso de soporte», toque [1] y DINOLABS podrá entrar a ayudarle por el tiempo que usted elija.',
          de: 'Hilfe nötig? Unter «Support-Zugang» auf [1] tippen: DINOLABS kann Ihnen dann helfen, so lange Sie es erlauben.',
        },
      },
    ],
  },
];
