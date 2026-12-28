import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const JOURNEY_DIR = fileURLToPath(new URL('../src/features/journey/', import.meta.url));

/** Loads the real TypeScript modules, compiled to a temporary folder. They only import each other. */
async function loadModules(names) {
  const outDir = mkdtempSync(path.join(tmpdir(), 'journey-'));

  try {
    writeFileSync(path.join(outDir, 'package.json'), '{"type":"module"}');
    for (const name of names) {
      const { outputText } = ts.transpileModule(readFileSync(path.join(JOURNEY_DIR, `${name}.ts`), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      });
      writeFileSync(path.join(outDir, `${name}.js`), outputText.replace(/from '(\.\/[^']+)'/g, "from '$1.js'"));
    }

    const modules = await Promise.all(names.map((name) => import(pathToFileURL(path.join(outDir, `${name}.js`)).href)));
    return Object.assign({}, ...modules);
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

const { buildJourneyItems, buildJourneyLog, getEntryEndDate, getEntryStartDate, isUpcomingEntry } =
  await loadModules(['timelineMath', 'journeyItems', 'journeyRows']);

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const upcomingRole = { id: 'urjcResearch', startYear: 2026, startMonth: 10, startDay: 8, endYear: null };
const beforeStart = { year: 2026, month: 10, day: 5 };
const onStart = { year: 2026, month: 10, day: 8 };
const afterStart = { year: 2026, month: 11, day: 2 };
const sameDate = (a, b) => a.year === b.year && a.month === b.month && a.day === b.day;

assert(isUpcomingEntry(upcomingRole, beforeStart), 'An open entry starting after today must be upcoming.');
assert(sameDate(getEntryEndDate(upcomingRole, beforeStart), getEntryStartDate(upcomingRole)), 'An upcoming open entry must end on its start date, never before it.');
assert(!isUpcomingEntry(upcomingRole, onStart), 'An entry must stop being upcoming on its start date.');
assert(sameDate(getEntryEndDate(upcomingRole, afterStart), afterStart), 'A started open entry must run until today.');

const datedEntries = [
  { id: 'later', startYear: 2025, startMonth: 1, startDay: 14, endYear: null, highlights: [
    { id: 'second', year: 2026, month: 3, day: 22 },
    { id: 'first', year: 2025, month: 9, day: 7 },
  ] },
  { id: 'earlier', startYear: 2024, startMonth: 3, startDay: 1, endYear: 2024, endMonth: 3, endDay: 1 },
  upcomingRole,
];
const [earlier, later, upcoming] = buildJourneyItems(datedEntries, beforeStart);

assert(earlier.id === 'earlier' && later.id === 'later' && upcoming.id === 'urjcResearch', 'Items must be sorted by start date.');
assert(later.milestones.map(({ id }) => id).join() === 'first,second', 'Milestones must be sorted by date.');
assert(earlier.status === 'completed' && earlier.isPoint, 'A one-day entry must be a completed point.');
assert(later.status === 'ongoing' && !later.isPoint && sameDate(later.end, beforeStart), 'An open entry must be an ongoing bar until today.');
assert(upcoming.status === 'upcoming' && upcoming.isPoint, 'An entry that has not started must be an upcoming point.');

const log = buildJourneyLog(
  buildJourneyItems([...datedEntries, { id: 'finished', startYear: 2022, startMonth: 9, startDay: 1, endYear: 2025, endMonth: 11, endDay: 2 }], beforeStart),
  beforeStart,
);
const crossing = (id) => log.find((row) => row.id === id).through.map((item) => item.id).join();

assert(
  log.map(({ id }) => id).join() ===
    'year-2026,urjcResearch,today,later-second,year-2025,finished-end,later-first,later,year-2024,earlier,year-2023,year-2022,finished,root',
  'The log must list every start, milestone, end and year once, newest first, keeping years without events.',
);
assert(log.filter((row) => row.isPlanned).map(({ id }) => id).join() === 'year-2026,urjcResearch', 'Only what is after today is planned.');
assert(crossing('later-first') === 'finished' && crossing('year-2025') === 'later', 'A branch must cross the rows between its start and its end.');
assert(crossing('earlier') === 'finished' && crossing('finished') === '', 'A branch must not go below its start.');

console.log('Journey timeline checks passed.');
