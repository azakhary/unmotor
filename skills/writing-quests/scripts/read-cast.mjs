// Offline opening-menu rehearsal. Run from the Rivetland checkout, like tests/quest-dialogue.test.ts.
// Use the real dialogue and compiled speakers, with no canvas, action orders, network or saves.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const [place, levelText, ...previous] = process.argv.slice(2)
const level = Number(levelText), completed = previous.map(Number)
assert(/^[a-z0-9-]+$/.test(place ?? '') && Number.isInteger(level) && level >= 1 && level <= 60,
  'Usage: node --experimental-strip-types read-cast.mjs place level [completedQuest ...]')
const load = file => import(pathToFileURL(resolve(file)).href)
const { builtOf, read, stamp } = await load('tools/village/sources.mjs')
const source = read('data/village/' + place + '/folk.json'), base = builtOf(place)
const rows = read(base + '.json')
assert(source && rows && existsSync(base + '.bin'), 'Need matching authored folk and baked JSON and day for ' + place)
assert(rows.draft === false && rows.source === stamp(source), 'Stale or draft roster for ' + place)
assert.deepEqual(rows.people.map(p => p.id), source.people.map(p => p.id), 'Roster IDs or order differ')
const { checkTopics } = await load('tools/village/topics.mjs')
const { Dialogue } = await load('src/ui/adventure/Dialogue.ts')
const { canTalk, inPhase } = await load('src/village/built.ts')
const { quests, bare, FIRST_PENNIES, questState, placeOf } = await load('src/adventure/catalog.ts')
const { storyAt } = await load('src/adventure/stories.ts')

// A roster can load even when its jobs were withheld from the catalog.
const authored = read('data/village/' + place + '/adventure.json')?.quests ?? []
const compiled = [...quests.values()].filter(q => placeOf(q.id)?.id === place)
const ids = jobs => jobs.map(q => q.id).sort((a, b) => a - b)
console.log(place, 'authored quest IDs', ids(authored).join(', ') || 'none')
console.log(place, 'compiled quest IDs', ids(compiled).join(', ') || 'none')
for (const person of source.people) {
  if (person.why?.startsWith('later:')) console.log('Future idea only', person.id, person.name, person.why)
}
assert.deepEqual(ids(compiled), ids(authored), 'Check missing or stale jobs in the catalog for ' + place)
for (const id of completed) assert(quests.has(id), 'Unknown completed quest ' + id)
const registration = 'src/places/' + place.split('-')[0] + '/story/index.ts'
if (existsSync(registration)) await load(registration)
const scripted = !!storyAt(place)
if (place === 'emerald-office') assert(scripted, 'Slate story failed to register')

const hero = { completed, quests: [], bag: [], worn: bare(), pennies: FIRST_PENNIES }
const noop = () => {}
let opened = 0, offers = 0, silent = 0, absent = 0
for (const person of rows.people) {
  const key = person.id + ' ' + person.name
  assert.equal(person.place, place, key)
  for (const field of ['greetings', 'barks', 'topics']) assert(Array.isArray(person[field]), key + ' missing ' + field)
  assert.deepEqual(checkTopics(person), [], key)
  if (!inPhase(person, completed)) { absent++; continue }
  if (!canTalk(person)) {
    assert(![...quests.values()].some(q => q.giver === person.id || q.end === person.id ||
      q.objectives.some(o => o.kind === 'talk' && o.target === person.id)), key + ' cannot receive a quest conversation')
    silent++
    continue
  }
  const panel = Object.assign(Object.create(Dialogue.prototype, { visible: { writable: true } }), {
    conversation: 0, memory: new Set(), level: () => level, wide: 1060,
    kit: { sheet: { textures: {} }, sound: noop, invalidate: noop, tip: { hide: noop } },
    folk: { people: new Map([[person.id, person]]), engage: noop },
    adventure: { hero, async speak() {}, fishing: {} },
    title: {}, role: {}, picture: { show: noop }, prose: { write: noop, reveal: noop },
    spoken: '', arrange(text = this.spoken) { this.spoken = text },
  })
  const labels = () => panel.list.map(button => button.text)
  const pick = label => {
    const i = labels().indexOf(label)
    assert(i >= 0, key + ' missing choice ' + label)
    panel.pick(i)
  }
  panel.open(person.id)
  const opening = panel.spoken
  const topics = panel.words().topics
  assert(opening.trim() || topics.some(t => labels().includes(t.ask)), key + ' no opening or question')
  if (scripted) assert(!topics.some(t => t.more) && !person.parting, key + ' scripted panel ignores nested folk replies or parting')
  const seen = new Set(), jobs = scripted ? [] : [...quests.values()].filter(q =>
    q.giver === person.id && questState(hero, level, q) === 'offered')
  for (;;) {
    const page = labels()
    assert(page.length <= 8 && page.every(label => label.trim()) && page.at(-1) === 'Goodbye', key + ' unusable menu')
    assert(!seen.has(page.join('\n')), key + ' repeated page')
    seen.add(page.join('\n'))
    for (const job of jobs.filter(q => page.includes(q.name))) {
      pick(job.name)
      assert.equal(panel.spoken, job.offer, key + ' wrong offer for ' + job.name)
      pick('Maybe later')
      assert.deepEqual(labels(), page, key + ' lost menu position')
      jobs.splice(jobs.indexOf(job), 1)
      offers++
    }
    const next = page.find(text => text === 'More jobs' || text === 'More questions')
    if (!next) break
    pick(next)
  }
  assert(!jobs.length, key + ' unreachable offers ' + jobs.map(q => q.name).join(', '))
  pick('Goodbye')
  if (panel.visible && person.parting && !scripted) pick('Goodbye')
  assert(!panel.visible, key + ' cannot close')
  console.log(key, JSON.stringify(opening), [...seen].map(s => s.split('\n').join(' | ')).join(' / '))
  opened++
}
assert(opened, 'No conversation opened in this phase')
console.log(place, scripted ? 'scripted menus only' : 'ordinary menus', { opened, silent, absent }, scripted ? '' : offers + ' offers declined')
