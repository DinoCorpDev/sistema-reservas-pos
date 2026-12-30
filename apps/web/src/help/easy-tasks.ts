import { draw, type EasyLesson, type EasyStep, tap, where } from './easy-guide';
import { wayTo, wayToDevice } from './easy-places';

/**
 * What each job does besides the everyday lessons (DEC-065): changing a price, splitting a bill,
 * giving money back, an order that was cancelled… One tap per step, like the rest of the guide.
 */

const BUSY_TABLE = tap('floor-busy', 1, 'Toque la mesa.', 'Auf den Tisch tippen.');
const PAY = tap('pay', 1, 'Toque «Cobrar».', 'Auf «Bezahlen» tippen.');
const MORE = tap('more', 1, 'Toque «Más».', 'Auf «Mehr» tippen.');

/** A manager types the PIN on the same phone. */
const approval = (es: string, de: string): EasyStep[] => [
  tap('approval', 1, es, de),
  tap('approval', 2, 'Toque «Autorizar».', 'Auf «Freigeben» tippen.'),
];

/** From the till's front page to an order that was already closed today. */
const CLOSED_ORDER: EasyStep[] = [
  tap('nav-orders', 1, 'Toque «Pedidos», abajo.', 'Unten auf «Bestellungen» tippen.'),
  tap('orders-closed', 1, 'Toque «Cerrados hoy».', 'Auf «Heute abgeschlossen» tippen.'),
  tap('orders-closed', 2, 'Toque el pedido.', 'Auf die Bestellung tippen.'),
];

const signIn = (device: 'pos' | 'kds', clockIn: 'clock-in' | 'kds-clock-in'): EasyStep[] => [
  ...wayToDevice(device).slice(0, 1),
  tap('pin', 1, 'Escriba su PIN.', 'Ihren PIN eintippen.'),
  tap('pin', 2, 'Toque «Desbloquear».', 'Auf «Entsperren» tippen.'),
  tap(clockIn, 1, 'Toque «Empezar turno».', 'Auf «Einstempeln» tippen.'),
];

/** The backoffice, on the computer. */
const OFFICE: EasyLesson[] = [
  {
    id: 'practice',
    title: { es: 'Practicar sin miedo', de: 'Ohne Risiko üben' },
    drawing: 'practice',
    done: {
      es: 'Practique todo lo que quiera. Nada es de verdad.',
      de: 'Üben Sie, so viel Sie wollen. Nichts davon ist echt.',
    },
    steps: [
      ...wayTo('plan'),
      tap('practice', 1, 'Toque «Crear práctica».', 'Auf «Übungsbetrieb erstellen» tippen.'),
      tap(
        'practice-devices',
        1,
        'En la fila de la caja, toque «Vincular».',
        'In der Zeile der Kasse auf «Koppeln» tippen.',
      ),
      draw(
        'scan-android',
        'Abra la cámara del celular y apunte al cuadro.',
        'Die Kamera am Handy öffnen und auf das Bild richten.',
      ),
    ],
  },
  {
    id: 'price',
    title: { es: 'Cambiar un precio', de: 'Einen Preis ändern' },
    drawing: 'price',
    done: {
      es: 'La caja ya cobra el precio nuevo.',
      de: 'Die Kasse rechnet jetzt mit dem neuen Preis.',
    },
    steps: [
      ...wayTo('products'),
      tap('dish-row', 1, 'Toque el nombre del plato.', 'Auf den Namen des Gerichts tippen.'),
      tap('dish-price', 1, 'Escriba el precio nuevo.', 'Den neuen Preis eintippen.'),
      tap(
        'dish-price-save',
        1,
        'Baje y toque «Guardar».',
        'Nach unten und auf «Speichern» tippen.',
      ),
    ],
  },
  {
    id: 'extras',
    title: { es: 'Agregar extras a un plato', de: 'Extras zu einem Gericht' },
    drawing: 'extras',
    done: {
      es: 'Al pedir ese plato, la caja pregunta por el extra.',
      de: 'Bei diesem Gericht fragt die Kasse nach dem Extra.',
    },
    steps: [
      ...wayTo('modifiers'),
      tap('at-modifiers', 'main', 'Toque «Nuevo grupo».', 'Auf «Neue Gruppe» tippen.'),
      tap(
        'extras-group',
        1,
        '¿Qué se elige? Escriba, por ejemplo, Salsa.',
        'Was wählt der Gast? Zum Beispiel Sauce eintippen.',
      ),
      tap('extras-group', 2, 'Toque «Crear».', 'Auf «Erstellen» tippen.'),
      tap('extras-add', 1, 'Toque «Agregar opción».', 'Auf «Option hinzufügen» tippen.'),
      tap(
        'extras-option',
        1,
        'Escriba la salsa. Por ejemplo, Pimienta.',
        'Die Sauce eintippen, zum Beispiel Pfeffer.',
      ),
      tap(
        'extras-option',
        2,
        '¿Cuesta más? Escriba cuánto. Si no, 0.',
        'Kostet sie mehr? Den Betrag eintippen, sonst 0.',
      ),
      tap('extras-option', 3, 'Toque «Guardar».', 'Auf «Speichern» tippen.'),
      tap(
        'office',
        'products',
        'Ahora, en el menú, toque «Carta».',
        'Jetzt im Menü auf «Speisekarte» tippen.',
      ),
      tap('dish-row', 1, 'Toque el nombre del plato.', 'Auf den Namen des Gerichts tippen.'),
      tap('dish-extras-tab', 1, 'Toque «Modificadores».', 'Auf «Zusatzoptionen» tippen.'),
      tap(
        'dish-extras-tab',
        'choose',
        'Toque aquí y elija la salsa.',
        'Hier tippen und die Sauce wählen.',
      ),
      tap('dish-extras', 1, 'Toque «Guardar».', 'Auf «Speichern» tippen.'),
    ],
  },
  {
    id: 'room',
    title: { es: 'Acomodar las mesas', de: 'Tische anordnen' },
    drawing: 'room',
    done: {
      es: 'La caja muestra las mesas igual que en su local.',
      de: 'Die Kasse zeigt die Tische wie in Ihrem Lokal.',
    },
    steps: [
      ...wayTo('floor'),
      tap('plan-link', 1, 'Toque «Plano de mesas».', 'Auf «Tischplan» tippen.'),
      tap('floor-plan', 1, 'Arrastre cada mesa a su lugar.', 'Jeden Tisch an seinen Platz ziehen.'),
      tap('floor-plan', 2, 'Toque «Guardar plano».', 'Auf «Plan speichern» tippen.'),
    ],
  },
  {
    id: 'new-pin',
    title: { es: 'Cambiar un PIN', de: 'Einen PIN ändern' },
    drawing: 'new-pin',
    done: { es: 'El PIN de antes ya no sirve.', de: 'Der alte PIN gilt nicht mehr.' },
    steps: [
      ...wayTo('users'),
      tap(
        'person-pin',
        1,
        'En la fila de esa persona, toque el #.',
        'In der Zeile dieser Person auf das # tippen.',
      ),
      tap(
        'pin-form',
        1,
        'Escriba un PIN nuevo, de 4 números.',
        'Einen neuen PIN mit 4 Ziffern eintippen.',
      ),
      tap('pin-form', 2, 'Toque «Definir PIN».', 'Auf «PIN setzen» tippen.'),
      draw('pins', 'Dígale su PIN en secreto.', 'Den PIN nur dieser Person sagen.'),
    ],
  },
  {
    id: 'leaves',
    title: { es: 'Alguien ya no trabaja aquí', de: 'Jemand arbeitet nicht mehr hier' },
    drawing: 'leaves',
    done: {
      es: 'Ya no puede entrar. Sus ventas quedan guardadas.',
      de: 'Kein Zugang mehr. Die Verkäufe bleiben gespeichert.',
    },
    steps: [
      ...wayTo('users'),
      tap(
        'person-leaves',
        1,
        'En la fila de esa persona, toque este botón.',
        'In der Zeile dieser Person auf diesen Knopf tippen.',
      ),
      tap('person-leaves-confirm', 1, 'Toque «Desactivar».', 'Auf «Deaktivieren» tippen.'),
    ],
  },
  {
    id: 'hours',
    title: { es: 'Ver las horas del personal', de: 'Arbeitszeit ansehen' },
    drawing: 'hours',
    done: {
      es: 'Ya tiene las horas de todos.',
      de: 'Sie haben jetzt die Stunden von allen.',
    },
    steps: [
      ...wayTo('time'),
      tap(
        'at-time',
        'month',
        '¿Quiere todo el mes? Toque «Este mes».',
        'Den ganzen Monat? Auf «Dieser Monat» tippen.',
      ),
      tap(
        'at-time',
        'export',
        '¿Es para pagar sueldos? Toque «Exportar CSV».',
        'Für die Löhne? Auf «CSV exportieren» tippen.',
      ),
    ],
  },
  {
    id: 'sales',
    title: { es: '¿Cuánto vendí?', de: 'Wie viel habe ich verkauft?' },
    drawing: 'sales',
    done: { es: 'Así ve cualquier día.', de: 'So sehen Sie jeden Tag.' },
    steps: [
      ...wayTo('reports'),
      tap('at-reports', 'today', '¿Solo lo de hoy? Toque «Hoy».', 'Nur heute? Auf «Heute» tippen.'),
      tap('at-reports', 'total', 'Esto es lo que vendió.', 'So viel haben Sie verkauft.'),
      tap(
        'at-reports',
        'main',
        '¿Quiere el IVA o las propinas? Toque aquí.',
        'MWST oder Trinkgeld? Hier tippen.',
      ),
    ],
  },
  {
    id: 'days',
    title: { es: 'Ver el cierre de un día', de: 'Einen Tagesabschluss ansehen' },
    drawing: 'day-book',
    done: { es: 'Así ve el cierre de cualquier día.', de: 'So sehen Sie jeden Abschluss.' },
    steps: [
      ...wayTo('cash'),
      tap(
        'day-list',
        1,
        'Busque el día y toque su número.',
        'Den Tag suchen und auf seine Nummer tippen.',
      ),
      where('day-detail', 1, 'Aquí está todo ese día.', 'Hier steht alles zu diesem Tag.'),
      tap('day-detail', 'print', '¿Lo quiere en papel? Toque aquí.', 'Auf Papier? Hier tippen.'),
    ],
  },
];

/** The till and the service, on their phone. */
const FLOOR: EasyLesson[] = [
  {
    id: 'enter',
    title: { es: 'Entrar con su PIN', de: 'Mit dem PIN anmelden' },
    drawing: 'enter-pin',
    done: { es: 'Ya puede tomar pedidos.', de: 'Sie können jetzt Bestellungen aufnehmen.' },
    steps: signIn('pos', 'clock-in'),
  },
  {
    id: 'leave',
    title: { es: 'Terminar su turno', de: 'Feierabend machen' },
    drawing: 'good-night',
    done: { es: 'Sus horas quedaron anotadas.', de: 'Ihre Stunden sind notiert.' },
    steps: [
      tap('clock-out', 1, 'Toque sus iniciales, arriba.', 'Oben auf Ihre Initialen tippen.'),
      tap('clock-out', 2, 'Toque «Terminar mi turno».', 'Auf «Ausstempeln» tippen.'),
      tap(
        'clock-out-confirm',
        1,
        'Toque «Terminar y bloquear».',
        'Auf «Ausstempeln und sperren» tippen.',
      ),
    ],
  },
  {
    id: 'takeaway',
    title: { es: 'Pedido para llevar', de: 'Bestellung zum Mitnehmen' },
    drawing: 'takeaway',
    done: {
      es: 'Cobre como siempre: efectivo o tarjeta.',
      de: 'Wie immer kassieren: bar oder mit Karte.',
    },
    steps: [
      ...wayToDevice('pos'),
      tap('nav-takeaway', 1, 'Toque «Para llevar», abajo.', 'Unten auf «Take-away» tippen.'),
      tap('takeaway-new', 1, 'Toque «Abrir nuevo pedido».', 'Auf «Neue Bestellung» tippen.'),
      tap('takeaway-add', 1, 'Toque los platos que piden.', 'Auf die Gerichte tippen.'),
      tap('takeaway-add', 2, '¿Ya está todo? Toque «Comanda».', 'Alles dabei? Auf «Bon» tippen.'),
      tap('takeaway-send', 1, 'Toque «Enviar».', 'Auf «Senden» tippen.'),
      draw(
        'takeaway',
        'Cuando esté listo, entregue la bolsa.',
        'Wenn alles bereit ist: die Tasche übergeben.',
      ),
      tap('takeaway-out', 1, 'Toque «Entregado».', 'Auf «Ausgegeben» tippen.'),
      tap('takeaway-pay', 1, 'Toque «Cobrar».', 'Auf «Bezahlen» tippen.'),
    ],
  },
  {
    id: 'allergy',
    title: { es: 'Alguien tiene alergia', de: 'Jemand hat eine Allergie' },
    drawing: 'allergy',
    done: { es: 'La cocina lo ve en rojo.', de: 'Die Küche sieht es in Rot.' },
    steps: [
      ...wayToDevice('pos'),
      BUSY_TABLE,
      tap('allergy', 1, 'Toque «Alergias».', 'Auf «Allergien» tippen.'),
      tap('allergy-pick', 1, '¿Alergia a qué? Tóquelo.', 'Allergisch worauf? Darauf tippen.'),
      tap('allergy-save', 1, 'Baje y toque «Guardar».', 'Nach unten und auf «Speichern» tippen.'),
    ],
  },
  {
    id: 'void',
    title: { es: 'Quitar un plato del pedido', de: 'Ein Gericht stornieren' },
    drawing: 'no-dish',
    done: { es: 'La cocina lo ve tachado.', de: 'Die Küche sieht es durchgestrichen.' },
    steps: [
      ...wayToDevice('pos'),
      BUSY_TABLE,
      tap('line', 'tab', 'Toque «Comanda».', 'Auf «Bon» tippen.'),
      tap('line', 1, 'Toque el plato que no va.', 'Auf das falsche Gericht tippen.'),
      tap('line-actions', 1, 'Toque «Anular».', 'Auf «Stornieren» tippen.'),
      tap('void-reason', 1, '¿Por qué? Toque el motivo.', 'Warum? Auf den Grund tippen.'),
      tap('void-reason', 2, 'Toque «Anular».', 'Auf «Stornieren» tippen.'),
      ...approval(
        '¿Pide un PIN? Lo escribe el gerente.',
        'Fragt es nach einem PIN? Die Geschäftsführung tippt ihn ein.',
      ),
    ],
  },
  {
    id: 'move',
    title: { es: 'Cambiar de mesa', de: 'Tisch wechseln' },
    drawing: 'move-table',
    done: {
      es: 'El pedido ya está en la mesa nueva.',
      de: 'Die Bestellung ist jetzt am neuen Tisch.',
    },
    steps: [
      ...wayToDevice('pos'),
      BUSY_TABLE,
      MORE,
      tap('more-menu', 'move', 'Toque «Cambiar de mesa».', 'Auf «Tisch wechseln» tippen.'),
      tap('move-table', 1, 'Toque la mesa nueva.', 'Auf den neuen Tisch tippen.'),
    ],
  },
  {
    id: 'discount',
    title: { es: 'Hacer un descuento', de: 'Rabatt geben' },
    drawing: 'discount',
    done: { es: 'El total ya bajó.', de: 'Das Total ist jetzt tiefer.' },
    steps: [
      ...wayToDevice('pos'),
      BUSY_TABLE,
      MORE,
      tap(
        'more-menu',
        'discount',
        'Toque «Descuento en el pedido».',
        'Auf «Rabatt auf Bestellung» tippen.',
      ),
      tap('discount-form', 1, 'Toque el descuento.', 'Auf den Rabatt tippen.'),
      ...approval(
        '¿Es un descuento grande? El gerente escribe su PIN.',
        'Ein grosser Rabatt? Die Geschäftsführung tippt ihren PIN ein.',
      ),
    ],
  },
  {
    id: 'split',
    title: { es: 'Dividir la cuenta', de: 'Rechnung teilen' },
    drawing: 'split-bill',
    done: {
      es: 'Repita hasta que todos paguen.',
      de: 'Wiederholen, bis alle bezahlt haben.',
    },
    steps: [
      ...wayToDevice('pos'),
      BUSY_TABLE,
      PAY,
      tap('split', 1, 'Toque «En partes iguales».', 'Auf «Gleich teilen» tippen.'),
      tap('split-parts', 'three', '¿Entre cuántos? Toque el número.', 'Durch wie viele? Tippen.'),
      tap('split-parts', 1, 'Toque «Aplicar».', 'Auf «Übernehmen» tippen.'),
      tap('split-now', 1, 'Esta parte se cobra ahora.', 'Dieser Teil wird jetzt bezahlt.'),
      tap('split-pay', 1, '¿Cómo paga? Tóquelo.', 'Wie bezahlt der Gast? Tippen.'),
      tap('split-pay', 2, 'Toque «Confirmar pago».', 'Auf «Zahlung bestätigen» tippen.'),
      tap(
        'split-next',
        1,
        '¿Falta otra parte? Toque «Seguir cobrando».',
        'Fehlt noch ein Teil? Auf «Weiter kassieren» tippen.',
      ),
    ],
  },
  {
    id: 'each',
    title: { es: 'Cada uno paga lo suyo', de: 'Getrennt bezahlen' },
    drawing: 'each-own',
    done: {
      es: 'Cobre. Después, lo mismo con la otra persona.',
      de: 'Kassieren. Danach dasselbe mit der nächsten Person.',
    },
    steps: [
      ...wayToDevice('pos'),
      BUSY_TABLE,
      PAY,
      tap('split', 2, 'Toque «Por ítems».', 'Auf «Nach Positionen» tippen.'),
      tap(
        'split-items',
        1,
        'Marque lo que paga la primera persona.',
        'Ankreuzen, was die erste Person bezahlt.',
      ),
      tap('split-items', 2, 'Toque «Cobrar por separado».', 'Auf «Separat kassieren» tippen.'),
    ],
  },
  {
    id: 'refund',
    title: { es: 'Devolver dinero', de: 'Geld zurückgeben' },
    drawing: 'refund',
    done: {
      es: 'Devuelva el dinero al cliente.',
      de: 'Dem Gast das Geld zurückgeben.',
    },
    steps: [
      ...wayToDevice('pos'),
      ...CLOSED_ORDER,
      tap('closed-order', 1, 'Toque «Reembolsar».', 'Auf «Rückerstatten» tippen.'),
      tap(
        'refund-form',
        'amount',
        '¿Cuánto devuelve? Escríbalo.',
        'Wie viel geben Sie zurück? Eintippen.',
      ),
      tap('refund-form', 1, '¿Por qué? Toque el motivo.', 'Warum? Auf den Grund tippen.'),
      tap('refund-form', 2, 'Toque «Reembolsar».', 'Auf «Rückerstatten» tippen.'),
      ...approval(
        '¿Pide un PIN? Lo escribe el gerente.',
        'Fragt es nach einem PIN? Die Geschäftsführung tippt ihn ein.',
      ),
    ],
  },
  {
    id: 'copy',
    title: { es: 'Dar otra copia del recibo', de: 'Beleg noch einmal geben' },
    drawing: 'copy',
    done: { es: 'Entregue la copia al cliente.', de: 'Dem Gast die Kopie geben.' },
    steps: [
      ...wayToDevice('pos'),
      ...CLOSED_ORDER,
      tap('closed-order', 2, 'Toque «Imprimir copia».', 'Auf «Kopie drucken» tippen.'),
      tap('receipt-copy', 1, 'Toque «Imprimir».', 'Auf «Drucken» tippen.'),
    ],
  },
  {
    id: 'movement',
    title: { es: 'Sacar o meter dinero', de: 'Geld entnehmen oder einlegen' },
    drawing: 'cash-out',
    done: {
      es: 'Quedó anotado. Al cerrar, la caja cuadra.',
      de: 'Notiert. Beim Abschluss stimmt die Kasse.',
    },
    steps: [
      ...wayToDevice('pos'),
      tap('nav-cash', 1, 'Toque «Caja», abajo.', 'Unten auf «Kasse» tippen.'),
      tap('movement', 1, 'Toque «Movimiento».', 'Auf «Bewegung» tippen.'),
      tap(
        'movement-form',
        'expense',
        '¿Compró algo? Toque «Gasto».',
        'Etwas gekauft? Auf «Ausgabe» tippen.',
      ),
      tap('movement-form', 1, '¿Cuánto? Escríbalo.', 'Wie viel? Eintippen.'),
      tap('movement-form', 2, '¿Para qué fue? Escríbalo.', 'Wofür? Eintippen.'),
      tap('movement-form', 3, 'Toque «Registrar».', 'Auf «Erfassen» tippen.'),
    ],
  },
];

/** The kitchen, on its screen. */
const KITCHEN: EasyLesson[] = [
  {
    id: 'enter-kitchen',
    title: { es: 'Entrar con su PIN', de: 'Mit dem PIN anmelden' },
    drawing: 'enter-pin',
    done: { es: 'Aquí van a salir los pedidos.', de: 'Hier erscheinen die Bestellungen.' },
    steps: signIn('kds', 'kds-clock-in'),
  },
  {
    id: 'one-dish',
    title: { es: 'Un plato a la vez', de: 'Ein Gericht nach dem anderen' },
    drawing: 'one-dish',
    done: {
      es: 'Los demás platos siguen esperando.',
      de: 'Die anderen Gerichte warten weiter.',
    },
    steps: [
      ...wayToDevice('kds'),
      tap(
        'kds-item',
        1,
        '¿Empieza solo uno? Toque ese plato.',
        'Nur eines beginnen? Auf dieses Gericht tippen.',
      ),
      tap(
        'kds-item-started',
        1,
        '¿Ya está? Tóquelo otra vez.',
        'Fertig? Noch einmal darauf tippen.',
      ),
    ],
  },
  {
    id: 'allergy-kitchen',
    title: { es: 'Aviso de alergia', de: 'Allergie-Hinweis' },
    drawing: 'allergy',
    done: { es: 'El plato va aparte de los demás.', de: 'Der Teller bleibt getrennt.' },
    steps: [
      ...wayToDevice('kds'),
      tap(
        'kds-allergy',
        1,
        '¿Sale esto en rojo? Alguien tiene alergia.',
        'Ist das rot? Jemand hat eine Allergie.',
      ),
      draw(
        'allergy',
        'Lávese las manos. Use cuchillo y tabla limpios.',
        'Hände waschen. Sauberes Messer und Brett nehmen.',
      ),
    ],
  },
  {
    id: 'storno',
    title: { es: 'Quitaron un plato', de: 'Ein Gericht wurde storniert' },
    drawing: 'no-dish',
    done: { es: 'Siga con los demás platos.', de: 'Mit den anderen Gerichten weitermachen.' },
    steps: [
      ...wayToDevice('kds'),
      tap(
        'kds-storno',
        1,
        '¿Sale una banda roja? Ese plato ya no va.',
        'Ein roter Balken? Dieses Gericht nicht mehr kochen.',
      ),
      tap('kds-storno', 2, 'Toque «Visto».', 'Auf «Gesehen» tippen.'),
    ],
  },
  {
    id: 'recall',
    title: { es: 'Tocó «Listo» por error', de: 'Zu früh auf «Fertig» getippt' },
    drawing: 'recall',
    done: { es: 'El pedido volvió a la lista.', de: 'Die Bestellung ist wieder in der Liste.' },
    steps: [
      ...wayToDevice('kds'),
      tap('kds-done', 1, 'Toque «Terminados».', 'Auf «Erledigt» tippen.'),
      tap(
        'kds-recall',
        1,
        'Busque el pedido y toque «Recuperar».',
        'Die Bestellung suchen und auf «Zurückholen» tippen.',
      ),
    ],
  },
  {
    id: 'offline-kitchen',
    title: { es: 'No hay internet', de: 'Kein Internet' },
    drawing: 'cloud-colours',
    done: {
      es: 'Cuando la nube esté verde, todo sigue solo.',
      de: 'Ist die Wolke wieder grün, läuft alles von selbst weiter.',
    },
    steps: [
      draw(
        'cloud-colours',
        '¿La nube está amarilla? No hay internet.',
        'Ist die Wolke gelb? Dann fehlt das Internet.',
      ),
      draw(
        'cook',
        'Siga con los pedidos que ya están en la pantalla.',
        'Mit den Bestellungen auf dem Bildschirm weitermachen.',
      ),
      draw(
        'carry-ticket',
        'Los pedidos nuevos se los dice el mesero.',
        'Neue Bestellungen bringt der Service selbst.',
      ),
      draw('never-delete', 'No borre la app. Espere.', 'Die App nicht löschen. Warten.'),
    ],
  },
];

export const TASKS: EasyLesson[] = [...OFFICE, ...FLOOR, ...KITCHEN];
