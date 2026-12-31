// Everything the pages are made from: the files in data/, the changelog and the lessons, with ways to look things up.
import course from '../../projects/ai-sketchbook/course.mjs';
import { lessons } from '../../projects/ai-sketchbook/pages.mjs';
import { plays } from '../drawings/plays.mjs';
import { has, json, read } from './files.mjs';

export { lessons };
export const projects = json('data/projects.json'); // newest first
export const ideas = json('data/ideas.json'); // in the order they will be built
export const rooms = json('data/rooms.json');
export const groups = json('data/groups.json'); // who a project is for
export const evals = json('data/evals.json');
export const questions = json('data/questions.json');
export const insights = json('data/insights.json');
export const assets = json('data/assets.json');

/** The changelog, newest night first: { date, changes }. */
export const nights = [
  ...read('CHANGELOG.md').matchAll(/^## (\d{4}-\d{2}-\d{2})\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm),
].map(([, date, body]) => ({ date, changes: [...body.matchAll(/^- (.+)$/gm)].map((m) => m[1]) }));

/** The parts of the AI Sketchbook course, each with its lessons. */
export const parts = course.map((part) => ({
  ...part,
  lessons: part.lessons.map((slug) => lessons.find((l) => l.slug === slug)),
}));

export const SKETCHBOOK = 'projects/ai-sketchbook/';
export const lessonPath = (lesson) => `${SKETCHBOOK}${lesson.slug}/`;
export const lessonPicture = (lesson) => `${SKETCHBOOK}sketches/${lesson.slug}.svg`;

export const upNext = ideas.find((idea) => idea.state === 'next');
export const roomOf = (project) => rooms.find((room) => room.kinds.includes(project.kind));
export const inRoom = (room) => projects.filter((project) => roomOf(project) === room);
export const ideasIn = (room) => ideas.filter((idea) => idea.room === room.key);

/** The short film a cover plays, or nothing when the project has none. */
export const filmOf = (path) => (plays[path.split('/')[1]] || has(`${path}play.svg`) ? `${path}play.svg` : '');

/** The picture for a note: the cover of the page it came from. The front page has the office in place of a cover. */
export const notePicture = (note, office = 'day') =>
  note.seen[0] === './' ? `assets/pictures/office-${office}.svg` : `${note.seen[0]}cover.svg`;

/** Finds a name in the projects, the lessons and the ideas, in that order. */
export function find(name) {
  const project = projects.find((p) => p.name === name);
  if (project)
    return {
      name,
      live: true,
      kind: 'Tool',
      for: project.for,
      to: project.path,
      what: project.what,
      pic: `${project.path}cover.svg`,
      alt: project.alt,
      film: filmOf(project.path),
    };
  const lesson = lessons.find((l) => l.title === name);
  if (lesson)
    return {
      name,
      live: true,
      kind: 'Lesson',
      for: groups.filter((g) => g.skills.some((skill) => skill.show.includes(name))).map((g) => g.key),
      to: lessonPath(lesson),
      what: lesson.short,
      pic: lessonPicture(lesson),
      alt: '',
      film: '',
    };
  const idea = ideas.find((i) => i.name === name);
  if (idea)
    return {
      name,
      live: false,
      kind: 'Idea',
      for: idea.for,
      to: `ideas/#${idea.room}`,
      what: idea.what,
      next: idea === upNext,
    };
  throw new Error(`"${name}" is not a project, a lesson or an idea`);
}

// ---- the hundred ideas in data/concepts.json, with what is built so far ----
const conceptData = json('data/concepts.json');
const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const built = (name) => {
  const project = projects.some((p) => p.name === name) || lessons.some((l) => l.title === name);
  return project ? find(name) : null;
};
/** Each group with its concepts. live is what find() gives once the tool is built, and nothing before that. */
export const conceptGroups = conceptData.groups.map((group) => ({
  ...group,
  concepts: group.concepts.map((c) => ({
    ...c,
    id: slug(c.name),
    group: group.name,
    live: built(c.tool.name),
    lesson: c.lesson && { name: c.lesson, ...built(c.lesson) },
  })),
}));
export const concepts = conceptGroups.flatMap((group) => group.concepts);
/** The tools to build, in order. A tool leaves this list by itself when it is done. */
export const nextTools = conceptData.next
  .map((name) => concepts.find((c) => c.tool.name === name))
  .filter((c) => !c.live);
