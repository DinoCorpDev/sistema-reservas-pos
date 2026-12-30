import type { DrawingId } from './drawings';
import { EASY_TOPICS, type EasyLesson, type EasyTopic } from './easy-guide';
import { TASKS } from './easy-tasks';
import type { InBoth } from './picture-guide';

/**
 * The picture guide by job (DEC-065): how to run the backoffice, the till, the service and the
 * kitchen, never how to set up a restaurant: that is the step-by-step guide's. The backoffice shows
 * the four under «Help», and each one opens above the manual of its role. The ids are those roles.
 */
export type JobId = 'owner' | 'manager' | 'waiter' | 'kitchen';

export interface EasyJob {
  id: JobId;
  title: InBoth;
  hint: InBoth;
  drawing: DrawingId;
  /** The ids of its lessons, in order; `where` is the list of every place. */
  groups: { title: InBoth; lessons: string[] }[];
}

export const EASY_JOBS: EasyJob[] = [
  {
    id: 'owner',
    title: { es: 'Backoffice', de: 'Backoffice' },
    hint: { es: 'Precios, mesas y personal', de: 'Preise, Tische und Team' },
    drawing: 'where',
    groups: [
      {
        title: { es: 'Lo primero', de: 'Das Wichtigste' },
        lessons: ['menu', 'where', 'practice', 'help'],
      },
      {
        title: { es: 'La carta', de: 'Die Speisekarte' },
        lessons: ['dish', 'price', 'sold-out', 'extras', 'groups'],
      },
      {
        title: { es: 'El personal', de: 'Das Team' },
        lessons: ['people', 'new-pin', 'leaves', 'hours'],
      },
      {
        title: { es: 'El dinero', de: 'Das Geld' },
        lessons: ['sales', 'days'],
      },
      {
        title: { es: 'El local', de: 'Das Lokal' },
        lessons: ['tables', 'room', 'brand'],
      },
      {
        title: { es: 'Los aparatos', de: 'Die Geräte' },
        lessons: ['android', 'iphone', 'lost'],
      },
    ],
  },
  {
    id: 'manager',
    title: { es: 'Caja', de: 'Kasse' },
    hint: { es: 'Abrir, cobrar y cerrar', de: 'Öffnen, kassieren, abschliessen' },
    drawing: 'cash-count',
    groups: [
      {
        title: { es: 'Cada día', de: 'Jeden Tag' },
        lessons: ['open', 'cash', 'card', 'close'],
      },
      {
        title: { es: 'Otras formas de cobrar', de: 'Anders kassieren' },
        lessons: ['split', 'each', 'discount', 'takeaway'],
      },
      {
        title: { es: 'Si algo pasa', de: 'Wenn etwas ist' },
        lessons: ['refund', 'copy', 'void', 'movement', 'offline', 'waiter'],
      },
    ],
  },
  {
    id: 'waiter',
    title: { es: 'Mesero', de: 'Service' },
    hint: { es: 'Pedir, servir y cobrar', de: 'Bestellen, servieren, kassieren' },
    drawing: 'take-order',
    groups: [
      {
        title: { es: 'Cada día', de: 'Jeden Tag' },
        lessons: ['enter', 'order', 'serve', 'cash', 'card', 'leave'],
      },
      {
        title: { es: 'Lo que pide el cliente', de: 'Was Gäste wünschen' },
        lessons: ['allergy', 'move', 'split', 'each', 'takeaway', 'discount'],
      },
      {
        title: { es: 'Si algo pasa', de: 'Wenn etwas ist' },
        lessons: ['void', 'offline'],
      },
    ],
  },
  {
    id: 'kitchen',
    title: { es: 'Cocina', de: 'Küche' },
    hint: { es: 'Preparar los pedidos', de: 'Bestellungen zubereiten' },
    drawing: 'cook',
    groups: [
      {
        title: { es: 'Cada día', de: 'Jeden Tag' },
        lessons: ['enter-kitchen', 'cook', 'one-dish', 'leave'],
      },
      {
        title: { es: 'Si algo pasa', de: 'Wenn etwas ist' },
        lessons: ['allergy-kitchen', 'storno', 'recall', 'offline-kitchen'],
      },
    ],
  },
];

/** The lessons shared with the set-up guide, told for a restaurant that already runs. */
const RUNNING: Record<string, Partial<Pick<EasyLesson, 'title' | 'done'>>> = {
  dish: {
    title: { es: 'Agregar un plato', de: 'Ein Gericht hinzufügen' },
    done: {
      es: 'La caja ya puede vender ese plato.',
      de: 'Die Kasse kann das Gericht jetzt verkaufen.',
    },
  },
  groups: {
    title: { es: 'Agregar un grupo a la carta', de: 'Eine Gruppe zur Karte hinzufügen' },
    done: {
      es: 'Ya puede poner platos en ese grupo.',
      de: 'Jetzt können Sie Gerichte in diese Gruppe legen.',
    },
  },
  people: {
    title: { es: 'Agregar un empleado', de: 'Jemanden zum Team hinzufügen' },
    done: {
      es: 'Esa persona ya puede entrar con su PIN.',
      de: 'Diese Person kann sich jetzt mit dem PIN anmelden.',
    },
  },
  tables: {
    title: { es: 'Agregar áreas y mesas', de: 'Bereiche und Tische hinzufügen' },
    done: { es: 'La caja ya muestra la mesa nueva.', de: 'Die Kasse zeigt jetzt den neuen Tisch.' },
  },
  android: {
    done: { es: 'Conectado. Ya puede usar ese celular.', de: 'Verbunden. Das Gerät ist bereit.' },
  },
  iphone: {
    done: { es: 'Conectado. Ya puede usar ese aparato.', de: 'Verbunden. Das Gerät ist bereit.' },
  },
};

const LESSONS = new Map<string, EasyLesson>(
  [...EASY_TOPICS.flatMap((topic) => topic.lessons), ...TASKS].map((entry) => [
    entry.id,
    { ...entry, ...RUNNING[entry.id], steps: entry.steps.filter((step) => !step.setup) },
  ]),
);
/** «Where is everything?», a list of its own inside the backoffice's. */
export const WHERE_TOPIC: EasyTopic = EASY_TOPICS.find((topic) => topic.id === 'where')!;

export const findJob = (id: string): EasyJob | undefined => EASY_JOBS.find((job) => job.id === id);

/** What a job's list shows, resolved: its lessons and, among them, the list of every place. */
export function groupsOfJob(
  job: EasyJob,
): { title: InBoth; entries: (EasyLesson | EasyTopic)[] }[] {
  return job.groups.map(({ title, lessons }) => ({
    title,
    entries: lessons.map((id) => {
      const entry = id === WHERE_TOPIC.id ? WHERE_TOPIC : LESSONS.get(id);
      if (!entry) throw new Error(`${job.id} has no lesson called ${id}`);
      return entry;
    }),
  }));
}

/** The task that explains a place, where the set-up guide has none or another one. */
const TASK_AT: Record<string, string> = {
  'where-cash': 'days',
  'where-reports': 'sales',
  'where-time': 'hours',
  'where-devices': 'android',
  'where-modifiers': 'extras',
  'where-plan': 'practice',
};

export interface FoundTask {
  lesson: EasyLesson;
  /** The lesson to go on with, and the list it is in. */
  next: { list: string; lesson: EasyLesson } | null;
}

/**
 * A lesson of a list — a job's or that of every place — and the one that follows there. The way
 * to a place goes on with the lesson that explains it, if the backoffice's list has one.
 */
export function findTask(list: string, id: string): FoundTask | null {
  if (list === WHERE_TOPIC.id) {
    const lesson = WHERE_TOPIC.lessons.find((entry) => entry.id === id);
    if (!lesson) return null;
    const task = TASK_AT[id] ?? lesson.then;
    const then = task ? findTask('owner', task) : null;
    return { lesson, next: then && { list: 'owner', lesson: then.lesson } };
  }
  const job = findJob(list);
  if (!job) return null;
  const ids = job.groups.flatMap((group) => group.lessons).filter((entry) => LESSONS.has(entry));
  const index = ids.indexOf(id);
  if (index < 0) return null;
  const next = LESSONS.get(ids[index + 1] ?? '');
  return { lesson: LESSONS.get(id)!, next: next ? { list, lesson: next } : null };
}
