// This script removes one guarded line from the provider, for a fork-only check. It is not part of the PR.
// Usage: node mutant.mjs <name>. It fails when the pattern does not match exactly once.
import fs from 'node:fs';

const file =
	'packages/api-graphql/src/Providers/AWSWebSocketProvider/index.ts';
const mutants = {
	// The clearTimeout of the handshake's onClose
	'close-clear-timeout': [
		/(`WebSocket closed \$\{event\.reason\}`\);\s*)clearTimeout\(ackTimeoutId\);/g,
		'$1',
	],
	// The try/catch around socket.close(3001)
	'close-try-catch': [
		/try \{\s*socket\.close\(3001\);\s*\} catch \(err\) \{\s*this\.logger\.debug\(err\);\s*\}/g,
		'socket.close(3001);',
	],
};

const name = process.argv[2];
const mutant = mutants[name];
if (!mutant) throw new Error(`unknown mutant ${name}`);
const [pattern, replacement] = mutant;
const text = fs.readFileSync(file, 'utf8');
const count = (text.match(pattern) ?? []).length;
if (count !== 1) throw new Error(`mutant ${name} matched ${count} times`);
fs.writeFileSync(file, text.replace(pattern, replacement));
console.log(`mutant ${name} applied`);
