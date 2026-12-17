import { EXERCISES, ROUTINES, byId, exerciseSeconds, minutesLabel, suggestFor, AREA_LABEL, type Area } from '../src/exercises';
let fail = 0;
const bad = (m: string) => { fail++; console.log('FAIL', m); };
const ids = new Set<string>();
for (const e of EXERCISES) {
  if (ids.has(e.id)) bad(`duplicate id ${e.id}`); ids.add(e.id);
  if (!e.steps.length) bad(`${e.id} has no steps`);
  for (const s of e.steps) if (!(s.seconds > 0) || !s.text.trim()) bad(`${e.id} bad step ${JSON.stringify(s)}`);
  const t = exerciseSeconds(e);
  if (t < 40 || t > 300) bad(`${e.id} odd length ${t}s`);
}
for (const r of ROUTINES) {
  for (const id of r.exerciseIds) if (!byId(id)) bad(`routine ${r.id} -> missing ${id}`);
  if (!r.exerciseIds.some((id) => !byId(id)?.pro)) console.log('note: routine all-Pro', r.id);
}
for (const a of Object.keys(AREA_LABEL) as Area[]) {
  const free = suggestFor([a]).filter((e) => !e.pro);
  if (suggestFor([a]).length === 0) bad(`no exercise for area ${a}`);
  console.log(`area ${a.padEnd(10)} total ${suggestFor([a]).length}  free ${free.length}`);
}
if (suggestFor([]).length === 0) bad('empty check-in gives nothing');
console.log('labels', [45, 70, 100, 104, 106, 330, 400].map(minutesLabel).join(' | '));
console.log(`exercises ${EXERCISES.length} (free ${EXERCISES.filter(e=>!e.pro).length}), routines ${ROUTINES.length}`);
console.log(fail ? `${fail} FAILURES` : 'DATA OK');
