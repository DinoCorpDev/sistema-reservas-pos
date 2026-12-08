/**
 * Short manuals per role (RNF-21), in German for the pilot and Spanish for support. They are a
 * document, like the receipt labels: each language is written whole, with the exact words the
 * screens show, and printed or read on a tablet. FR, IT and EN follow with a pilot there.
 */

export const HELP_LANGUAGES = ['de', 'es'] as const;
export type HelpLanguage = (typeof HELP_LANGUAGES)[number];

/** `setup`: the first steps of an owner who sets up the restaurant alone, without a visit (DEC-059). */
export const HELP_ROLES = ['setup', 'waiter', 'kitchen', 'manager', 'owner'] as const;
export type HelpRole = (typeof HELP_ROLES)[number];

export interface ManualSection {
  title: string;
  steps: readonly string[];
  tip?: string;
}

export interface Manual {
  title: string;
  intro: string;
  sections: readonly ManualSection[];
}

/** The help language for a UI language: Spanish for support, German for everyone else. */
export const helpLanguageOf = (uiLanguage: string): HelpLanguage =>
  uiLanguage === 'es' ? 'es' : 'de';

export const isHelpLanguage = (value: string): value is HelpLanguage =>
  (HELP_LANGUAGES as readonly string[]).includes(value);

export const isHelpRole = (value: string): value is HelpRole =>
  (HELP_ROLES as readonly string[]).includes(value);

export const HELP_CHROME: Record<
  HelpLanguage,
  {
    title: string;
    description: string;
    roles: Record<HelpRole, string>;
    roleHints: Record<HelpRole, string>;
    language: string;
    print: string;
    tip: string;
  }
> = {
  de: {
    title: 'Hilfe',
    description: 'Kurzanleitungen für jede Rolle. Auch ohne Internet auf der Kasse verfügbar.',
    roles: {
      setup: 'Erste Schritte',
      waiter: 'Service',
      kitchen: 'Küche',
      manager: 'Kasse & Schichtleitung',
      owner: 'Inhaber/in',
    },
    roleHints: {
      setup: 'Das Restaurant selbst einrichten: Tablets, Personal und Karte, ohne Hub und ohne Drucker',
      waiter: 'Tische, Bestellungen, Senden, Kassieren',
      kitchen: 'Bons am Küchenmonitor',
      manager: 'Schicht, Freigaben, Rückerstattung, Tagesabschluss',
      owner: 'Backoffice: Einrichtung, Personal, Karte, Berichte',
    },
    language: 'Sprache',
    print: 'Drucken',
    tip: 'Tipp',
  },
  es: {
    title: 'Ayuda',
    description: 'Manuales cortos para cada rol. Disponibles en la caja incluso sin internet.',
    roles: {
      setup: 'Primeros pasos',
      waiter: 'Mesero',
      kitchen: 'Cocina',
      manager: 'Caja y gerente',
      owner: 'Dueño',
    },
    roleHints: {
      setup: 'Montar el restaurante solo: tablets, personal y carta, sin hub ni impresora',
      waiter: 'Mesas, pedidos, enviar, cobrar',
      kitchen: 'Comandas en la pantalla de cocina',
      manager: 'Turno, autorizaciones, reembolsos, cierre del día',
      owner: 'Backoffice: configuración, personal, carta, reportes',
    },
    language: 'Idioma',
    print: 'Imprimir',
    tip: 'Consejo',
  },
};

const DE: Record<HelpRole, Manual> = {
  setup: {
    title: 'Erste Schritte: das Restaurant selbst einrichten',
    intro:
      'So richten Sie Zitas POS ohne Techniker-Besuch ein. Sie brauchen nur Internet (WLAN), ein Tablet für die Kasse und eines für die Küche (iPad oder Android). Ein Hub oder Drucker ist nicht nötig. Rechnen Sie mit etwa einer Stunde, je nach Grösse der Karte.',
    sections: [
      {
        title: '1. Anmelden',
        steps: [
          'Öffnen Sie auf einem Computer oder Tablet den Link, den Sie von DINOLABS erhalten haben, und melden Sie sich mit Ihrer E-Mail und dem vorläufigen Passwort an.',
          'Wählen Sie gleich ein eigenes Passwort («Mein Konto»).',
          'Die «Übersicht» zeigt eine Checkliste. Arbeiten Sie sie von oben nach unten ab: Jeder Punkt hat einen Knopf, der direkt zur richtigen Seite führt.',
        ],
      },
      {
        title: '2. Restaurant, Karte und Personal',
        steps: [
          '«Standort»: Name, Adresse, MWST-Nummer (UID) und die Sprachen Ihrer Gäste.',
          '«Bereiche & Tische»: Ihre Räume und Tische.',
          '«Katalog»: Kategorien und Gerichte mit Preis inkl. MWST, Allergenen und Übersetzung.',
          '«Mitarbeitende»: jede Person mit ihrer Rolle und einem 4- bis 6-stelligen PIN. Mindestens eine Person braucht die Rolle Schichtleitung.',
        ],
        tip: 'Sie müssen nicht alles am ersten Tag erfassen: Die Checkliste merkt sich, was noch fehlt.',
      },
      {
        title: '3. Die Kasse auf dem Tablet koppeln',
        steps: [
          'Im Backoffice: «Geräte & Stationen» → «Neues Gerät», Typ Kasse, Name zum Beispiel «Kasse 1».',
          'In der Liste beim Gerät auf «Kopplungscode erzeugen» tippen. Es erscheint ein QR-Code, 15 Minuten gültig.',
          'Am Tablet die Kamera öffnen und den QR-Code scannen. Das Tablet öffnet die Kasse und koppelt sich von selbst; danach fragt es nach dem PIN.',
          'Kein QR-Scanner? Auf dem Tablet im Browser die Adresse des Backoffice mit «/pos» am Ende öffnen und den Code eintippen.',
          'Als App speichern: iPad (Safari) → Teilen-Symbol → «Zum Home-Bildschirm». Android (Chrome) → Menü ⋮ → «App installieren». Danach öffnen Sie die Kasse über das Symbol «Kasse».',
        ],
      },
      {
        title: '4. Den Küchenbildschirm koppeln',
        steps: [
          '«Geräte & Stationen» → Stationen: eine Station «Küche» anlegen (und «Bar», wenn die Bar eigene Bons braucht). Im «Katalog» geben Sie bei jedem Gericht an, an welche Station es geht.',
          'Dann ein neues Gerät vom Typ Küchenmonitor anlegen. Ohne feste Station wählt die Person beim Anmelden, welche Station sie sieht.',
          'Wie bei der Kasse: «Kopplungscode erzeugen», mit dem Küchen-Tablet scannen, «Zum Home-Bildschirm».',
          'Ohne Drucker erscheinen die Bestellungen nur auf diesem Bildschirm. Lassen Sie das Küchen-Tablet am Strom.',
        ],
      },
      {
        title: '5. Üben und starten',
        steps: [
          '«Mein Plan» → «Übungsbetrieb»: Üben Sie mit Ihrem Team. Die Geräte zeigen dann ein oranges Band, nichts davon ist echt.',
          'Wenn die Checkliste fertig ist: in der «Übersicht» auf «Betrieb aktivieren» tippen.',
          'An der Kasse: mit dem PIN anmelden, «Kasse» → Schicht öffnen (Anfangsbestand zählen), und los geht’s.',
        ],
      },
      {
        title: 'Ohne Drucker und wenn das Internet ausfällt',
        steps: [
          'Beleg: Nach dem Kassieren erscheint er auf dem Bildschirm. Mit «Drucken» geht er an jeden Drucker, den das Tablet kennt (z. B. AirPrint), oder als PDF.',
          'Fällt das Internet aus, nimmt die Kasse weiter Bestellungen auf und kassiert. Alles wird gesendet, sobald das Internet zurück ist. Die Küche sieht neue Bestellungen erst dann.',
          'Löschen Sie nie die Browserdaten oder die App auf einem Tablet: Dort liegt, was noch nicht gesendet ist.',
          'Hilfe von DINOLABS: «Support-Zugang» im Backoffice freigeben und uns anrufen.',
        ],
      },
    ],
  },
  waiter: {
    title: 'Service: Bestellen und Kassieren',
    intro:
      'Die Kasse funktioniert auch ohne Internet. Alles, was Sie eingeben, bleibt auf dem Gerät gespeichert und wird später übertragen.',
    sections: [
      {
        title: 'Anmelden und abmelden',
        steps: [
          'Geben Sie Ihre PIN auf der Zifferntastatur ein und tippen Sie auf «Entsperren».',
          'Wenn Sie das Gerät verlassen, tippen Sie oben auf «Sperren». Die nächste Person meldet sich mit ihrer eigenen PIN an.',
          'Geben Sie Ihre PIN nie weiter: Jede Bestellung, jedes Storno und jede Zahlung trägt Ihren Namen.',
        ],
      },
      {
        title: 'Einen Tisch bedienen',
        steps: [
          'Öffnen Sie «Tische» und tippen Sie auf einen freien Tisch. Geben Sie die Anzahl Gäste ein und tippen Sie auf «Öffnen».',
          'Wählen Sie eine Kategorie und tippen Sie auf das Produkt. Fragt die Kasse nach einer Variante oder Option (z. B. welcher Kuchen), wählen Sie sie und tippen Sie auf «Hinzufügen».',
          'Mit «Produkt suchen» finden Sie ein Produkt nach Namen.',
          'Tippen Sie auf «Senden»: Die Positionen gehen an die richtige Station (Küche, Bar, Patisserie). Bei mehreren Gängen schicken Sie jeden Gang mit «Gang … schicken».',
          'Allergien des Tisches erfassen Sie mit «Allergien». Sie erscheinen auf jedem Bon.',
        ],
        tip: 'Farben auf dem Saalplan: frei, besetzt, in der Küche, bereit, wartet auf Zahlung. «Bereit» heisst: die Küche hat fertig – bitte servieren.',
      },
      {
        title: 'Theke und Take-away',
        steps: [
          'Tippen Sie auf «Theke» oder «Take-away» und dann auf «Neue Bestellung».',
          'Bestellen wie am Tisch; meistens wird gleich kassiert («Bezahlen»).',
          'Wenn Sie die Bestellung übergeben, tippen Sie auf «Ausgegeben».',
        ],
      },
      {
        title: 'Ändern, stornieren, Rabatt',
        steps: [
          'Tippen Sie auf eine Position und dann auf «Position bearbeiten»: Menge, Notiz, «Rabatt» oder «Stornieren» (mit Grund).',
          'Was schon in der Küche ist, braucht für ein Storno oft die «Freigabe durch Führungsperson»: Die Schichtleitung gibt ihre PIN auf Ihrem Gerät ein.',
          'Unter «Mehr» finden Sie: Tisch wechseln, Positionen übertragen, Rechnung teilen, Bedienung wechseln, Rabatt auf Bestellung.',
        ],
        tip: 'Nichts wird gelöscht: Jedes Storno bleibt mit Name, Grund und Uhrzeit sichtbar.',
      },
      {
        title: 'Kassieren',
        steps: [
          'Tippen Sie auf «Bezahlen» und wählen Sie die Zahlungsart: «Bar», «Karte» oder TWINT.',
          'Bei Bargeld geben Sie den erhaltenen Betrag bei «Gegeben» ein; die Kasse zeigt das Rückgeld. Bar wird auf 5 Rappen gerundet.',
          'Trinkgeld erfassen Sie bei «Trinkgeld» oder mit «Rückgeld als Trinkgeld». Es gehört nicht zum Umsatz.',
          'Ab CHF 400 verlangt der Beleg den «Name des Kunden».',
          'Getrennt zahlen: «Teilen» → «Gleich teilen», nach Positionen oder nach Platz.',
          'Tippen Sie auf «Zahlung bestätigen». Der Beleg erscheint; «Drucken» oder «Fertig».',
        ],
        tip: 'Bargeld geht in die offene Schicht der Kasse. Ist keine Schicht offen, bitten Sie die Schichtleitung, sie zu öffnen.',
      },
      {
        title: 'Ohne Internet',
        steps: [
          'Oben sehen Sie den Status: «Online», «Lokal (Hub)» oder «Offline». In allen drei Fällen können Sie weiterarbeiten.',
          '«Ausstehend: n» heisst: n Änderungen warten auf die Übertragung. Sie gehen automatisch hinaus, sobald die Verbindung zurück ist.',
          'Löschen Sie nie die Browserdaten der Kasse und deinstallieren Sie die App nicht: Ausstehende Änderungen gingen verloren.',
          'Meldet die Kasse eine neue Version, tippen Sie auf «Jetzt aktualisieren», wenn gerade niemand kassiert.',
        ],
      },
    ],
  },
  kitchen: {
    title: 'Küche: Bons am Küchenmonitor',
    intro:
      'Der Küchenmonitor zeigt nur die Bons Ihrer Station (Küche, Bar, Patisserie …). Er funktioniert im lokalen Netz auch ohne Internet.',
    sections: [
      {
        title: 'Station und Anmeldung',
        steps: [
          'Ist der Monitor keiner festen Station zugeordnet, fragt er zuerst «Welche Station?». Wählen Sie Ihre Station.',
          'Geben Sie Ihre PIN ein. Ein Monitor der Bar öffnet sich nur für Personen mit Zugang zu dieser Station.',
          'Mit «Andere Station wählen» wechseln Sie die Station; mit «Sperren» melden Sie sich ab.',
        ],
      },
      {
        title: 'Einen Bon abarbeiten',
        steps: [
          'Neue Bons erscheinen unter «Offen», die ältesten zuerst, mit der Wartezeit in Minuten.',
          'Tippen Sie auf «Beginnen», wenn Sie mit der Zubereitung anfangen.',
          'Tippen Sie auf «Fertig», wenn alles bereit ist. Der Service sieht es sofort auf der Kasse.',
          'Einzelne Positionen können Sie auch einzeln antippen, wenn nicht alles gleichzeitig fertig wird.',
        ],
        tip: 'Allergien des Tisches stehen gut sichtbar auf dem Bon. Lesen Sie sie vor dem Beginnen.',
      },
      {
        title: 'Änderungen und Fehler',
        steps: [
          'Wird eine Position storniert oder auf eine andere Bestellung verschoben, zeigt der Bon das an. Bestätigen Sie mit «Gesehen».',
          'Einen zu früh abgeschlossenen Bon holen Sie unter «Erledigt» mit «Zurückholen» zurück.',
          'Ist ein Drucker an der Station, druckt «Bon nachdrucken» den Bon nochmals.',
        ],
      },
    ],
  },
  manager: {
    title: 'Kasse und Schichtleitung',
    intro:
      'Die Schichtleitung öffnet und schliesst die Schichten, gibt heikle Aktionen frei und erstellt den Tagesabschluss (Z).',
    sections: [
      {
        title: 'Schicht öffnen',
        steps: [
          'Öffnen Sie auf der Kasse «Kasse».',
          'Zählen Sie das Wechselgeld nach Noten und Münzen und tippen Sie auf «Schicht mit … öffnen».',
          'Ohne offene Schicht kann diese Kasse kein Bargeld annehmen.',
        ],
      },
      {
        title: 'Während der Schicht',
        steps: [
          'Einlagen, Entnahmen und Ausgaben erfassen Sie mit «Bewegung» (Kassenbewegung), immer mit Grund.',
          'Der «X-Bericht» zeigt den Stand der Schicht, ohne sie zu schliessen.',
          'Freigaben: Wenn die Kasse «Freigabe durch Führungsperson» anzeigt, geben Sie Ihre PIN auf dem Gerät der Person ein und tippen Sie auf «Freigeben». Die Freigabe gilt nur für diese eine Aktion.',
          '«Schublade» öffnet die Kassenschublade ohne Verkauf; das wird protokolliert.',
        ],
      },
      {
        title: 'Rückerstattung, Kopie, Wieder öffnen',
        steps: [
          'Öffnen Sie «Bestellungen» → «Heute abgeschlossen» und wählen Sie die Bestellung.',
          '«Kopie drucken» druckt den Beleg mit dem Vermerk KOPIE.',
          '«Rückerstatten» bucht eine Rückerstattung mit Grund; Bargeld wird bar ausbezahlt, Karte am Terminal zurückgebucht.',
          '«Wieder öffnen» öffnet eine abgeschlossene Bestellung mit Grund. Der ursprüngliche Beleg bleibt bestehen.',
        ],
      },
      {
        title: 'Schicht schliessen',
        steps: [
          'Tippen Sie auf «Schicht abschliessen» und zählen Sie das Bargeld (Kassensturz).',
          'Gibt es eine Differenz zum Soll-Bestand, schreiben Sie die «Begründung der Differenz».',
          'Der Schichtbericht kann gedruckt werden.',
        ],
      },
      {
        title: 'Tagesabschluss (Z)',
        steps: [
          'Tippen Sie unter «Kasse» auf «Tagesabschluss» und geben Sie die PIN der Geschäftsführung ein.',
          'Die Kasse zeigt, was noch offen ist: offene Schichten und unbezahlte Bestellungen. Schliessen Sie zuerst alles ab.',
          'Geben Sie die Totale des Kartenterminals ein und begründen Sie Differenzen.',
          'Tippen Sie auf «Z-Abschluss erstellen». Der Z ist endgültig und wird für die Buchhaltung aufbewahrt.',
        ],
        tip: 'Der Z wird nie geändert. Fehler korrigiert man mit Rückerstattungen oder Bewegungen am nächsten Tag.',
      },
    ],
  },
  owner: {
    title: 'Inhaber/in: das Backoffice',
    intro:
      'Im Backoffice richten Sie das Restaurant ein und sehen die Zahlen. Sie öffnen es im Browser mit E-Mail und Passwort.',
    sections: [
      {
        title: 'Einrichten',
        steps: [
          'Die «Übersicht» zeigt eine Checkliste: Was noch fehlt, ist dort verlinkt.',
          '«Standort»: Adresse, MWST-Nummer (UID), Sprachen, Belegkopf und -fuss.',
          '«Bereiche & Tische»: der Saalplan. Ein Café mit Verkauf an der Theke braucht keinen.',
          '«Katalog»: Produkte, Kategorien und Zusatzoptionen, mit Preisen inkl. MWST und Übersetzungen.',
          '«MWST»: die Sätze und Regeln. Die Preise enthalten die MWST immer.',
        ],
      },
      {
        title: 'Geräte und Personal',
        steps: [
          '«Geräte & Stationen»: Kassen, Handhelds, Küchenmonitore, Drucker und Stationen (Küche, Bar, Patisserie).',
          'Ein neues Gerät koppeln: in der Liste auf «Kopplungscode erzeugen» tippen und innert 15 Minuten den QR-Code mit dem Tablet scannen oder den Code auf dem Gerät eingeben.',
          'Ein verlorenes Gerät deaktivieren Sie in der Liste: Es funktioniert sofort nicht mehr.',
          '«Mitarbeitende»: Personen, Rollen und PIN. Wer geht, wird deaktiviert, nicht gelöscht.',
        ],
      },
      {
        title: 'Zahlen und Kontrolle',
        steps: [
          '«Berichte»: Umsatz, MWST, Zahlungsarten und Exporte für die Treuhand.',
          '«Kasse»: Schichten und Tagesabschlüsse (Z) mit ihren Berichten.',
          '«Protokoll»: wer was wann gemacht hat – Stornos, Rabatte, Freigaben, Änderungen.',
          '«Konflikte»: Änderungen, die sich beim Übertragen widersprochen haben. Prüfen Sie sie regelmässig.',
        ],
      },
      {
        title: 'Plan, Übung und Support',
        steps: [
          '«Mein Plan»: Ihr Plan, was Sie davon nutzen und was er enthält.',
          '«Übungsbetrieb» (in «Mein Plan»): eine Kopie Ihres Restaurants zum Üben mit derselben Karte und denselben PIN. Bestellungen dort sind nie echt; die Geräte zeigen ein oranges Band.',
          '«Support-Zugang»: Geben Sie DINOLABS befristet Zugang, wenn wir Ihnen helfen sollen. Jede Aktion des Supports wird protokolliert.',
        ],
      },
    ],
  },
};

const ES: Record<HelpRole, Manual> = {
  setup: {
    title: 'Primeros pasos: montar el restaurante solo',
    intro:
      'Así se monta Zitas POS sin que vaya un técnico. Solo hace falta internet (wifi), una tablet para la caja y otra para la cocina (iPad o Android). No hace falta hub ni impresora. Cuente con una hora, según el tamaño de la carta.',
    sections: [
      {
        title: '1. Entrar',
        steps: [
          'En un computador o tablet, abra el enlace que le mandó DINOLABS y entre con su correo y la contraseña temporal.',
          'Ponga su propia contraseña de una vez («Mi cuenta»).',
          'El «Resumen» muestra una lista de verificación. Sígala de arriba abajo: cada punto tiene un botón que lleva a la página correcta.',
        ],
      },
      {
        title: '2. Restaurante, carta y personal',
        steps: [
          '«Sede»: nombre, dirección, número MWST (UID) y los idiomas de sus clientes.',
          '«Áreas y mesas»: sus salones y mesas.',
          '«Catálogo»: categorías y platos con precio con MWST incluida, alérgenos y traducción.',
          '«Personal»: cada persona con su rol y un PIN de 4 a 6 dígitos. Al menos una persona necesita el rol de gerente.',
        ],
        tip: 'No hace falta cargar todo el primer día: la lista recuerda lo que falta.',
      },
      {
        title: '3. Vincular la caja en la tablet',
        steps: [
          'En el backoffice: «Dispositivos y estaciones» → nuevo dispositivo, tipo caja, nombre por ejemplo «Kasse 1».',
          'En la lista, junto al dispositivo, tocar «Generar código de vinculación». Aparece un código QR válido 15 minutos.',
          'En la tablet, abrir la cámara y escanear el QR. La tablet abre la caja y se vincula sola; después pide el PIN.',
          '¿Sin lector de QR? En el navegador de la tablet, abrir la dirección del backoffice con «/pos» al final y escribir el código.',
          'Guardarla como app: iPad (Safari) → compartir → «Agregar a inicio». Android (Chrome) → menú ⋮ → «Instalar app». Desde ahí se abre la caja con el ícono «Kasse».',
        ],
      },
      {
        title: '4. Vincular la pantalla de cocina',
        steps: [
          '«Dispositivos y estaciones» → estaciones: crear una estación «Cocina» (y «Bar» si el bar necesita sus propias comandas). En el «Catálogo», cada plato dice a qué estación va.',
          'Después, crear un dispositivo nuevo de tipo pantalla de cocina. Sin estación fija, la persona elige al entrar qué estación ve.',
          'Igual que la caja: «Generar código de vinculación», escanear con la tablet de cocina y agregarla a inicio.',
          'Sin impresora, los pedidos solo aparecen en esta pantalla. Deje la tablet de cocina conectada a la corriente.',
        ],
      },
      {
        title: '5. Practicar y arrancar',
        steps: [
          '«Mi plan» → «Modo práctica»: practique con su equipo. Las tablets muestran una franja naranja y nada es real.',
          'Cuando la lista esté completa: en el «Resumen», tocar «Activar operación».',
          'En la caja: entrar con el PIN, «Caja» → abrir turno (contar el fondo inicial), y a vender.',
        ],
      },
      {
        title: 'Sin impresora y si se va el internet',
        steps: [
          'Recibo: al cobrar sale en la pantalla. Con «Imprimir» va a cualquier impresora que conozca la tablet (AirPrint, por ejemplo) o a PDF.',
          'Si se va el internet, la caja sigue tomando pedidos y cobrando. Todo se envía al volver la conexión; la cocina ve los pedidos nuevos solo entonces.',
          'Nunca borre los datos del navegador ni la app de una tablet: ahí está lo que todavía no se ha enviado.',
          'Ayuda de DINOLABS: habilitar el «Acceso de soporte» en el backoffice y llamarnos.',
        ],
      },
    ],
  },
  waiter: {
    title: 'Mesero: pedir y cobrar',
    intro:
      'La caja funciona también sin internet. Todo lo que ingresas queda guardado en el aparato y se envía después.',
    sections: [
      {
        title: 'Entrar y salir',
        steps: [
          'Escribe tu PIN en el teclado numérico y toca «Desbloquear».',
          'Cuando dejes el aparato, toca «Bloquear» arriba. La siguiente persona entra con su propio PIN.',
          'No compartas tu PIN: cada pedido, anulación y pago lleva tu nombre.',
        ],
      },
      {
        title: 'Atender una mesa',
        steps: [
          'Abre «Mesas» y toca una mesa libre. Escribe cuántos comensales son y toca «Abrir».',
          'Elige una categoría y toca el producto. Si la caja pregunta una variante u opción (por ejemplo, qué postre), elígela y toca «Agregar».',
          'Con «Buscar producto» encuentras un producto por su nombre.',
          'Toca «Enviar»: los ítems van a la estación correcta (cocina, bar, pastelería). Si hay varios tiempos, envía cada uno con «Enviar tiempo …».',
          'Las alergias de la mesa se registran con «Alergias». Aparecen en cada comanda.',
        ],
        tip: 'Colores del plano: libre, ocupada, en cocina, lista, esperando pago. «Lista» significa que la cocina terminó: hay que servir.',
      },
      {
        title: 'Barra y para llevar',
        steps: [
          'Toca «Barra» o «Para llevar» y luego «Abrir nuevo pedido».',
          'Se pide igual que en la mesa; casi siempre se cobra enseguida («Cobrar»).',
          'Cuando entregas el pedido, toca «Entregado».',
        ],
      },
      {
        title: 'Cambiar, anular, descuento',
        steps: [
          'Toca un ítem y luego «Editar ítem»: cantidad, nota, «Descuento» o «Anular» (con motivo).',
          'Lo que ya está en cocina muchas veces necesita la «Autorización de un gerente»: el gerente escribe su PIN en tu aparato.',
          'En «Más» encuentras: cambiar de mesa, transferir ítems, dividir la cuenta, cambiar mesero, descuento en el pedido.',
        ],
        tip: 'Nada se borra: cada anulación queda visible con nombre, motivo y hora.',
      },
      {
        title: 'Cobrar',
        steps: [
          'Toca «Cobrar» y elige el medio de pago: «Efectivo», «Tarjeta» o TWINT.',
          'En efectivo escribe lo recibido en «Recibido»; la caja muestra el cambio. El efectivo se redondea a 5 céntimos.',
          'La propina se registra en «Propina» o con «Cambio como propina». No es parte de la venta.',
          'Desde CHF 400 el recibo exige el «Nombre del cliente».',
          'Pagar por separado: «Dividir» → «En partes iguales», por ítems o por puesto.',
          'Toca «Confirmar pago». Aparece el recibo; «Imprimir» o «Listo».',
        ],
        tip: 'El efectivo entra en el turno abierto de la caja. Si no hay turno abierto, pide al gerente que lo abra.',
      },
      {
        title: 'Sin internet',
        steps: [
          'Arriba ves el estado: «En línea», «Local (hub)» o «Sin conexión». En los tres casos puedes seguir trabajando.',
          '«Pendientes: n» significa que n cambios esperan ser enviados. Salen solos cuando vuelve la conexión.',
          'Nunca borres los datos del navegador de la caja ni desinstales la app: se perderían los cambios pendientes.',
          'Si la caja avisa una versión nueva, toca «Actualizar ahora» cuando nadie esté cobrando.',
        ],
      },
    ],
  },
  kitchen: {
    title: 'Cocina: comandas en la pantalla',
    intro:
      'La pantalla de cocina muestra solo las comandas de tu estación (cocina, bar, pastelería…). Funciona en la red local también sin internet.',
    sections: [
      {
        title: 'Estación y entrada',
        steps: [
          'Si la pantalla no tiene una estación fija, primero pregunta «¿Qué estación?». Elige la tuya.',
          'Escribe tu PIN. La pantalla del bar solo abre para quien tiene acceso a esa estación.',
          'Con «Elegir otra estación» cambias de estación; con «Bloquear» sales.',
        ],
      },
      {
        title: 'Preparar una comanda',
        steps: [
          'Las comandas nuevas aparecen en «Abiertos», las más antiguas primero, con los minutos de espera.',
          'Toca «Empezar» cuando comiences a prepararla.',
          'Toca «Listo» cuando todo esté preparado. El mesero lo ve al instante en la caja.',
          'También puedes tocar ítems sueltos si no todo sale a la vez.',
        ],
        tip: 'Las alergias de la mesa se ven destacadas en la comanda. Léelas antes de empezar.',
      },
      {
        title: 'Cambios y errores',
        steps: [
          'Si un ítem se anula o pasa a otro pedido, la comanda lo muestra. Confírmalo con «Visto».',
          'Una comanda cerrada antes de tiempo se recupera en «Terminados» con «Recuperar».',
          'Si la estación tiene impresora, «Reimprimir comanda» la imprime otra vez.',
        ],
      },
    ],
  },
  manager: {
    title: 'Caja y gerente',
    intro:
      'El gerente abre y cierra los turnos, autoriza las acciones delicadas y hace el cierre del día (Z).',
    sections: [
      {
        title: 'Abrir el turno',
        steps: [
          'En la caja abre «Caja».',
          'Cuenta el fondo de cambio por billetes y monedas y toca «Abrir turno con …».',
          'Sin turno abierto, esa caja no puede recibir efectivo.',
        ],
      },
      {
        title: 'Durante el turno',
        steps: [
          'Entradas, retiros y gastos se registran con «Movimiento» (movimiento de caja), siempre con motivo.',
          'El «Informe X» muestra cómo va el turno sin cerrarlo.',
          'Autorizaciones: cuando la caja muestra «Autorización de un gerente», escribe tu PIN en el aparato de la persona y toca «Autorizar». Vale solo para esa acción.',
          '«Cajón» abre el cajón sin venta; queda registrado.',
        ],
      },
      {
        title: 'Reembolso, copia, reabrir',
        steps: [
          'Abre «Pedidos» → «Cerrados hoy» y elige el pedido.',
          '«Imprimir copia» imprime el recibo con la marca COPIA.',
          '«Reembolsar» registra un reembolso con motivo; el efectivo se devuelve en efectivo y la tarjeta en el terminal.',
          '«Reabrir» abre un pedido cerrado con motivo. El recibo original se conserva.',
        ],
      },
      {
        title: 'Cerrar el turno',
        steps: [
          'Toca «Cerrar turno» y cuenta el efectivo (arqueo).',
          'Si hay diferencia con lo esperado, escribe el «Motivo de la diferencia».',
          'El informe del turno se puede imprimir.',
        ],
      },
      {
        title: 'Cierre del día (Z)',
        steps: [
          'En «Caja» toca «Cierre del día» y escribe el PIN de gerencia.',
          'La caja muestra lo que falta: turnos abiertos y pedidos sin pagar. Ciérralos primero.',
          'Escribe los totales del terminal de tarjetas y explica las diferencias.',
          'Toca «Crear cierre Z». El Z es definitivo y se guarda para la contabilidad.',
        ],
        tip: 'El Z nunca se modifica. Los errores se corrigen con reembolsos o movimientos al día siguiente.',
      },
    ],
  },
  owner: {
    title: 'Dueño: el backoffice',
    intro:
      'En el backoffice se configura el restaurante y se ven los números. Se abre en el navegador con correo y contraseña.',
    sections: [
      {
        title: 'Configurar',
        steps: [
          'El «Resumen» muestra una lista de verificación con enlaces a lo que falta.',
          '«Sede»: dirección, número de IVA (UID), idiomas, encabezado y pie del recibo.',
          '«Áreas y mesas»: el plano. Un café que vende en mostrador no lo necesita.',
          '«Catálogo»: productos, categorías y modificadores, con precios con IVA incluido y traducciones.',
          '«IVA (MWST)»: las tasas y reglas. Los precios siempre incluyen el IVA.',
        ],
      },
      {
        title: 'Aparatos y personal',
        steps: [
          '«Dispositivos y estaciones»: cajas, handhelds, pantallas de cocina, impresoras y estaciones (cocina, bar, pastelería).',
          'Vincular un aparato nuevo: en la lista toca «Generar código de vinculación» y, antes de 15 minutos, escanea el QR con la tablet o escribe el código en el aparato.',
          'Un aparato perdido se desactiva en la lista: deja de funcionar al instante.',
          '«Personal»: personas, roles y PIN. Quien se va se desactiva, no se borra.',
        ],
      },
      {
        title: 'Números y control',
        steps: [
          '«Reportes»: ventas, IVA, medios de pago y exportaciones para la contabilidad.',
          '«Caja»: turnos y cierres del día (Z) con sus informes.',
          '«Registro de auditoría»: quién hizo qué y cuándo (anulaciones, descuentos, autorizaciones, cambios).',
          '«Conflictos»: cambios que se contradijeron al sincronizar. Revísalos con frecuencia.',
        ],
      },
      {
        title: 'Plan, práctica y soporte',
        steps: [
          '«Mi plan»: tu plan, lo que usas de él y lo que incluye.',
          '«Modo práctica» (en «Mi plan»): una copia de tu restaurante para practicar con la misma carta y los mismos PIN. Ahí nada es real; los aparatos muestran una franja naranja.',
          '«Acceso de soporte»: da a DINOLABS acceso por un tiempo cuando necesites ayuda. Cada acción del soporte queda registrada.',
        ],
      },
    ],
  },
};

export const MANUALS: Record<HelpLanguage, Record<HelpRole, Manual>> = { de: DE, es: ES };
