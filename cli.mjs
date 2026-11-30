import {readFile} from 'node:fs/promises';
import {audit} from './engine.mjs';
import {fixture} from './fixture.mjs';
const args = process.argv.slice(2);
async function readStdin() {
  process.stdin.setEncoding('utf8');
  let text = '';
  for await (const chunk of process.stdin) text += chunk;
  return text;
}
if (args.length === 1 && ['-h','--help'].includes(args[0])) {
  console.log('Usage: node cli.mjs [records.json|-]\nWith no argument uses the bundled fixture; - reads stdin.');
} else try {
  if (args.length > 1) throw new Error('Expected at most one path; see --help');
  const input = args.length ? JSON.parse(args[0] === '-' ? await readStdin() : await readFile(args[0],'utf8')) : fixture;
  console.log(JSON.stringify(audit(input),null,2));
} catch (error) {
  console.error('Audit failed: ' + error.message);
  process.exitCode = 1;
}
