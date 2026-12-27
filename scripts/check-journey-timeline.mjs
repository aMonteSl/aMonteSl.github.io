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

const {
  buildJourneyItems,
  clampItemToYear,
  getEntryEndDate,
  getEntryStartDate,
  getVisibleTimelineYears,
  getYearState,
  hasScheduledContentInYear,
  isUpcomingEntry,
} = await loadModules(['timelineMath', 'journeyItems']);

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const baseEntries = [
  {
    id: 'codexr',
    startYear: 2025,
    startMonth: 1,
    startDay: 14,
    endYear: null,
    highlights: [{ id: 'v120Release', year: 2026, month: 7, day: 30 }],
  },
  {
    id: 'masterTelecomUPM',
    startYear: 2026,
    startMonth: 9,
    startDay: 7,
    endYear: null,
  },
  {
    id: 'oxfordC1',
    startYear: 2026,
    startMonth: 3,
    startDay: 1,
    endYear: 2026,
    endMonth: 9,
    endDay: 4,
  },
];

const beforeHalf = { year: 2026, month: 6, day: 23 };
const afterHalf = { year: 2026, month: 7, day: 3 };
const nextYear = { year: 2027, month: 1, day: 10 };

assert(!getVisibleTimelineYears(baseEntries, beforeHalf, 2020, 2026).includes(2027), '2027 must not preview before half-year without scheduled content.');

const afterHalfYears = getVisibleTimelineYears(baseEntries, afterHalf, 2020, 2026);
assert(afterHalfYears.includes(2027), '2027 must preview after half-year.');
assert(getYearState(2027, baseEntries, afterHalf).isPreview, 'Preview 2027 must be marked as preview.');
assert(!getYearState(2027, baseEntries, afterHalf).isClickable, 'Preview 2027 must not be clickable without content.');

const planned2027Entries = [
  ...baseEntries,
  { id: 'future2027', startYear: 2027, startMonth: 3, startDay: 1, endYear: 2027, endMonth: 3, endDay: 1 },
];
assert(getVisibleTimelineYears(planned2027Entries, beforeHalf, 2020, 2026).includes(2027), 'Scheduled 2027 content must create 2027.');
assert(getYearState(2027, planned2027Entries, beforeHalf).isClickable, 'Scheduled 2027 must be clickable.');

const planned2028Entries = [
  ...baseEntries,
  { id: 'future2028', startYear: 2028, startMonth: 5, startDay: 1, endYear: 2028, endMonth: 5, endDay: 1 },
];
assert(getVisibleTimelineYears(planned2028Entries, beforeHalf, 2020, 2026).at(-1) === 2028, 'Timeline must grow through 2028 when 2028 is scheduled.');

assert(hasScheduledContentInYear(baseEntries, 2027, nextYear), 'Ongoing entries must occupy the current new year.');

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

const year2025 = clampItemToYear(later, 2025);
assert(sameDate(year2025.start, later.start) && sameDate(year2025.end, { year: 2025, month: 12, day: 31 }), 'A year must only show its own part of an item.');
assert(clampItemToYear(later, 2024) === null, 'An item must not show in a year it does not touch.');

console.log('Journey timeline checks passed.');
