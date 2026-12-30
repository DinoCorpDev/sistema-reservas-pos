import type { HelpLanguage } from './manuals';

/** The words around the lessons of the easy guide (DEC-063). */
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
    /** The two halves of a lesson: how to get there and what to do there. */
    way: string;
    task: string;
    open: string;
    skip: string;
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
    way: 'Cómo llegar',
    task: 'Qué hacer',
    open: 'Abrir esta página',
    skip: 'Ya estoy ahí',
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
    way: 'So kommen Sie hin',
    task: 'Das ist zu tun',
    open: 'Diese Seite öffnen',
    skip: 'Ich bin schon dort',
  },
};
