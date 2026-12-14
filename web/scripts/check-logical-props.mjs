// Fails on physical-direction Tailwind utilities, so the UI stays ready for RTL.
// Use ms-/me-/ps-/pe-/start-/end-/text-start/text-end/border-s/border-e/rounded-s/rounded-e instead.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const srcDir = join(root, 'src');

// A class token, with optional variants (md:, hover:, rtl:) and important/negative prefixes.
const PHYSICAL =
  /^(?:[^\s:]+:)*!?-?(?:(?:ml|mr|pl|pr|left|right|scroll-ml|scroll-mr|scroll-pl|scroll-pr)-|(?:text-left|text-right|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br|border-tl|float-left|float-right)(?:-|$))/;
const STRING = /(["'`])((?:\\.|(?!\1)[^\\])*)\1/g;

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (/\.(ts|tsx)$/.test(name)) yield path;
  }
}

let failures = 0;
for (const file of files(srcDir)) {
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      for (const [, , body] of line.matchAll(STRING)) {
        for (const token of body.split(/\s+/)) {
          if (PHYSICAL.test(token)) {
            console.log(`${relative(root, file)}:${i + 1}  ${token}`);
            failures++;
          }
        }
      }
    });
}

if (failures) {
  console.log(`\n${failures} physical utilities found; use logical ones (ms/me/ps/pe/start/end).`);
  process.exit(1);
}
