/**
 * Joins src/ into one index.html, because a browser will not load ES modules from a folder.
 * Run `npm run build` after a change in src/.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const read = (name) => readFileSync(new URL(`src/${name}`, import.meta.url), 'utf8')

export function buildPage() {
  const script = ['loop.js', 'modbus.js', 'ex.js', 'text.js', 'app.js']
    .map((name) => `{{${name}}}\n` + read(name))
    .join('\n')
    .replace(/^import .*\n/gm, '')
    .replace(/^export /gm, '')
    .replace(/^\{\{(.+)\}\}$/gm, '/* ===== src/$1 ===== */')
  return read('page.html').replace('/*SCRIPT*/', () => `;(() => {\n'use strict'\n${script}})()`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('index.html', import.meta.url), buildPage())
  console.log('index.html written')
}
