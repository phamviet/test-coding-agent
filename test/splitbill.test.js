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
  ['84,50', ['28.17', '28.17', '28.16']],
  ['10,5', ['3.50', '3.50', '3.50']],
];

for (const [amount, parts] of cases) {
  test(`splits ${amount} between 3 people`, () => {
    const result = splitbill(amount, '--people', '3');
    const expected = parts.map((part, i) => `Person ${i + 1}: €${part}\n`).join('');
    assert.equal(result.stdout, expected);
    assert.equal(result.status, 0);
  });
}

const tips = [
  ['84.50', '3', '10', ['30.99', '30.98', '30.98']],
  ['10.05', '1', '10', ['11.06']], // tip 1.005 goes up
  ['10.04', '1', '10', ['11.04']], // tip 1.004 goes down
  ['1.00', '1', '14.5', ['1.15']], // tip 0.145 goes up, with a decimal percentage
  ['84.50', '3', '0', ['28.17', '28.17', '28.16']],
];

for (const [amount, people, tip, parts] of tips) {
  test(`splits ${amount} with a ${tip}% tip between ${people}`, () => {
    const result = splitbill(amount, '--people', people, '--tip', tip);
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

const mistakes = [
  [[], 'The amount of the bill is missing.'],
  [['--people', '3'], 'The amount of the bill is missing.'],
  [['84.50'], 'The number of people is missing.'],
  [['abc', '--people', '3'], 'The amount "abc" isn\'t a number like 84.50.'],
  ...['1.084,50', '1,084.50', '8,4,5', '8.4.5', '84,', ',50'].map((amount) => [[amount, '--people', '3'],
    `The amount "${amount}" isn't a number like 84.50.`]),
  [['84,505', '--people', '3'], 'The amount "84,505" has more than two decimals.'],
  [['0', '--people', '3'], 'The amount must be more than zero.'],
  [['0.00', '--people', '3'], 'The amount must be more than zero.'],
  [['-5', '--people', '3'], 'The amount must be more than zero.'],
  [['-5.50', '--people', '3'], 'The amount must be more than zero.'],
  [['84.505', '--people', '3'], 'The amount "84.505" has more than two decimals.'],
  ...['0', '-1', '2.5', 'three'].map((people) => [['84.50', '--people', people],
    `The number of people must be a whole number of 1 or more, not "${people}".`]),
  [['84.50', '--people', '3', '--tip', 'ten'], 'The tip "ten" isn\'t a number like 10.'],
  [['84.50', '--people', '3', '--tip', '-10'], 'The tip can\'t be negative.'],
  [['84.50', '--people', '3', '--tip=-10'], 'The tip can\'t be negative.'],
  [['84.50', '--people'], 'There is nothing after --people.'],
  [['84.50', '--people', '3', '--tip'], 'There is nothing after --tip.'],
  [['84.50', '--people', '--tip', '10'], 'There is nothing after --people.'],
  [['84.50', '--peple', '3'], 'There is no option "--peple". The options are --people and --tip.'],
  [['84.50', '-p', '3'], 'There is no option "-p". The options are --people and --tip.'],
  [['84.50', '3'], '"3" is one thing too many.'],
  [['90071992547409.92', '--people', '3'], 'The amount is too large.'],
  [['90071992547409.91', '--people', '3', '--tip', '10'], 'The bill with the tip is too large.'],
  [['84.50', '--people', '9007199254740992'], 'That is too many people.'],
];

for (const [args, problem] of mistakes) {
  test(`explains what is wrong with: ${args.join(' ') || '(nothing)'}`, () => {
    const result = splitbill(...args);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, `${problem}\nFor example: splitbill 84.50 --people 3 --tip 10\n`);
    assert.equal(result.status, 1);
  });
}
