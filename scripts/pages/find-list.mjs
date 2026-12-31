// What the Find box looks through. Each entry is short, because every page can load this list:
// n name, w what it is, p the page, r the kind of thing, i its picture, k more words that find it.
import {
  concepts,
  groups,
  ideas,
  inRoom,
  insights,
  lessonPath,
  lessonPicture,
  lessons,
  notePicture,
  projects,
  questions,
  roomOf,
  rooms,
} from '../lib/site.mjs';
import { doors } from './behind.mjs';
import { answerTo } from './rooms.mjs';

const entry = (name, what, path, kind, picture, more = '') => ({
  n: name,
  w: what,
  p: path,
  r: kind,
  i: picture,
  k: more,
});

const everything = [
  ...projects.map((p) =>
    entry(p.name, p.what, p.path, roomOf(p).name, `${p.path}cover.svg`, `${p.also || ''} ${p.for.join(' ')}`),
  ),
  ...questions.map((q) => entry(q.ask, answerTo(q).name, q.to, 'Question', answerTo(q).pic)),
  ...lessons.map((l) => entry(l.title, l.short, lessonPath(l), 'Lesson', lessonPicture(l))),
  ...rooms.map((room) => entry(room.name, room.line, room.path, 'Room', `${inRoom(room)[0].path}cover.svg`, room.key)),
  entry(
    'Pick your path',
    'Say who you are and get the projects that fit.',
    'path/',
    '',
    'projects/run-it-again/cover.svg',
    'persona builder shipper leader engineer executive product role who',
  ),
  entry(
    'Evals, start to finish',
    'Five jobs in order, with the tools and lessons for each.',
    'evals/',
    '',
    'projects/planted-mistakes/cover.svg',
    'eval evals judge tests llm quality backlog',
  ),
  entry(
    '100 ideas in AI',
    'What people want to understand right now, each with a small tool.',
    'concepts/',
    '',
    'projects/two-answers/cover.svg',
    'concepts topics learn list hundred curriculum roadmap',
  ),
  ...concepts
    .filter((c) => !c.live)
    .map((c) => entry(c.name, c.plain, `concepts/#${c.id}`, 'Idea in AI', 'assets/icon.svg', c.tool.name)),
  ...groups.map((g) => entry(g.tap, `${g.name}: ${g.who}`, `path/#${g.id}`, 'Path', 'projects/second-judge/cover.svg')),
  ...insights.map((note) => entry(note.title, note.short, `insights/#${note.id}`, 'Insight', notePicture(note))),
  ...doors.map((door) => entry(door.name, door.what, door.to, 'Behind it', door.pic)),
  ...ideas.map((idea) =>
    entry(idea.name, idea.what, `ideas/#${idea.room}`, 'Idea, not built yet', 'assets/icon.svg', idea.for.join(' ')),
  ),
];

export default () => ({
  'assets/shared/find-list.js': `/* Written by scripts/build.mjs: everything Find can open. */\nglobalThis.Cr8List = ${JSON.stringify(everything)};\n`,
});
