// Compares typed answers with the accepted ones, and forgives what does not matter.

// Phones like to turn straight quotes into curly ones, and two dashes into one long dash.
const straighten = (text) =>
  text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/—/g, '--').trim();

export const BLANK = /⟦([^⟧]*)⟧/g;

export const acceptedAnswers = (blank) => blank.split('¦');

export function isRightAnswer(typed, accepted, { sameQuotes = false, anyCase = false } = {}) {
  const simplify = (text) => {
    const plain = straighten(text).replace(/\s+/g, ' ').replace(/\s*([^\w\s])\s*/g, '$1');
    const cased = anyCase ? plain.toLowerCase() : plain;
    return sameQuotes ? cased.replace(/"/g, "'") : cased;
  };
  return accepted.some((answer) => simplify(answer) === simplify(typed));
}

export const cleanCommand = (text) => straighten(text).replace(/\s+/g, ' ');
