// Reading files of this repository. Paths start at the top folder.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../..', import.meta.url));
export const has = (path) => existsSync(root + path);
export const read = (path) => readFileSync(root + path, 'utf8');
export const json = (path) => JSON.parse(read(path));

/** Loads a script that also runs in the browser, such as projects/night-press/press.js. */
export const load = (path) => createRequire(import.meta.url)(root + path);
