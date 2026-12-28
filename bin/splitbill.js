#!/usr/bin/env node
const EXAMPLE = 'For example: splitbill 84.50 --people 3 --tip 10';

// Returns the percentage of the amount, rounded to the nearest cent with half a
// cent going up. BigInt keeps it exact: ordinary numbers can land just below
// the half and round down.
function tipOn(cents, percent) {
  const [whole, decimals = ''] = percent.split('.');
  const hundred = 100n * 10n ** BigInt(decimals.length);
  return (2n * BigInt(cents) * BigInt(whole + decimals) + hundred) / (2n * hundred);
}

// Sorts what was typed into the values of --people and --tip and everything else.
// A minus sign before a digit is a negative number, not an option.
function sort(args) {
  const values = {};
  const others = [];
  for (let i = 0; i < args.length; i++) {
    if (!/^-(?![\d.,])/.test(args[i])) {
      others.push(args[i]);
      continue;
    }
    const [, name, inline] = /^([^=]*)(?:=(.*))?$/s.exec(args[i]);
    if (name !== '--people' && name !== '--tip') {
      return { problem: `There is no option "${name}". The options are --people and --tip.` };
    }
    const value = inline ?? args[++i];
    if (!value || value.startsWith('--')) {
      return { problem: `There is nothing after ${name}.` };
    }
    values[name.slice(2)] = value;
  }
  return { values, others };
}

// Returns the total with tip in whole cents and the number of people, or what is
// wrong with what was typed. Working in cents avoids rounding errors.
function read(args) {
  const { problem, values, others } = sort(args);
  if (problem) {
    return { problem };
  }
  const [typed, extra] = others;
  const { people: count, tip = '0' } = values;
  if (typed === undefined) {
    return { problem: 'The amount of the bill is missing.' };
  }
  if (extra !== undefined) {
    return { problem: `"${extra}" is one thing too many.` };
  }
  if (/^-\d/.test(typed)) {
    return { problem: 'The amount must be more than zero.' };
  }
  if (/^\d+[.,]\d{3,}$/.test(typed)) {
    return { problem: `The amount "${typed}" has more than two decimals.` };
  }
  const amount = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(typed);
  if (!amount) {
    return { problem: `The amount "${typed}" isn't a number like 84.50.` };
  }
  const [, euros, decimals = ''] = amount;
  const bill = Number(euros) * 100 + Number(decimals.padEnd(2, '0'));
  if (bill === 0) {
    return { problem: 'The amount must be more than zero.' };
  }
  if (count === undefined) {
    return { problem: 'The number of people is missing.' };
  }
  if (!/^[1-9]\d*$/.test(count)) {
    return { problem: `The number of people must be a whole number of 1 or more, not "${count}".` };
  }
  if (/^-\d/.test(tip)) {
    return { problem: "The tip can't be negative." };
  }
  if (!/^\d+(\.\d+)?$/.test(tip)) {
    return { problem: `The tip "${tip}" isn't a number like 10.` };
  }
  if (!Number.isSafeInteger(bill)) {
    return { problem: 'The amount is too large.' };
  }
  const cents = bill + Number(tipOn(bill, tip));
  if (!Number.isSafeInteger(cents)) {
    return { problem: 'The bill with the tip is too large.' };
  }
  const people = Number(count);
  return Number.isSafeInteger(people) ? { cents, people } : { problem: 'That is too many people.' };
}

// Puts the decimal point into the digits. Dividing by 100 would lose cents on
// very large amounts.
function inEuros(cents) {
  const digits = String(cents).padStart(3, '0');
  return `${digits.slice(0, -2)}.${digits.slice(-2)}`;
}

const { problem, cents, people } = read(process.argv.slice(2));

if (problem) {
  console.error(`${problem}\n${EXAMPLE}`);
  process.exitCode = 1;
} else {
  const share = Math.floor(cents / people);
  const extra = cents % people;
  for (let i = 0; i < people; i++) {
    const part = share + (i < extra ? 1 : 0);
    console.log(`Person ${i + 1}: €${inEuros(part)}`);
  }
}
