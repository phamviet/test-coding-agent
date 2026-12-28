import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const program = fileURLToPath(new URL('../bin/splitbill.js', import.meta.url));

function splitbill(...args) {
  return spawnSync(process.execPath, [program, ...args], { encoding: 'utf8' });
}

const cases = [
  ['84.50', ['28.17', '28.17', '28.16']],
  ['90', ['30.00', '30.00', '30.00']],
  ['0.05', ['0.02', '0.02', '0.01']],
  ['10.5', ['3.50', '3.50', '3.50']],
];

for (const [amount, parts] of cases) {
  test(`splits ${amount} between 3 people`, () => {
    const result = splitbill(amount, '--people', '3');
    const expected = parts.map((part, i) => `Person ${i + 1}: €${part}\n`).join('');
    assert.equal(result.stdout, expected);
    assert.equal(result.status, 0);
  });
}

test('keeps every cent of a very large amount', () => {
  const result = splitbill('80000000000000.01', '--people', '1');
  assert.equal(result.stdout, 'Person 1: €80000000000000.01\n');
  assert.equal(result.status, 0);
});

test('shows an example instead of amounts when it cannot understand', () => {
  for (const args of [[], ['84.50'], ['84.50', '--people', '0'], ['84,50', '--people', '3'],
    ['84.50', '--people', '3', '--tip', '10']]) {
    const result = splitbill(...args);
    assert.equal(result.stdout, '', args.join(' '));
    assert.match(result.stderr, /^To split a bill, type for example: .*\n$/);
    assert.equal(result.status, 1);
  }
});
