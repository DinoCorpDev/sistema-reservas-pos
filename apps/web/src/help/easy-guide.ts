import type { DrawingId } from './drawings';
import type { HelpLanguage } from './manuals';
import type { InBoth, ShotId } from './picture-guide';

/**
 * The guide one tap at a time (DEC-063): one picture, one short sentence, «Next». The reader picks
 * what to do and only sees that. Every step is a single tap or a single thing to look at, so a
 * lesson never says "and then".
 */
export interface EasyStep {
  say: InBoth;
  shot?: ShotId;
  /** What to tap on the screenshot: the number of its mark, or the name of one of its spots. */
  tap?: number | string;
  drawing?: DrawingId;
}

export interface EasyLesson {
  id: string;
  title: InBoth;
  drawing: DrawingId;
  steps: EasyStep[];
  /** What the reader has achieved. */
  done: InBoth;
}

export interface EasyTopic {
  id: string;
  title: InBoth;
  hint: InBoth;
  drawing: DrawingId;
  /** The lessons go one after the other, with their number. */
  inOrder?: boolean;
  lessons: EasyLesson[];
}

const tap = (shot: ShotId, spot: number | string, es: string, de: string): EasyStep => ({
  shot,
  tap: spot,
  say: { es, de },
});
const look = (shot: ShotId, es: string, de: string): EasyStep => ({ shot, say: { es, de } });
const draw = (drawing: DrawingId, es: string, de: string): EasyStep => ({
  drawing,
  say: { es, de },
});

const DAY: EasyLesson[] = [
  {
    id: 'open',
    title: { es: 'Abrir la caja', de: 'Kasse öffnen' },
    drawing: 'cash-count',
    done: { es: 'La caja está abierta. Ya puede vender.', de: 'Die Kasse ist offen.' },
    steps: [
      tap('pin', 1, 'Escriba su PIN.', 'Ihren PIN eintippen.'),
      tap('pin', 2, 'Toque «Desbloquear».', 'Auf «Entsperren» tippen.'),
      tap('clock-in', 1, 'Toque «Empezar turno».', 'Auf «Einstempeln» tippen.'),
      tap('nav-cash', 1, 'Toque «Caja», abajo.', 'Unten auf «Kasse» tippen.'),
      draw('cash-count', 'Cuente el dinero que hay.', 'Das Geld in der Kasse zählen.'),
      tap(
        'cash-count',
        2,
        '¿Cuántos billetes de 20 hay? Escríbalo. Igual con los demás.',
        'Wie viele Zwanzigernoten sind es? Eintippen. Genauso bei den anderen.',
      ),
      tap(
        'cash-open',
        1,
        'Baje y toque el botón grande.',
        'Nach unten und auf den grossen Knopf tippen.',
      ),
    ],
  },
  {
    id: 'order',
    title: { es: 'Tomar un pedido', de: 'Bestellung aufnehmen' },
    drawing: 'take-order',
    done: { es: 'La cocina ya tiene el pedido.', de: 'Die Küche hat die Bestellung.' },
    steps: [
      tap('floor', 1, 'Toque la mesa.', 'Auf den Tisch tippen.'),
      tap(
        'guests',
        'more',
        '¿Cuántas personas son? Toque + para sumar.',
        'Wie viele Gäste sind es? Mit + mehr.',
      ),
      tap('guests', 1, 'Toque «Abrir».', 'Auf «Öffnen» tippen.'),
      tap('add', 1, '¿Qué piden? Toque el grupo.', 'Was möchten sie? Auf die Gruppe tippen.'),
      tap(
        'add',
        2,
        'Toque el plato. ¿Quieren dos? Toque dos veces.',
        'Auf das Gericht tippen. Zwei davon? Zweimal tippen.',
      ),
      tap('add', 3, '¿Ya está todo? Toque «Comanda».', 'Alles dabei? Auf «Bon» tippen.'),
      tap('send', 1, 'Toque «Enviar».', 'Auf «Senden» tippen.'),
    ],
  },
  {
    id: 'cook',
    title: { es: 'Cocinar', de: 'Kochen' },
    drawing: 'cook',
    done: { es: 'El mesero ya sabe que está listo.', de: 'Der Service weiss: Es ist fertig.' },
    steps: [
      look('kitchen', 'Aquí llega el pedido.', 'Hier kommt die Bestellung an.'),
      tap(
        'kitchen',
        1,
        '¿Va a cocinar? Toque «Empezar».',
        'Sie kochen jetzt? Auf «Beginnen» tippen.',
      ),
      tap('kitchen', 2, '¿Ya está? Toque «Listo».', 'Fertig gekocht? Auf «Fertig» tippen.'),
    ],
  },
  {
    id: 'serve',
    title: { es: 'Llevar los platos', de: 'Servieren' },
    drawing: 'serve',
    done: { es: 'La mesa ya tiene su comida.', de: 'Das Essen ist am Tisch.' },
    steps: [
      draw('serve', 'Lleve los platos a la mesa.', 'Die Teller an den Tisch bringen.'),
      tap('floor-busy', 1, 'Toque la mesa.', 'Auf den Tisch tippen.'),
      tap('served', 1, 'Toque «Servido».', 'Auf «Serviert» tippen.'),
    ],
  },
  {
    id: 'cash',
    title: { es: 'Cobrar en efectivo', de: 'Bar kassieren' },
    drawing: 'pay-cash',
    done: { es: 'La mesa quedó libre.', de: 'Der Tisch ist wieder frei.' },
    steps: [
      tap('floor-busy', 1, 'Toque la mesa.', 'Auf den Tisch tippen.'),
      tap('pay', 1, 'Toque «Cobrar».', 'Auf «Bezahlen» tippen.'),
      tap('payment', 1, 'Toque «Efectivo».', 'Auf «Bar» tippen.'),
      tap(
        'payment',
        'note',
        '¿Qué billete le dan? Tóquelo.',
        'Welche Note bekommen Sie? Darauf tippen.',
      ),
      tap('payment-note', 1, 'Devuelva este cambio.', 'Dieses Rückgeld geben.'),
      tap('payment-note', 2, 'Toque «Confirmar pago».', 'Auf «Zahlung bestätigen» tippen.'),
      tap('receipt', 1, 'Toque «Listo».', 'Auf «Fertig» tippen.'),
    ],
  },
  {
    id: 'card',
    title: { es: 'Cobrar con tarjeta', de: 'Mit Karte kassieren' },
    drawing: 'card-terminal',
    done: { es: 'La mesa quedó libre.', de: 'Der Tisch ist wieder frei.' },
    steps: [
      tap('floor-busy', 1, 'Toque la mesa.', 'Auf den Tisch tippen.'),
      tap('pay', 1, 'Toque «Cobrar».', 'Auf «Bezahlen» tippen.'),
      tap('payment-card', 1, 'Toque «Tarjeta».', 'Auf «Karte» tippen.'),
      tap(
        'payment-card',
        'amount',
        'Escriba este número en el aparato de tarjetas.',
        'Diese Zahl am Kartenterminal eintippen.',
      ),
      draw('card-terminal', 'El cliente pasa su tarjeta.', 'Der Gast bezahlt mit der Karte.'),
      tap(
        'payment-card',
        2,
        '¿La tarjeta pasó? Toque «Confirmar pago».',
        'Karte akzeptiert? Auf «Zahlung bestätigen» tippen.',
      ),
      tap('receipt', 1, 'Toque «Listo».', 'Auf «Fertig» tippen.'),
    ],
  },
  {
    id: 'close',
    title: { es: 'Cerrar el día', de: 'Tag abschliessen' },
    drawing: 'good-night',
    done: { es: 'El día está cerrado. ¡Buenas noches!', de: 'Der Tag ist zu. Gute Nacht!' },
    steps: [
      draw(
        'pay-cash',
        'Primero: que todas las mesas hayan pagado.',
        'Zuerst: Alle Tische müssen bezahlt haben.',
      ),
      tap('nav-cash', 1, 'Toque «Caja», abajo.', 'Unten auf «Kasse» tippen.'),
      tap('close-shift', 1, 'Toque «Cerrar turno».', 'Auf «Schicht abschliessen» tippen.'),
      tap(
        'close-count',
        'notes',
        'Cuente el dinero y escríbalo, como en la mañana.',
        'Das Geld zählen und eintippen, wie am Morgen.',
      ),
      tap('close-count', 1, 'Toque «Cerrar turno».', 'Auf «Schicht abschliessen» tippen.'),
      tap('close-day', 1, 'Toque «Cierre del día».', 'Auf «Tagesabschluss» tippen.'),
      tap(
        'close-pin',
        1,
        'El gerente escribe su PIN.',
        'Die Geschäftsführung tippt ihren PIN ein.',
      ),
      tap('close-pin', 2, 'Toque «Continuar».', 'Auf «Weiter» tippen.'),
      tap(
        'close-terminal',
        1,
        'Escriba el total del día del aparato de tarjetas.',
        'Das Tagestotal vom Kartenterminal eintippen.',
      ),
      tap('close-terminal', 2, 'Toque «Crear cierre Z».', 'Auf «Z-Abschluss erstellen» tippen.'),
      tap(
        'clock-out',
        1,
        'Al irse: toque sus iniciales, arriba.',
        'Beim Gehen: oben auf Ihre Initialen tippen.',
      ),
      tap('clock-out', 2, 'Toque «Terminar mi turno».', 'Auf «Ausstempeln» tippen.'),
      draw('good-night', 'Deje todo cargando.', 'Alle Geräte ans Ladekabel.'),
    ],
  },
];

const PROBLEM: EasyLesson[] = [
  {
    id: 'offline',
    title: { es: 'No hay internet', de: 'Kein Internet' },
    drawing: 'cloud-colours',
    done: {
      es: 'Cuando la nube esté verde, todo sigue solo.',
      de: 'Ist die Wolke wieder grün, läuft alles von selbst weiter.',
    },
    steps: [
      tap(
        'offline',
        1,
        '¿La nube está amarilla? No hay internet.',
        'Ist die Wolke gelb? Dann fehlt das Internet.',
      ),
      draw('take-order', 'Siga vendiendo. No pasa nada.', 'Einfach weiter verkaufen. Alles gut.'),
      draw(
        'carry-ticket',
        'Dígale el pedido a la cocina en persona.',
        'Der Küche die Bestellung selbst bringen.',
      ),
      draw(
        'hotspot',
        'Comparta internet desde otro celular.',
        'Internet von einem anderen Handy teilen.',
      ),
      draw('never-delete', 'No borre la app. Espere.', 'Die App nicht löschen. Warten.'),
    ],
  },
  {
    id: 'sold-out',
    title: { es: 'Se acabó un plato', de: 'Ein Gericht ist aus' },
    drawing: 'no-dish',
    done: { es: 'Ya nadie puede pedir ese plato.', de: 'Niemand kann es mehr bestellen.' },
    steps: [
      tap(
        'menu-catalog',
        1,
        'En el computador, toque «Carta».',
        'Am Computer auf «Speisekarte» tippen.',
      ),
      tap(
        'sold-out',
        1,
        'Busque el plato. Toque «Disponible» en su fila.',
        'Das Gericht suchen. In seiner Zeile auf «Verfügbar» tippen.',
      ),
      tap(
        'sold-out-until',
        1,
        '¿Mañana ya hay? Toque «Mañana».',
        'Morgen wieder da? Auf «Morgen» tippen.',
      ),
    ],
  },
  {
    id: 'lost',
    title: { es: 'Se perdió un celular', de: 'Ein Handy ist weg' },
    drawing: 'no-phone',
    done: { es: 'Ese celular ya no sirve para nadie.', de: 'Mit diesem Handy geht nichts mehr.' },
    steps: [
      tap(
        'menu-devices',
        1,
        'En el computador, toque «Dispositivos y estaciones».',
        'Am Computer auf «Geräte & Stationen» tippen.',
      ),
      tap(
        'deactivate',
        1,
        'En la fila de ese celular, toque el botón de apagar.',
        'In der Zeile dieses Handys auf das Ausschalt-Symbol tippen.',
      ),
      tap('deactivate-confirm', 1, 'Toque «Desactivar».', 'Auf «Deaktivieren» tippen.'),
    ],
  },
  {
    id: 'help',
    title: { es: 'Pedir ayuda', de: 'Hilfe holen' },
    drawing: 'ask-help',
    done: {
      es: 'Llame a DINOLABS: ya pueden entrar a ayudarle.',
      de: 'Rufen Sie DINOLABS an: Wir können jetzt helfen.',
    },
    steps: [
      tap(
        'menu-support',
        1,
        'En el computador, toque «Acceso de soporte».',
        'Am Computer auf «Support-Zugang» tippen.',
      ),
      tap('support-access', 1, 'Toque «Otorgar acceso».', 'Auf «Zugang gewähren» tippen.'),
      tap('support-grant', 1, 'Elija por cuántas horas.', 'Wählen, für wie viele Stunden.'),
      tap('support-grant', 'reason', 'Escriba qué pasa.', 'Eintippen, was los ist.'),
      tap('support-grant', 2, 'Toque «Otorgar acceso».', 'Auf «Zugang gewähren» tippen.'),
    ],
  },
];

const FIRST: EasyLesson[] = [
  {
    id: 'login',
    title: { es: 'Entrar', de: 'Anmelden' },
    drawing: 'sign-in',
    done: { es: 'Está adentro.', de: 'Sie sind drin.' },
    steps: [
      draw(
        'sign-in',
        'En el computador, abra la dirección que le dieron.',
        'Am Computer die Adresse öffnen, die Sie erhalten haben.',
      ),
      tap('login', 1, 'Escriba su correo.', 'Ihre E-Mail eintippen.'),
      tap(
        'login',
        2,
        'Escriba la contraseña que le dieron.',
        'Das Passwort eintippen, das Sie erhalten haben.',
      ),
      tap('login', 3, 'Toque «Iniciar sesión».', 'Auf «Anmelden» tippen.'),
      tap(
        'password',
        1,
        'Invente una contraseña nueva, de 10 letras o más.',
        'Ein neues Passwort ausdenken, mindestens 10 Zeichen.',
      ),
      tap('password', 2, 'Escríbala otra vez, igual.', 'Noch einmal genau gleich eintippen.'),
      tap('password', 3, 'Toque «Cambiar contraseña».', 'Auf «Passwort ändern» tippen.'),
    ],
  },
  {
    id: 'data',
    title: { es: 'Poner el número UID', de: 'UID eintragen' },
    drawing: 'papers',
    done: { es: 'El recibo sale con sus datos.', de: 'Ihre Angaben stehen auf dem Beleg.' },
    steps: [
      tap('menu-location', 1, 'Toque «Sede».', 'Auf «Standort» tippen.'),
      tap('location', 2, 'Escriba su número UID.', 'Ihre UID-Nummer eintippen.'),
      tap('location-save', 1, 'Baje y toque «Guardar».', 'Nach unten und auf «Speichern» tippen.'),
    ],
  },
  {
    id: 'tables',
    title: { es: 'Crear las mesas', de: 'Tische anlegen' },
    drawing: 'table',
    done: { es: 'Repita con cada mesa.', de: 'Für jeden Tisch wiederholen.' },
    steps: [
      tap('menu-floor', 1, 'Toque «Áreas y mesas».', 'Auf «Bereiche & Tische» tippen.'),
      tap('new-area', 1, 'Toque «Nueva área».', 'Auf «Neuer Bereich» tippen.'),
      tap(
        'area',
        1,
        '¿Dónde están las mesas? Escriba, por ejemplo, Salón.',
        'Wo stehen die Tische? Zum Beispiel Gaststube eintippen.',
      ),
      tap('area', 2, 'Toque «Guardar».', 'Auf «Speichern» tippen.'),
      tap('new-table', 1, 'Toque «Nueva mesa».', 'Auf «Neuer Tisch» tippen.'),
      tap('table', 1, 'Escriba el número de la mesa.', 'Die Tischnummer eintippen.'),
      tap(
        'table',
        2,
        '¿Cuántas personas caben? Escríbalo.',
        'Wie viele Gäste haben Platz? Eintippen.',
      ),
      tap('table', 3, 'Toque «Guardar».', 'Auf «Speichern» tippen.'),
    ],
  },
  {
    id: 'station',
    title: { es: 'Crear la cocina', de: 'Küche anlegen' },
    drawing: 'cook',
    done: { es: 'Los pedidos ya tienen a dónde ir.', de: 'Die Bestellungen haben ein Ziel.' },
    steps: [
      tap(
        'menu-devices',
        1,
        'Toque «Dispositivos y estaciones».',
        'Auf «Geräte & Stationen» tippen.',
      ),
      tap('stations-tab', 1, 'Toque «Estaciones de cocina».', 'Auf «Küchenstationen» tippen.'),
      tap('new-station', 1, 'Toque «Nueva estación».', 'Auf «Neue Station» tippen.'),
      tap('station', 1, 'Escriba Cocina.', 'Küche eintippen.'),
      tap('station', 2, 'Toque «Guardar».', 'Auf «Speichern» tippen.'),
    ],
  },
  {
    id: 'groups',
    title: { es: 'Crear los grupos de la carta', de: 'Gruppen der Karte anlegen' },
    drawing: 'groups',
    done: {
      es: 'Repita: Entradas, Postres, Bebidas…',
      de: 'Wiederholen: Vorspeisen, Desserts, Getränke …',
    },
    steps: [
      draw(
        'send-menu',
        '¿Su carta es larga? Mándela a DINOLABS y sáltese esto.',
        'Lange Karte? An DINOLABS schicken und das hier überspringen.',
      ),
      tap('menu-categories', 1, 'Toque «Categorías».', 'Auf «Kategorien» tippen.'),
      tap('new-category', 1, 'Toque «Nueva categoría».', 'Auf «Neue Kategorie» tippen.'),
      tap(
        'category',
        1,
        'Escriba el grupo. Por ejemplo, Platos.',
        'Die Gruppe eintippen, zum Beispiel Hauptgerichte.',
      ),
      tap('category', 2, 'Toque «Guardar».', 'Auf «Speichern» tippen.'),
    ],
  },
  {
    id: 'dish',
    title: { es: 'Crear un plato', de: 'Ein Gericht anlegen' },
    drawing: 'dish',
    done: { es: 'Repita con cada plato.', de: 'Für jedes Gericht wiederholen.' },
    steps: [
      tap('menu-catalog', 1, 'Toque «Carta».', 'Auf «Speisekarte» tippen.'),
      tap('new-dish', 1, 'Toque «Nuevo plato».', 'Auf «Neues Gericht» tippen.'),
      tap('dish', 1, 'Escriba el nombre del plato.', 'Den Namen des Gerichts eintippen.'),
      tap('dish', 'group', '¿De qué grupo es? Elíjalo.', 'Welche Gruppe ist es? Auswählen.'),
      tap(
        'dish',
        'tax',
        '¿Es una bebida? Elíjalo aquí también.',
        'Ist es ein Getränk? Auch hier auswählen.',
      ),
      tap(
        'dish',
        2,
        'Escriba el precio que paga el cliente.',
        'Den Preis eintippen, den der Gast bezahlt.',
      ),
      tap('dish', 3, 'Toque «Crear».', 'Auf «Erstellen» tippen.'),
      tap('dish-station', 1, 'Toque «Estaciones».', 'Auf «Stationen» tippen.'),
      tap('dish-station', 2, 'Marque la cocina.', 'Die Küche ankreuzen.'),
      tap('dish-station', 3, 'Toque «Guardar».', 'Auf «Speichern» tippen.'),
      tap('allergens-tab', 1, 'Toque «Alérgenos y origen».', 'Auf «Allergene & Herkunft» tippen.'),
      tap(
        'dish-allergens',
        1,
        'Marque los alérgenos que tiene. Al final, marque esta casilla.',
        'Die Allergene ankreuzen. Zum Schluss dieses Kästchen ankreuzen.',
      ),
      tap('allergens-save', 1, 'Toque «Guardar».', 'Auf «Speichern» tippen.'),
    ],
  },
  {
    id: 'people',
    title: { es: 'Crear las personas', de: 'Personen anlegen' },
    drawing: 'pins',
    done: {
      es: 'Repita con cada persona. Hace falta un gerente y alguien de cocina.',
      de: 'Für jede Person wiederholen. Es braucht eine Geschäftsführung und jemanden in der Küche.',
    },
    steps: [
      tap('menu-users', 1, 'Toque «Personal».', 'Auf «Mitarbeitende» tippen.'),
      tap('new-person', 1, 'Toque «Nueva persona».', 'Auf «Neue Person» tippen.'),
      tap('person', 1, 'Escriba el nombre.', 'Den Namen eintippen.'),
      tap('person', 2, 'Invente un PIN de 4 números.', 'Einen PIN mit 4 Ziffern ausdenken.'),
      tap('person', 3, 'Marque en qué trabaja.', 'Ankreuzen, was die Person macht.'),
      tap('person', 4, 'Toque «Crear».', 'Auf «Erstellen» tippen.'),
      draw('pins', 'Dígale su PIN en secreto.', 'Den PIN nur dieser Person sagen.'),
    ],
  },
  {
    id: 'till',
    title: { es: 'Crear la caja', de: 'Kasse anlegen' },
    drawing: 'till-device',
    done: { es: 'La caja está en la lista.', de: 'Die Kasse steht in der Liste.' },
    steps: [
      tap(
        'menu-devices',
        1,
        'Toque «Dispositivos y estaciones».',
        'Auf «Geräte & Stationen» tippen.',
      ),
      tap('new-device', 1, 'Toque «Nuevo dispositivo».', 'Auf «Neues Gerät» tippen.'),
      tap('device-till', 1, 'Escriba Caja 1.', 'Kasse 1 eintippen.'),
      tap('device-till', 'prefix', 'Aquí escriba K1.', 'Hier K1 eintippen.'),
      tap('device-till', 3, 'Toque «Guardar».', 'Auf «Speichern» tippen.'),
    ],
  },
  {
    id: 'screen',
    title: { es: 'Crear la pantalla de cocina', de: 'Küchen\u00ADbildschirm anlegen' },
    drawing: 'kitchen-stand',
    done: { es: 'La cocina está en la lista.', de: 'Die Küche steht in der Liste.' },
    steps: [
      tap(
        'new-device',
        1,
        'Toque «Nuevo dispositivo» otra vez.',
        'Noch einmal auf «Neues Gerät» tippen.',
      ),
      tap('device-kitchen', 'name', 'Escriba Cocina.', 'Küche eintippen.'),
      tap(
        'device-kitchen',
        1,
        'Toque aquí y elija «Pantalla de cocina (KDS)».',
        'Hier tippen und «Küchenbildschirm (KDS)» wählen.',
      ),
      tap('device-kitchen', 'prefix', 'Aquí escriba KD1.', 'Hier KD1 eintippen.'),
      tap(
        'device-kitchen',
        2,
        'Toque aquí y elija su cocina.',
        'Hier tippen und Ihre Küche wählen.',
      ),
      tap('device-kitchen', 3, 'Toque «Guardar».', 'Auf «Speichern» tippen.'),
    ],
  },
  {
    id: 'android',
    title: { es: 'Conectar un Android', de: 'Ein Android-Gerät verbinden' },
    drawing: 'scan-android',
    done: {
      es: 'Conectado. Haga lo mismo con el otro.',
      de: 'Verbunden. Beim anderen Gerät gleich machen.',
    },
    steps: [
      tap(
        'devices',
        1,
        'En el computador: en la fila de la caja, toque «Vincular».',
        'Am Computer: in der Zeile der Kasse auf «Koppeln» tippen.',
      ),
      tap(
        'pairing-code',
        1,
        'Sale este cuadro. Déjelo en la pantalla.',
        'Dieses Bild erscheint. Stehen lassen.',
      ),
      draw(
        'scan-android',
        'Abra la cámara del celular y apunte al cuadro.',
        'Die Kamera am Handy öffnen und auf das Bild richten.',
      ),
      draw('tap-link', 'Toque el enlace que sale.', 'Auf den Link tippen, der erscheint.'),
      tap(
        'pin-language',
        1,
        '¿Sale en otro idioma? Toque el globo.',
        'Andere Sprache? Auf die Weltkugel tippen.',
      ),
    ],
  },
  {
    id: 'iphone',
    title: { es: 'Conectar un iPhone o iPad', de: 'Ein iPhone oder iPad verbinden' },
    drawing: 'iphone-icon',
    done: {
      es: 'Conectado. Haga lo mismo con el otro.',
      de: 'Verbunden. Beim anderen Gerät gleich machen.',
    },
    steps: [
      draw(
        'iphone-share',
        'En el iPhone, abra Safari. Escriba la dirección y /pos al final.',
        'Am iPhone Safari öffnen. Die Adresse eintippen, am Schluss /pos.',
      ),
      draw(
        'kitchen-stand',
        '¿Es el de la cocina? Entonces /kds al final.',
        'Ist es das Gerät der Küche? Dann am Schluss /kds.',
      ),
      draw(
        'iphone-share',
        'Toque compartir. Luego, «Agregar a inicio».',
        'Auf Teilen tippen. Dann «Zum Home-Bildschirm».',
      ),
      draw('iphone-icon', 'Abra el ícono nuevo.', 'Das neue Symbol öffnen.'),
      tap(
        'devices',
        1,
        'En el computador: en la fila de la caja, toque «Vincular».',
        'Am Computer: in der Zeile der Kasse auf «Koppeln» tippen.',
      ),
      tap('pairing-code', 2, 'Sale este código.', 'Dieser Code erscheint.'),
      tap('phone-code', 1, 'Escriba el código en el iPhone.', 'Den Code am iPhone eintippen.'),
      tap('phone-code', 2, 'Toque «Vincular».', 'Auf «Koppeln» tippen.'),
    ],
  },
  {
    id: 'waiter',
    title: { es: 'Conectar el celular de un mesero', de: 'Das Handy einer Servicekraft verbinden' },
    drawing: 'take-order',
    done: {
      es: 'Ese mesero ya puede tomar pedidos.',
      de: 'Bestellungen gehen jetzt auch mit diesem Handy.',
    },
    steps: [
      tap(
        'phone-button',
        1,
        'En la caja, toque el teléfono.',
        'An der Kasse auf das Telefon tippen.',
      ),
      tap(
        'phone-qr',
        1,
        'El mesero apunta la cámara de su celular a este cuadro.',
        'Die Servicekraft richtet die Handykamera auf dieses Bild.',
      ),
      draw('tap-link', 'Toca el enlace que sale.', 'Auf den Link tippen, der erscheint.'),
      tap('phone-pin', 1, 'Escribe su PIN.', 'Den eigenen PIN eintippen.'),
    ],
  },
  {
    id: 'start',
    title: { es: 'Empezar a vender', de: 'Mit dem Verkauf beginnen' },
    drawing: 'shop',
    done: { es: '¡Su restaurante está abierto!', de: 'Ihr Restaurant ist offen!' },
    steps: [
      draw(
        'shop',
        'Haga esto el día que abre de verdad.',
        'Erst am Tag machen, an dem Sie wirklich öffnen.',
      ),
      tap(
        'menu-home',
        1,
        'En el computador, toque «Resumen».',
        'Am Computer auf «Übersicht» tippen.',
      ),
      tap('activate', 1, 'Toque «Activar operación».', 'Auf «Betrieb aktivieren» tippen.'),
    ],
  },
];

export const EASY_TOPICS: EasyTopic[] = [
  {
    id: 'day',
    title: { es: 'Trabajar hoy', de: 'Heute arbeiten' },
    hint: { es: 'Pedir, cocinar, cobrar', de: 'Bestellen, kochen, kassieren' },
    drawing: 'take-order',
    lessons: DAY,
  },
  {
    id: 'problem',
    title: { es: 'Tengo un problema', de: 'Ich habe ein Problem' },
    hint: { es: 'Sin internet, celular perdido', de: 'Kein Internet, Handy weg' },
    drawing: 'problem',
    lessons: PROBLEM,
  },
  {
    id: 'first',
    title: { es: 'Preparar el restaurante', de: 'Restaurant einrichten' },
    hint: { es: 'Una sola vez, en el computador', de: 'Nur einmal, am Computer' },
    drawing: 'sign-in',
    inOrder: true,
    lessons: FIRST,
  },
];

export const EASY_WORDS: Record<
  HelpLanguage,
  {
    question: string;
    choose: string;
    inOrder: string;
    home: string;
    back: string;
    next: string;
    start: string;
    listen: string;
    done: string;
    seen: string;
    again: string;
    then: string;
    of: (step: number, total: number) => string;
    everything: string;
  }
> = {
  es: {
    question: '¿Qué quiere hacer?',
    choose: 'Toque un dibujo.',
    inOrder: 'Haga uno después del otro.',
    home: 'Inicio',
    back: 'Atrás',
    next: 'Siguiente',
    start: 'Empezar',
    listen: 'Leer en voz alta',
    done: '¡Listo!',
    seen: 'Ya lo vio',
    again: 'Ver otra vez',
    then: 'Sigue:',
    of: (step, total) => `${step} de ${total}`,
    everything: 'Ver la guía completa en una página',
  },
  de: {
    question: 'Was möchten Sie tun?',
    choose: 'Auf ein Bild tippen.',
    inOrder: 'Eines nach dem anderen.',
    home: 'Start',
    back: 'Zurück',
    next: 'Weiter',
    start: 'Beginnen',
    listen: 'Vorlesen',
    done: 'Geschafft!',
    seen: 'Schon gesehen',
    again: 'Noch einmal',
    then: 'Als Nächstes:',
    of: (step, total) => `${step} von ${total}`,
    everything: 'Die ganze Anleitung auf einer Seite',
  },
};

/** A lesson with the topic it belongs to and the one that follows. */
export function findLesson(id: string) {
  for (const topic of EASY_TOPICS) {
    const index = topic.lessons.findIndex((lesson) => lesson.id === id);
    if (index >= 0) {
      return { topic, lesson: topic.lessons[index]!, next: topic.lessons[index + 1] ?? null };
    }
  }
  return null;
}
