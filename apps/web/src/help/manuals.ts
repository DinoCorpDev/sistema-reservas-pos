/**
 * Short manuals per role (RNF-21), in German for the pilot and Spanish for support. They are a
 * document, like the receipt labels: each language is written whole, with the exact words the
 * screens show, and printed or read on a phone or tablet. FR, IT and EN follow with a pilot there.
 */

export const HELP_LANGUAGES = ['de', 'es'] as const;
export type HelpLanguage = (typeof HELP_LANGUAGES)[number];

/**
 * `setup`: the whole step by step on one page, from the first sign-in to the day's Z, for someone
 * who sets up and runs the restaurant alone over the internet, without hub or printer
 * (DEC-059, DEC-060).
 */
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

/**
 * What the help offers: a guide per job. The one to set up a restaurant only shows to whoever opened
 * its own address, which DINOLABS sends (DEC-065).
 */
export const helpTabs = (open: HelpRole | null): HelpRole[] =>
  HELP_ROLES.filter((role) => role !== 'setup' || open === 'setup');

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
      setup: 'Schritt für Schritt',
      waiter: 'Service',
      kitchen: 'Küche',
      manager: 'Kasse & Schichtleitung',
      owner: 'Inhaber/in',
    },
    roleHints: {
      setup:
        'Alles der Reihe nach: Restaurant einrichten, Handys und Tablets koppeln, verkaufen und den Tag abschliessen, nur mit Internet',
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
      setup: 'Paso a paso',
      waiter: 'Mesero',
      kitchen: 'Cocina',
      manager: 'Caja y gerente',
      owner: 'Dueño',
    },
    roleHints: {
      setup:
        'Todo, en orden: montar el restaurante, vincular celulares y tablets, vender y cerrar el día, solo con internet',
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
    title: 'Schritt für Schritt: das Restaurant mit Internet einrichten und betreiben',
    intro:
      'Alles, was zu tun ist, der Reihe nach: von der ersten Anmeldung bis zum Tagesabschluss. Das System arbeitet über das Internet, auf Handys und Tablets, ohne Hub und ohne Drucker, und jeder Schritt verwendet dieselben Wörter wie der Bildschirm. Rechnen Sie für die Einrichtung mit ein bis zwei Stunden, je nach Grösse der Karte.',
    sections: [
      {
        title: '1. Bevor Sie beginnen',
        steps: [
          'Stabiles Internet im Lokal. Am besten ein eigenes WLAN nur für die Geräte des Restaurants, getrennt vom Gäste-WLAN.',
          'Ein Plan B fürs Internet: ein Handy mit Daten, das seine Verbindung teilen kann (Hotspot), falls das WLAN ausfällt.',
          'Ein Handy oder Tablet für die Kasse und eines für die Küche (iPhone, iPad oder Android, mit aktuellem Safari oder Chrome), jedes mit Ladegerät. Bereitet die Bar ihre Getränke selbst zu, ein weiteres für die Bar.',
          'Handy oder Tablet? Beide können dasselbe. Das Handy ist praktisch am Tisch und im kleinen Lokal; ein quer gehaltenes Tablet zeigt mehr auf einmal: die Karte neben dem Bon und in der Küche mehrere Bons nebeneinander. Servicekräfte können auch ihr eigenes Handy benutzen (Schritt 11).',
          'Das Kartenterminal arbeitet für sich, mit eigener Verbindung: An der Kasse wird nur erfasst, dass mit Karte bezahlt wurde.',
          'Halten Sie bereit: Firma, Adresse und UID-Nummer; die Karte mit Preisen (inkl. MWST), Allergenen und Herkunft von Fleisch und Fisch; die Liste des Personals mit Rolle.',
          'Die Zugangsdaten: die Adresse des Systems, Ihre E-Mail und ein vorläufiges Passwort. DINOLABS gibt sie Ihnen telefonisch.',
        ],
        tip: 'Diese Anleitung finden Sie immer unter «Hilfe», im Backoffice und an der Kasse. Sie lässt sich drucken.',
      },
      {
        title: '2. Anmelden und eigenes Passwort',
        steps: [
          'Öffnen Sie die Adresse des Systems auf einem Computer und melden Sie sich mit E-Mail und vorläufigem Passwort an. Zum Einrichten ist ein Computer bequemer als ein Handy oder Tablet.',
          'Das System verlangt «Bitte legen Sie ein eigenes Passwort fest, bevor Sie weiterarbeiten.»: Wählen Sie eines mit mindestens 10 Zeichen und bewahren Sie es gut auf.',
          'Die Sprache des Backoffice ändern Sie unter «Mein Konto» → «Sprache der Oberfläche».',
          'Öffnen Sie die «Übersicht». Die Liste «Einrichtung» zeigt, was für den Betrieb noch fehlt: Mit «Liste anzeigen» sehen Sie alles, und jeder Punkt hat einen Knopf «Öffnen», der zur richtigen Seite führt. Die Schritte 3 bis 8 füllen sie aus.',
        ],
        tip: 'Gibt es das Restaurant noch nicht, legt DINOLABS es in der Support-Konsole an («Neues Restaurant») und gibt Ihnen E-Mail und vorläufiges Passwort, das nur einmal angezeigt wird.',
      },
      {
        title: '3. Angaben zum Standort',
        steps: [
          '«Standort» → «Angaben»: «Name des Restaurants», «Firma (Rechtsträger)», Strasse und Nummer, Postleitzahl, Ort und Kanton.',
          '«UID-Nummer» im Format CHE-123.456.789. Auf dem Beleg steht sie mit dem Zusatz MWST.',
          '«Standortsprache», «Küchensprache» (die Sprache der Bons) und «Sprachen für Menü und Belege»: die Standortsprache und mindestens eine weitere.',
          'Optional: «Text oben auf dem Beleg» und «Text unten auf dem Beleg».',
          '«Betriebsregeln»: Bei «Bargeld kassieren» ist «Nur an der Kasse» am einfachsten: Die Servicekräfte kassieren auf ihrem eigenen Handy dann nur Karte und TWINT. Prüfen Sie auch «Zuständigkeit für Tische» und ab wann ein Rabatt oder eine Rückerstattung die Freigabe der Geschäftsführung braucht.',
          '«Hub-Adressen»: leer lassen. Leer heisst ohne Hub: Handys und Tablets sprechen direkt mit dem Internet.',
        ],
      },
      {
        title: '4. Bereiche und Tische',
        steps: [
          '«Bereiche & Tische» → «Neuer Bereich»: zum Beispiel «Saal» und «Terrasse».',
          'In jedem Bereich «Neuer Tisch»: «Bezeichnung» (die Tischnummer), «Plätze» und «Form».',
          '«Tischplan»: Ziehen Sie die Tische an ihren Platz im Lokal und tippen Sie auf «Plan speichern». Die Kasse zeigt den Plan genau so.',
        ],
        tip: 'Ein Café, das nur an der Theke verkauft, braucht keine Tische.',
      },
      {
        title: '5. Küchenstationen',
        steps: [
          '«Geräte & Stationen» → «Küchenstationen» → «Neue Station»: «Küche».',
          'Legen Sie «Bar» nur an, wenn die Bar ein eigenes Handy oder Tablet hat. Sonst gehen auch die Getränke an «Küche».',
          'Lassen Sie «Drucker» leer: Ohne Hub wird nicht auf Netzwerkdrucker gedruckt. Deshalb braucht jede Station ihren Küchenbildschirm (Schritt 8).',
        ],
      },
      {
        title: '6. Die Speisekarte',
        steps: [
          '«Kategorien» → «Neue Kategorie»: Vorspeisen, Hauptgerichte, Desserts, Getränke … in der Reihenfolge, in der sie an der Kasse erscheinen sollen. Mit «Übersetzungen» erfassen Sie die Namen in den anderen Sprachen.',
          '«Speisekarte» → «Neues Gericht»: Name, «Kategorie», «Steuerkategorie (MWST)» und Preis. Der Preis enthält die MWST immer: Das System rechnet sie heraus, nie dazu.',
          'Öffnen Sie dann das Gericht und füllen Sie seine Register aus. «Stationen»: an welche Station es geht. Das ist Pflicht: Ohne Station erscheint der Bon auf keinem Bildschirm.',
          '«Allergene & Herkunft»: Allergene ankreuzen und «Allergene geprüft und vollständig» bestätigen, auch wenn es keine hat. Enthält das Gericht Fleisch, Geflügel oder Fisch, schalten Sie in «Grunddaten» «Enthält Fleisch, Geflügel oder Fisch» ein und geben das Herkunftsland an.',
          '«Übersetzungen»: der Name des Gerichts in mindestens einer weiteren Sprache.',
          'Optional: «Preise & Varianten» (zum Beispiel Glas oder Flasche) und «Zusatzoptionen» (Garstufe, Beilage, Extras). Die Gruppen dafür legen Sie unter «Zusatzoptionen» → «Neue Gruppe» an.',
          '«MWST» enthält bereits die gültigen Schweizer Sätze. Prüfen Sie nur, dass die Liste der «Übersicht» keine fehlende Regel meldet, und ändern Sie keine Sätze ohne Rücksprache mit der Treuhand.',
        ],
        tip: 'Ist die Karte gross, schicken Sie sie DINOLABS (als Excel oder PDF): Sie kann in einem Schritt geladen werden.',
      },
      {
        title: '7. Personal und PIN',
        steps: [
          '«Mitarbeitende» → «Neue Person»: «Name», «Rollen», «PIN» (4 bis 6 Ziffern, für jede Person anders), «Sprache der Oberfläche» und «Standorte».',
          'Rollen: «Administrator» (alles), «Geschäftsführung» (Schichten, Freigaben und Tagesabschluss), «Kasse», «Service» und «Küche».',
          'E-Mail und Passwort nur für Personen, die ins Backoffice müssen. Für Kasse und Küche genügt der PIN.',
          'Mindestens eine Person mit der Rolle «Geschäftsführung» und PIN: Sie gibt Stornos und Rabatte frei und macht den Tagesabschluss. Auch Sie selbst brauchen einen PIN für die Kasse: in Ihrer Zeile der Liste «PIN setzen».',
          'Für die Küche mindestens eine Person mit der Rolle «Küche» und eigenem PIN anlegen. Eine Person ist immer nur auf einem Handy oder Tablet angemeldet: Wer an der Kasse angemeldet ist, kommt nicht gleichzeitig in die Küche.',
          'Optional: «Kellner einladen» zeigt einen QR-Code. Die Person scannt ihn mit ihrem Handy und gibt Name, PIN und Sprache ein; Sie bestätigen mit «Freigeben».',
        ],
        tip: 'Niemand gibt seinen PIN weiter: Jede Bestellung, jedes Storno und jede Zahlung trägt den Namen der Person.',
      },
      {
        title: '8. Die Geräte anlegen',
        steps: [
          '«Geräte & Stationen» → «Kassen & Geräte» → «Neues Gerät».',
          'Die Kasse: «Typ» «Kasse», Name «Kasse 1» und «Präfix» K1. Das Präfix nummeriert Bestellungen ohne Internet und darf am Standort nur einmal vorkommen.',
          'Die Küche: «Typ» «Küchenbildschirm (KDS)», Name «Küche», Präfix KD1 und «Küchenstation» «Küche». Haben Sie «Bar» angelegt, einen zweiten Bildschirm mit der Station «Bar».',
          'Optional, für ein weiteres Handy des Restaurants zum Bestellen am Tisch: «Typ» «Handgerät», Name «Handy 1» und Präfix H1. Die eigenen Handys der Servicekräfte legen Sie hier nicht an: Sie werden in Schritt 11 gekoppelt.',
          'Legen Sie keine Geräte vom Typ «Hub (Server im Lokal)» und keine Drucker an.',
          'Wenn Sie üben wollen, koppeln Sie die Handys und Tablets noch nicht: zuerst Schritt 10.',
        ],
      },
      {
        title: '9. So koppeln Sie ein Handy oder Tablet',
        steps: [
          'In der Liste beim Gerät auf «Koppeln» tippen. Es erscheinen ein QR-Code und derselbe Code zum Eintippen, 15 Minuten gültig.',
          'Android: die Kamera öffnen und auf den QR-Code richten. Auf den angezeigten Link tippen: Die Kasse (oder die Küche) öffnet sich, koppelt sich von selbst und fragt nach dem PIN. Danach als App speichern: in Chrome Menü ⋮ → «App installieren».',
          'iPhone oder iPad: zuerst als App speichern. In Safari die Adresse des Systems mit /pos am Ende öffnen (/kds für die Küche) → Teilen-Symbol → «Zum Home-Bildschirm». Dann über das neue Symbol öffnen und dort den Code eintippen. Nicht den QR-Code scannen: Er öffnet Safari, und die App auf dem Home-Bildschirm hat ihre eigenen Daten.',
          'Von da an immer über das Symbol «Kasse» oder «Küche» öffnen. Geht die Kamera nicht, können Sie auch auf Android diese Adresse im Browser öffnen und den Code eintippen.',
          'Zum Koppeln braucht es Internet. Jeder Code gilt nur einmal: Erscheint «Kopplung nicht möglich», nochmals auf «Koppeln» tippen und den neuen Code verwenden.',
          'Jedes Gerät der Liste läuft auf genau einem Handy oder Tablet: Für ein anderes «Entkoppeln» und einen neuen Code erzeugen.',
        ],
      },
      {
        title: '10. Üben (empfohlen)',
        steps: [
          '«Mein Plan» → «Übungsbetrieb» → «Übungsbetrieb erstellen»: eine Kopie des Restaurants mit derselben Karte, demselben Tischplan und denselben PIN.',
          'Die Kopie zeigt Karte und Personal von diesem Moment. Kommen später Gerichte oder Personen dazu: «Neu kopieren» und die Handys und Tablets neu koppeln.',
          'Bei jedem Übungsgerät auf «Koppeln» tippen und das Handy oder Tablet koppeln, wie in Schritt 9.',
          'Handys und Tablets zeigen das orange Band «Übungsmodus – keine echten Bestellungen». Üben Sie mit dem Team einen ganzen Service: Tisch öffnen, senden, in der Küche fertig melden, bar und mit Karte kassieren, Schicht abschliessen.',
          'Nichts aus dem Übungsbetrieb erscheint in den Berichten.',
          'Danach auf «Neu kopieren» tippen: Handys und Tablets werden vom Übungsbetrieb entkoppelt und zeigen «Gerät entkoppelt». Wenn nicht, die App schliessen und wieder öffnen.',
        ],
      },
      {
        title: '11. Die Handys und Tablets des Restaurants koppeln',
        steps: [
          'Kasse: In «Geräte & Stationen» bei «Kasse 1» auf «Koppeln» tippen und das Handy oder Tablet der Kasse koppeln, wie in Schritt 9.',
          'Küche: dasselbe mit «Küche» und dem Handy oder Tablet der Küche (und mit «Bar», falls vorhanden).',
          'PIN testen: an der Kasse den PIN der Kasse, in der Küche den PIN der Küche. Oben muss die Wolke grün sein: Die Verbindung steht (auf grossen Bildschirmen steht auch «Online»).',
          'Das Handy oder Tablet der Küche bleibt immer am Strom, im WLAN und mit eingeschaltetem Bildschirm: Ohne Drucker erscheinen die Bons nur dort. Ein Handy stellen Sie am besten in eine Halterung und auf «Nicht stören».',
          'Servicekräfte mit eigenem Handy (optional, wenn Ihr Plan es enthält): unter «Service-Telefone» → «Code für Service-Telefon», oder an der Kasse mit dem Telefon-Symbol. Jede Person mit der Rolle «Service» scannt den QR-Code mit ihrem Handy und gibt ihren PIN ein; als App speichern ist nicht nötig.',
          'Am Ende der Schicht tippt die Servicekraft auf ihrem Handy auf «Abmelden»: Es wird entkoppelt und seine Daten werden gelöscht. Am nächsten Tag scannt sie einen neuen Code. Jedes dieser Handys zählt als ein Gerät Ihres Plans.',
        ],
        tip: 'Damit der Bildschirm nicht ausgeht: iPhone oder iPad → Einstellungen → Anzeige & Helligkeit → Automatische Sperre → Nie. Android → Einstellungen → Display → Bildschirm-Timeout, den höchsten Wert.',
      },
      {
        title: '12. Den Betrieb aktivieren',
        steps: [
          'Ist die Liste der «Übersicht» vollständig, tippen Sie auf «Betrieb aktivieren». Tun Sie es an dem Tag, an dem Sie wirklich zu verkaufen beginnen.',
          'Der Bondrucker steht auf «Empfohlen»: Er hält die Aktivierung nicht auf. Ohne Drucker erscheint der Beleg auf dem Bildschirm.',
        ],
      },
      {
        title: '13. Jeden Tag: öffnen',
        steps: [
          'Handys und Tablets einschalten und prüfen, dass sie im WLAN sind. Oben an der Kasse muss die Wolke grün sein.',
          'Jede Person meldet sich mit ihrem PIN an. Bei «Arbeitszeit starten?» tippt sie auf «Einstempeln», damit ihre Stunden zählen.',
          'Die Geschäftsführung an der Kasse: «Kasse» → Wechselgeld nach «Noten» und «Münzen» zählen → «Schicht mit … öffnen». Ohne offene Schicht kann kein Bargeld angenommen werden.',
          'In der Küche meldet sich jede Person mit ihrem PIN am Bildschirm ihrer Station an.',
        ],
      },
      {
        title: '14. Während des Service',
        steps: [
          'Auf dem Handy sind «Tische», «Bestellungen», «Theke», «Take-away» und «Kasse» unten (auf dem Tablet oben), und die Bestellung hat zwei Register: «Karte» zum Hinzufügen und «Bon» mit dem, was bestellt ist.',
          '«Tische» → freien Tisch antippen → Anzahl Gäste → «Öffnen».',
          'Produkte antippen und dann «Senden»: Der Bon erscheint auf dem Küchenbildschirm.',
          'In der Küche: «Beginnen» beim Start und «Fertig», wenn alles bereit ist. An der Kasse wird der Tisch als bereit markiert: bitte servieren.',
          'Sind die Teller am Tisch, an der Kasse auf «Serviert» tippen (Theke und Take-away: «Ausgegeben»). Der Tisch wird erst frei, wenn alles serviert und bezahlt ist.',
          'Kassieren: «Bezahlen» → «Bar», «Karte» oder TWINT → «Zahlung bestätigen». Die Karte läuft über das Terminal; an der Kasse wird sie nur erfasst.',
          'Der Beleg erscheint auf dem Bildschirm. «Drucken» schickt ihn an einen Drucker, den das Handy oder Tablet kennt (z. B. AirPrint), oder als PDF; sonst «Fertig».',
          'Theke und Take-away: «Theke» oder «Take-away» → «Neue Bestellung».',
        ],
        tip: 'Stornieren, Rabatte, Rechnung teilen, Rückerstattungen und Freigaben stehen in den Anleitungen «Service» und «Kasse & Schichtleitung» dieser Hilfe.',
      },
      {
        title: '15. Jeden Tag: abschliessen',
        steps: [
          'Kassieren Sie alle Tische. Oben neben der Wolke darf auf keinem Handy oder Tablet mehr eine Zahl stehen («Ausstehend»).',
          'Die Geschäftsführung an der Kasse: «Kasse» → «Schicht abschliessen» und das Bargeld nach Noten und Münzen zählen. Stimmt es nicht mit dem «Soll-Bestand» überein, den Grund angeben.',
          '«Kasse» → «Tagesabschluss»: «PIN der Geschäftsführung» → «Weiter». Steht etwas unter «Noch offen» (offene Schichten oder unbezahlte Bestellungen), zuerst abschliessen.',
          '«Abgleich mit dem Zahlungsterminal»: das Total aus dem Tagesabschluss des Kartenterminals eingeben und jede Differenz begründen.',
          '«Z-Abschluss erstellen». Der Z ist endgültig und braucht Internet.',
          'Jede Person tippt auf «Ausstempeln» (im Menü mit ihrem Namen oder ihren Initialen, oben rechts). Lassen Sie Handys und Tablets am Strom.',
        ],
        tip: 'Der Z wird nie geändert. Ein Fehler wird am nächsten Tag mit einer Rückerstattung oder einer Kassenbewegung korrigiert.',
      },
      {
        title: '16. Wenn das Internet ausfällt',
        steps: [
          'Oben an der Kasse wechselt die Wolke von Grün auf Gelb: «Offline». Bestellen und bar kassieren geht weiter, mit Karte auch, wenn das Terminal eine eigene Verbindung hat.',
          'Die Küche erhält neue Bestellungen ERST, wenn das Internet zurück ist: Der Service bringt den Bon persönlich in die Küche.',
          'Die gelbe Zahl neben der Wolke zählt, was auf das Senden wartet (auf grossen Bildschirmen «Ausstehend: n»). Es geht von selbst hinaus, sobald die Verbindung zurück ist: Sie müssen nichts tun.',
          'Um schnell wieder online zu sein, verbinden Sie die Geräte mit dem Hotspot eines Handys mit Daten.',
          'Der Tagesabschluss (Z) und das Koppeln eines neuen Handys oder Tablets warten, bis das Internet zurück ist.',
          'Löschen Sie nie die Browserdaten und deinstallieren Sie die App auf keinem Handy oder Tablet: Dort liegt, was noch nicht gesendet ist.',
        ],
      },
      {
        title: '17. Zahlen und Buchhaltung',
        steps: [
          '«Berichte»: «Umsatz», «MWST», «Trinkgeld», «Storno & Rabatte» und «Zeiten» für den gewählten Zeitraum. Unter «Export» finden Sie die Dateien für Buchhaltung und Treuhand.',
          '«Kasse»: die bisherigen Z-Abschlüsse und das Kassenbuch des Tages («CSV herunterladen»).',
          '«Arbeitszeit»: Ein- und Ausstempeln des Personals und die Stunden jeder Person.',
          '«Protokoll»: wer was storniert, rabattiert oder geändert hat, wann und warum.',
          '«Konflikte»: Änderungen ohne Internet, die beim Synchronisieren kollidierten. Prüfen Sie sie und markieren Sie sie mit «Erledigt».',
        ],
      },
      {
        title: '18. Änderungen und Probleme',
        steps: [
          'Neues Gericht oder neuer Preis: «Speisekarte» im Backoffice. Handys und Tablets erhalten es von selbst über das Internet.',
          'Ein Gericht ist ausverkauft: «Speisekarte» → das Gericht → «Verfügbarkeit».',
          'Neue Person: «Mitarbeitende» → «Neue Person». Wer geht: «Person deaktivieren» (wird nicht gelöscht, die Geschichte bleibt).',
          'Handy oder Tablet verloren oder gestohlen: «Geräte & Stationen» → «Gerät deaktivieren» (beim eigenen Handy einer Servicekraft: «Service-Telefone» → «Deaktivieren»). Es funktioniert sofort nicht mehr.',
          'Ein Handy oder Tablet ersetzen: «Entkoppeln» und das neue mit einem neuen Code koppeln (Schritt 9).',
          'Meldet die Kasse «Eine neue Version ist bereit.», tippen Sie auf «Jetzt aktualisieren», wenn gerade niemand kassiert.',
          'Hilfe von DINOLABS: «Support-Zugang» → «Zugang gewähren», mit «Dauer» und «Grund». Jede Aktion des Supports wird protokolliert, und Sie können den Zugang jederzeit widerrufen.',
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
          'Sind die Teller am Tisch, tippen Sie auf «Serviert». Der Tisch wird frei, wenn alles serviert und bezahlt ist.',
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
          'Oben sehen Sie den Status: Wolke grün heisst «Online», gelb heisst «Offline». Auch offline können Sie weiter bestellen und kassieren.',
          'Offline erhält die Küche keine neuen Bestellungen: Bringen Sie ihr den Bon persönlich.',
          'Die Zahl neben der Wolke («Ausstehend») sagt, wie viele Änderungen auf die Übertragung warten. Sie gehen automatisch hinaus, sobald die Verbindung zurück ist.',
          'Löschen Sie nie die Browserdaten der Kasse und deinstallieren Sie die App nicht: Ausstehende Änderungen gingen verloren.',
          'Meldet die Kasse eine neue Version, tippen Sie auf «Jetzt aktualisieren», wenn gerade niemand kassiert.',
        ],
      },
    ],
  },
  kitchen: {
    title: 'Küche: Bons am Küchenmonitor',
    intro:
      'Der Küchenmonitor zeigt nur die Bons Ihrer Station (Küche, Bar, Patisserie …). Die Bons kommen über das Internet: Fällt es aus, kommt Neues erst, wenn die Verbindung zurück ist; bis dahin bringt der Service den Bon persönlich.',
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
          '«Geräte & Stationen»: Kassen, Handgeräte, Küchenmonitore, Drucker und Stationen (Küche, Bar, Patisserie).',
          'Ein neues Gerät koppeln: in der Liste auf «Koppeln» tippen und innert 15 Minuten den QR-Code mit dem Handy oder Tablet scannen oder den Code dort eingeben (iPhone und iPad: siehe oben «Ein iPhone oder iPad verbinden»).',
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
    title: 'Paso a paso: montar y operar el restaurante con internet',
    intro:
      'Todo lo que hay que hacer, en orden: desde la primera entrada hasta el cierre del día. El sistema trabaja por internet, en celulares y tablets, sin hub ni impresora, y cada paso usa las mismas palabras que se ven en la pantalla. Cuente con una o dos horas para montar todo, según el tamaño de la carta.',
    sections: [
      {
        title: '1. Antes de empezar',
        steps: [
          'Internet estable en el local. Mejor una red wifi solo para los aparatos del restaurante, separada de la de los clientes.',
          'Un plan B de internet: un celular con datos que pueda compartir su conexión (punto de acceso) si se cae el wifi.',
          'Un celular o una tablet para la caja y otro para la cocina (iPhone, iPad o Android, con Safari o Chrome al día), cada uno con su cargador. Si la barra prepara sus propias bebidas, uno más para la barra.',
          '¿Celular o tablet? Los dos hacen lo mismo. El celular es cómodo para atender en las mesas y en un local pequeño; una tablet horizontal muestra más a la vez: la carta junto a la comanda y, en la cocina, varias comandas juntas. Los meseros también pueden usar su propio celular (paso 11).',
          'El terminal de tarjetas trabaja aparte, con su propia conexión: en la caja solo se registra que se pagó con tarjeta.',
          'Tenga a mano: razón social, dirección y número UID; la carta con precios (IVA incluido), alérgenos y origen de carnes y pescados; la lista del personal con su rol.',
          'Los datos para entrar: la dirección del sistema, su correo y una contraseña temporal. DINOLABS se los da por teléfono.',
        ],
        tip: 'Esta guía está siempre en «Ayuda», en el backoffice y en la caja, y se puede imprimir.',
      },
      {
        title: '2. Entrar y poner su contraseña',
        steps: [
          'En un computador, abra la dirección del sistema y entre con su correo y la contraseña temporal. Para configurar, un computador es más cómodo que un celular o una tablet.',
          'El sistema pide «Defina su propia contraseña antes de continuar»: elija una de al menos 10 caracteres y guárdela bien.',
          'Para ver el backoffice en español: «Mi cuenta» → «Idioma de la interfaz».',
          'Abra el «Resumen». La lista «Configuración» muestra lo que falta para operar: con «Ver la lista» la ve completa, y cada punto tiene un botón «Abrir» que lleva a la página correcta. Los pasos 3 a 8 la completan.',
        ],
        tip: 'Si el restaurante todavía no existe, DINOLABS lo crea en la consola de soporte («Nuevo restaurante») y le da el correo y la contraseña temporal, que se muestra una sola vez.',
      },
      {
        title: '3. Datos de la sede',
        steps: [
          '«Sede» → «Datos»: «Nombre del restaurante», «Razón social (entidad legal)», calle y número, código postal, ciudad y cantón.',
          '«Número UID» con el formato CHE-123.456.789. En el recibo aparece con el sufijo MWST.',
          '«Idioma de la sede», «Idioma de cocina» (el idioma de las comandas) e «Idiomas para el menú y los recibos»: el de la sede y al menos otro.',
          'Opcional: «Texto en la parte superior del recibo» y «Texto en la parte inferior del recibo».',
          '«Reglas de operación»: en «Cobro en efectivo», «Solo en caja» es lo más simple: los meseros, en su propio celular, cobran entonces solo con tarjeta y TWINT. Revise también «Quién atiende cada mesa» y desde cuánto un descuento o un reembolso necesita la autorización de un gerente.',
          '«Direcciones de los hubs»: déjelo vacío. Vacío quiere decir sin hub: los celulares y las tablets hablan directo con internet.',
        ],
      },
      {
        title: '4. Áreas y mesas',
        steps: [
          '«Áreas y mesas» → «Nueva área»: por ejemplo «Salón» y «Terraza».',
          'En cada área, «Nueva mesa»: «Nombre» (el número de la mesa), «Capacidad» y «Forma».',
          '«Plano de mesas»: arrastre las mesas a donde están en el local y toque «Guardar plano». La caja muestra el plano tal cual.',
        ],
        tip: 'Un café que vende solo en mostrador no necesita mesas.',
      },
      {
        title: '5. Estaciones de cocina',
        steps: [
          '«Dispositivos y estaciones» → «Estaciones de cocina» → «Nueva estación»: «Cocina».',
          'Cree también «Bar» solo si tiene un celular o una tablet para la barra. Si no, las bebidas también van a «Cocina».',
          'Deje «Impresora» vacía: sin hub no se imprime en impresoras de red. Por eso cada estación necesita su pantalla de cocina (paso 8).',
        ],
      },
      {
        title: '6. La carta',
        steps: [
          '«Categorías» → «Nueva categoría»: entradas, platos, postres, bebidas… en el orden en que deben salir en la caja. Con «Traducciones» les pone el nombre en los otros idiomas.',
          '«Carta» → «Nuevo plato»: nombre, «Categoría», «Categoría de impuesto (IVA)» y precio. El precio siempre lleva el IVA incluido: el sistema lo extrae, nunca lo suma.',
          'Después abra el plato y complete sus pestañas. «Estaciones»: a qué estación va. Es obligatorio: sin estación, la comanda no aparece en ninguna pantalla.',
          '«Alérgenos y origen»: marque los alérgenos y confirme «Alérgenos revisados y completos», también si no tiene ninguno. Si el plato lleva carne, aves o pescado, active «Contiene carne, aves o pescado» en «Datos básicos» e indique el país de origen.',
          '«Traducciones»: el nombre del plato en al menos otro idioma.',
          'Opcional: «Precios y variantes» (por ejemplo copa o botella) y «Modificadores» (término de la carne, guarnición, extras). Los grupos de opciones se crean en «Modificadores» → «Nuevo grupo».',
          '«IVA (MWST)» ya trae las tasas suizas vigentes. Solo revise que la lista del «Resumen» no marque reglas faltantes, y no cambie tasas sin hablar con la fiduciaria.',
        ],
        tip: 'Si la carta es grande, mándela a DINOLABS (en Excel o PDF): se puede cargar de una vez.',
      },
      {
        title: '7. Personal y PIN',
        steps: [
          '«Personal» → «Nueva persona»: «Nombre», «Roles», «PIN» (de 4 a 6 dígitos, distinto para cada persona), «Idioma de la interfaz» y «Sedes».',
          'Roles: «Administrador» (todo), «Gerencia» (turnos, autorizaciones y cierre del día), «Caja», «Servicio» (meseros) y «Cocina».',
          'Correo y contraseña solo para quien entra al backoffice. Para la caja y la cocina basta el PIN.',
          'Al menos una persona con el rol «Gerencia» y PIN: autoriza anulaciones y descuentos y hace el cierre del día. Usted también necesita un PIN para usar la caja: en su fila de la lista, «Definir PIN».',
          'Para la cocina, cree al menos una persona con el rol «Cocina» y su propio PIN. Una persona solo tiene sesión en un celular o tablet a la vez: quien está en la caja no puede entrar al mismo tiempo en la cocina.',
          'Opcional: «Invitar mesero» muestra un QR. El mesero lo escanea con su celular y escribe su nombre, PIN e idioma; usted lo acepta con «Aprobar».',
        ],
        tip: 'Nadie presta su PIN: cada pedido, anulación y pago queda con el nombre de quien lo hizo.',
      },
      {
        title: '8. Crear los dispositivos',
        steps: [
          '«Dispositivos y estaciones» → «Cajas y dispositivos» → «Nuevo dispositivo».',
          'La caja: «Tipo» «Caja», nombre «Caja 1» y «Prefijo» K1. El prefijo numera los pedidos hechos sin internet y no se puede repetir en la sede.',
          'La cocina: «Tipo» «Pantalla de cocina (KDS)», nombre «Cocina», prefijo KD1 y «Estación de cocina» «Cocina». Si creó «Bar», otra pantalla igual con la estación «Bar».',
          'Opcional, para otro celular del restaurante con el que se toman pedidos en las mesas: «Tipo» «Dispositivo móvil», nombre «Celular 1» y prefijo H1. Los celulares propios de los meseros no se crean aquí: se vinculan en el paso 11.',
          'No cree dispositivos de tipo «Hub (servidor del local)» ni impresoras.',
          'Si va a practicar, todavía no vincule los celulares ni las tablets: primero el paso 10.',
        ],
      },
      {
        title: '9. Cómo se vincula un celular o una tablet',
        steps: [
          'En la lista, junto al dispositivo, toque «Vincular». Aparecen un código QR y el mismo código para escribirlo, válidos 15 minutos.',
          'Android: abra la cámara y apunte al QR. Toque el enlace que aparece: se abre la caja (o la cocina), se vincula sola y pide el PIN. Después guárdela como app: en Chrome, menú ⋮ → «Instalar app».',
          'iPhone o iPad: primero guárdela como app. En Safari abra la dirección del sistema con /pos al final (/kds para la cocina) → compartir → «Agregar a inicio». Luego ábrala con el ícono nuevo y escriba ahí el código. No escanee el QR: abre Safari, y la app del ícono guarda sus datos aparte.',
          'Desde entonces ábrala siempre con el ícono «Kasse» o «Küche». Si la cámara no sirve, en Android también puede abrir esa dirección en el navegador y escribir el código.',
          'Para vincular se necesita internet. Cada código sirve una sola vez: si aparece «No se puede vincular», toque otra vez «Vincular» y use el código nuevo.',
          'Cada dispositivo de la lista funciona en un solo celular o tablet: para pasarlo a otro, «Desvincular» y un código nuevo.',
        ],
      },
      {
        title: '10. Practicar (recomendado)',
        steps: [
          '«Mi plan» → «Modo práctica» → «Crear práctica»: una copia del restaurante con la misma carta, el mismo plano y los mismos PIN.',
          'La copia muestra la carta y el personal de ese momento. Si después agrega platos o personas: «Copiar de nuevo» y vuelva a vincular los celulares y las tablets.',
          'Junto a cada dispositivo de práctica toque «Vincular» y vincule el celular o la tablet, como en el paso 9.',
          'Los celulares y las tablets muestran la franja naranja «Modo práctica – nada es real». Practique un servicio completo con el equipo: abrir mesa, enviar, marcar listo en la cocina, cobrar en efectivo y con tarjeta, cerrar el turno.',
          'Nada de la práctica aparece en los reportes.',
          'Al terminar, toque «Copiar de nuevo»: los celulares y las tablets se desvinculan de la práctica y muestran «Dispositivo desvinculado». Si no lo muestran, cierre la app y vuelva a abrirla.',
        ],
      },
      {
        title: '11. Vincular los celulares y las tablets del restaurante',
        steps: [
          'Caja: en «Dispositivos y estaciones», junto a «Caja 1», toque «Vincular» y vincule el celular o la tablet de la caja, como en el paso 9.',
          'Cocina: lo mismo con «Cocina» y el celular o la tablet de la cocina (y con «Bar», si lo tiene).',
          'Pruebe los PIN: en la caja el de la caja, en la cocina el de la cocina. Arriba, la nube debe estar en verde: hay conexión (en pantallas grandes dice también «En línea»).',
          'El celular o la tablet de la cocina queda siempre enchufado, con wifi y con la pantalla encendida: sin impresora, las comandas solo aparecen ahí. Si es un celular, mejor en un soporte y en «No molestar».',
          'Meseros con su propio celular (opcional, si su plan lo incluye): en «Teléfonos de meseros», «Código para teléfono de mesero», o en la caja con el ícono del teléfono. Cada persona con el rol «Servicio» escanea el QR con su celular y escribe su PIN; no hace falta guardarla como app.',
          'Al terminar su turno, el mesero toca «Cerrar sesión» en su celular: se desvincula y se borran sus datos. Al día siguiente escanea un código nuevo. Cada uno de estos celulares cuenta como un dispositivo de su plan.',
        ],
        tip: 'Para que la pantalla no se apague: en el iPhone o iPad, Ajustes → Pantalla y brillo → Bloqueo automático → Nunca. En Android, Ajustes → Pantalla → Tiempo de espera de la pantalla, el máximo.',
      },
      {
        title: '12. Activar la operación',
        steps: [
          'Cuando la lista del «Resumen» esté completa, toque «Activar operación». Hágalo el día que empieza a vender de verdad.',
          'La impresora de recibos aparece como «Recomendado»: no frena la activación. Sin impresora, el recibo sale en la pantalla.',
        ],
      },
      {
        title: '13. Cada día: abrir',
        steps: [
          'Encienda los celulares y las tablets y revise que tengan wifi. Arriba en la caja, la nube debe estar en verde.',
          'Cada persona entra con su PIN. A la pregunta «¿Empiezas tu turno?» toca «Empezar turno», así cuentan sus horas.',
          'El gerente, en la caja: «Caja» → cuente el fondo de cambio por «Billetes» y «Monedas» → «Abrir turno con …». Sin turno abierto no se puede cobrar en efectivo.',
          'En la cocina, cada uno entra con su PIN en la pantalla de su estación.',
        ],
      },
      {
        title: '14. Durante el servicio',
        steps: [
          'En un celular, «Mesas», «Pedidos», «Barra», «Para llevar» y «Caja» están abajo (en una tablet, arriba), y el pedido tiene dos pestañas: «Menú» para agregar productos y «Comanda» con lo que ya se pidió.',
          '«Mesas» → toque una mesa libre → número de comensales → «Abrir».',
          'Toque los productos y luego «Enviar»: la comanda aparece en la pantalla de cocina.',
          'En la cocina: «Empezar» al comenzar y «Listo» al terminar. En la caja la mesa se marca como lista: hay que servir.',
          'Con los platos en la mesa, toque «Servido» en la caja (en barra y para llevar: «Entregado»). La mesa solo queda libre cuando todo está servido y pagado.',
          'Para cobrar: «Cobrar» → «Efectivo», «Tarjeta» o TWINT → «Confirmar pago». La tarjeta se pasa en el terminal; en la caja solo se registra.',
          'El recibo sale en la pantalla. «Imprimir» lo manda a una impresora que conozca el celular o la tablet (AirPrint, por ejemplo) o a PDF; si no, «Listo».',
          'Barra y para llevar: «Barra» o «Para llevar» → «Abrir nuevo pedido».',
        ],
        tip: 'Anular, descuentos, dividir la cuenta, reembolsos y autorizaciones están en los manuales «Mesero» y «Caja y gerente» de esta misma ayuda.',
      },
      {
        title: '15. Cada día: cerrar',
        steps: [
          'Cobre todas las mesas. Arriba, junto a la nube, ya no debe aparecer ningún número en ningún celular ni tablet («Pendientes»).',
          'El gerente, en la caja: «Caja» → «Cerrar turno» y cuente el efectivo por billetes y monedas. Si no coincide con el «Efectivo esperado», escriba el motivo.',
          '«Caja» → «Cierre del día»: «PIN del gerente» → «Continuar». Si aparece algo en «Pendiente» (turnos abiertos o pedidos sin pagar), ciérrelo primero.',
          '«Conciliación con el terminal de pago»: escriba el total del cierre del terminal de tarjetas y explique cualquier diferencia.',
          '«Crear cierre Z». El Z es definitivo y necesita internet.',
          'Cada persona toca «Terminar mi turno» (en el menú con su nombre o sus iniciales, arriba a la derecha). Deje los celulares y las tablets cargando.',
        ],
        tip: 'El Z nunca se modifica. Un error se corrige al día siguiente con un reembolso o un movimiento de caja.',
      },
      {
        title: '16. Si se va el internet',
        steps: [
          'Arriba en la caja la nube pasa de verde a amarilla: «Sin conexión». Se siguen tomando pedidos y cobrando en efectivo, y con tarjeta si el terminal tiene su propia conexión.',
          'La cocina NO recibe los pedidos nuevos hasta que vuelva el internet: el mesero le lleva la comanda en persona.',
          'El número amarillo junto a la nube cuenta lo que espera ser enviado (en pantallas grandes, «Pendientes: n»). Sale solo cuando vuelve la conexión: no hay que hacer nada.',
          'Para volver a estar en línea rápido, conecte los aparatos al punto de acceso de un celular con datos.',
          'El cierre del día (Z) y vincular un celular o una tablet nueva esperan a que vuelva el internet.',
          'Nunca borre los datos del navegador ni desinstale la app de un celular o una tablet: ahí está lo que todavía no se ha enviado.',
        ],
      },
      {
        title: '17. Números y contabilidad',
        steps: [
          '«Reportes»: «Ventas», «MWST», «Propinas», «Anulaciones y descuentos» y «Tiempos» del período que elija. En «Exportar» están los archivos para la contabilidad y la fiduciaria.',
          '«Caja»: los cierres Z hechos y el libro de caja del día («Descargar CSV»).',
          '«Horario»: entradas y salidas del personal y las horas de cada persona.',
          '«Registro de auditoría»: quién anuló, descontó o cambió algo, cuándo y por qué.',
          '«Conflictos»: cambios hechos sin internet que chocaron al sincronizar. Revíselos y márquelos con «Marcar como resuelto».',
        ],
      },
      {
        title: '18. Cambios y problemas',
        steps: [
          'Plato o precio nuevo: «Carta» en el backoffice. Los celulares y las tablets lo reciben solos por internet.',
          'Se acabó un plato: «Carta» → el plato → «Disponibilidad».',
          'Persona nueva: «Personal» → «Nueva persona». Quien se va: «Desactivar persona» (no se borra y su historial queda).',
          'Celular o tablet perdido o robado: «Dispositivos y estaciones» → «Desactivar dispositivo» (si es el celular propio de un mesero: «Teléfonos de meseros» → «Desactivar»). Deja de funcionar al instante.',
          'Cambiar un celular o una tablet por otro: «Desvincular» y vincular el nuevo con un código nuevo (paso 9).',
          'Si la caja dice «Hay una versión nueva lista.», toque «Actualizar ahora» cuando nadie esté cobrando.',
          'Ayuda de DINOLABS: «Acceso de soporte» → «Otorgar acceso», con «Duración» y «Motivo». Cada acción del soporte queda registrada y usted puede revocar el acceso cuando quiera.',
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
          'Cuando llevas los platos a la mesa, toca «Servido». La mesa queda libre cuando todo está servido y pagado.',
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
          'Arriba ves el estado: nube verde es «En línea», amarilla es «Sin conexión». Sin conexión puedes seguir tomando pedidos y cobrando.',
          'Sin conexión, la cocina no recibe los pedidos nuevos: llévale la comanda en persona.',
          'El número junto a la nube («Pendientes») dice cuántos cambios esperan ser enviados. Salen solos cuando vuelve la conexión.',
          'Nunca borres los datos del navegador de la caja ni desinstales la app: se perderían los cambios pendientes.',
          'Si la caja avisa una versión nueva, toca «Actualizar ahora» cuando nadie esté cobrando.',
        ],
      },
    ],
  },
  kitchen: {
    title: 'Cocina: comandas en la pantalla',
    intro:
      'La pantalla de cocina muestra solo las comandas de tu estación (cocina, bar, pastelería…). Las comandas llegan por internet: si se cae, lo nuevo llega cuando vuelve la conexión y, mientras tanto, el mesero te trae la comanda en persona.',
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
          '«Dispositivos y estaciones»: cajas, dispositivos móviles, pantallas de cocina, impresoras y estaciones (cocina, bar, pastelería).',
          'Vincular un aparato nuevo: en la lista toca «Vincular» y, antes de 15 minutos, escanea el QR con el celular o la tablet, o escribe ahí el código (iPhone y iPad: mira arriba «Conectar un iPhone o iPad»).',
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

export const HELP_LANGUAGE_NAMES: Record<HelpLanguage, string> = { de: 'Deutsch', es: 'Español' };

/**
 * The step before the guide, shown only in the support console (`/support/guide`): creating the
 * restaurant with «Neues Restaurant». The owner's guide starts once the owner has the email and
 * the temporary password.
 */
export const CONSOLE_START: Record<HelpLanguage, ManualSection> = {
  de: {
    title: '0. Das Restaurant in der Konsole anlegen',
    steps: [
      'Öffnen Sie die Support-Konsole: die Adresse des Systems mit /support am Ende, mit Ihrem Support-Konto.',
      '«Organisationen» → «Neues Restaurant». Der Assistent hat vier Schritte: «Organisation», «Standort», «Inhaber:in» und «Prüfen».',
      '«Organisation»: «Art des Betriebs» «Restaurant», «Land» «Schweiz», «Name der Organisation», «Firma (Rechtsträger)» und «Hauptsprache». Dann «Weiter».',
      '«Standort»: Name und Firma kommen von der Organisation. «Strasse und Nr.», «PLZ», «Ort» und «Kanton» ausfüllen; die «UID-Nummer» ist optional. Die «Sprachen für Menü und Belege» und die «Küchensprache» wählen.',
      '«Inhaber:in»: «Name», «E-Mail für die Anmeldung» und «Sprache der Oberfläche» der Person, die das Restaurant führt.',
      '«Prüfen» → «Restaurant anlegen». Das «Temporäre Passwort» erscheint: mit «Passwort kopieren» kopieren. Es wird nur jetzt angezeigt.',
      'E-Mail und temporäres Passwort der Person auf sicherem Weg geben (am Telefon oder persönlich). Danach geht es mit Schritt 1 dieser Anleitung weiter.',
      'Mit «Art des Betriebs» «Restaurant» erhält es den Plan «Restaurant», mit Küchenbildschirm. Der Plan «Café» hat keinen. Plan, Add-ons und Zustand ändern Sie mit dem Kartensymbol neben dem Plan in der Liste.',
      'Braucht die Inhaberin oder der Inhaber Hilfe, gewährt sie unter «Support-Zugang» einen Zugang («Zugang gewähren»), und Sie tippen in der Liste auf «Organisation öffnen». Danach «Verlassen».',
    ],
    tip: 'Führen Sie das Restaurant selbst, legen Sie sich als Inhaber:in mit Ihrer eigenen E-Mail an. Die Konsole dient zum Anlegen und für den Support; den Alltag erledigen Sie mit dem Konto des Restaurants.',
  },
  es: {
    title: '0. Crear el restaurante en la consola',
    steps: [
      'Entre a la consola de soporte: la dirección del sistema con /support al final, con su cuenta de soporte.',
      '«Organizaciones» → «Nuevo restaurante». El asistente tiene cuatro pasos: «Organización», «Sede», «Propietario/a» y «Revisar».',
      '«Organización»: «Tipo de negocio» «Restaurante», «País» «Suiza», «Nombre de la organización», «Razón social (entidad legal)» e «Idioma principal». Luego «Siguiente».',
      '«Sede»: el nombre y la razón social ya vienen de la organización. Complete «Calle y número», «Código postal», «Ciudad» y «Cantón»; el «Número UID» es opcional. Marque los «Idiomas para el menú y los recibos» y elija el «Idioma de cocina».',
      '«Propietario/a»: «Nombre», «Correo electrónico para iniciar sesión» e «Idioma de la interfaz» de la persona que va a manejar el restaurante.',
      '«Revisar» → «Crear restaurante». Aparece la «Contraseña temporal»: cópiela con «Copiar contraseña». Solo se muestra esta vez.',
      'Entregue el correo y la contraseña temporal a esa persona por un canal seguro (por teléfono o en persona). Desde ahí sigue el paso 1 de esta guía.',
      'Con «Tipo de negocio» «Restaurante» queda en el plan «Restaurant», con pantalla de cocina. El plan «Café» no la trae. El plan, los add-ons y el estado se cambian con el ícono de tarjeta junto al plan, en la lista.',
      'Si la persona propietaria necesita ayuda, ella da acceso en «Acceso de soporte» («Otorgar acceso») y usted toca «Abrir organización» en la lista. Al terminar, «Salir».',
    ],
    tip: 'Si usted mismo va a manejar el restaurante, créelo con usted como propietario y su propio correo. La consola sirve para crear restaurantes y dar soporte; el día a día se hace con la cuenta del restaurante.',
  },
};
