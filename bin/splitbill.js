#!/usr/bin/env node
import { parseArgs } from 'node:util';

const USAGE = 'To split a bill, type for example: splitbill 84.50 --people 3';

// Returns the amount in whole cents and the number of people, or null if
// what was typed can't be understood. Working in cents avoids rounding errors.
function read(args) {
  let parsed;
  try {
    parsed = parseArgs({
      args,
      options: { people: { type: 'string' } },
      allowPositionals: true,
    });
  } catch {
    return null;
  }
  const { values, positionals } = parsed;
  const amount = /^(\d+)(?:\.(\d{1,2}))?$/.exec(positionals[0] ?? '');
  if (positionals.length !== 1 || !amount || !/^[1-9]\d*$/.test(values.people ?? '')) {
    return null;
  }
  const [, euros, decimals = ''] = amount;
  const cents = Number(euros) * 100 + Number(decimals.padEnd(2, '0'));
  const people = Number(values.people);
  return Number.isSafeInteger(cents) && Number.isSafeInteger(people) ? { cents, people } : null;
}

// Puts the decimal point into the digits. Dividing by 100 would lose cents on
// very large amounts.
function inEuros(cents) {
  const digits = String(cents).padStart(3, '0');
  return `${digits.slice(0, -2)}.${digits.slice(-2)}`;
}

const bill = read(process.argv.slice(2));

if (bill) {
  const { cents, people } = bill;
  const share = Math.floor(cents / people);
  const extra = cents % people;
  for (let i = 0; i < people; i++) {
    const part = share + (i < extra ? 1 : 0);
    console.log(`Person ${i + 1}: €${inEuros(part)}`);
  }
} else {
  console.error(USAGE);
  process.exitCode = 1;
}
