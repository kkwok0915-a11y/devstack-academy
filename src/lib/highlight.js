// A small syntax highlighter for the languages in this course. It reads the code from
// left to right, and the first rule that fits decides the colour of the next piece.
// Each rule is [colour, pattern, optional test of the character before].

const words = (list) => new RegExp(`(?:${list.trim().split(/\s+/).join('|')})(?![\\w$])`, 'y');

const startsWord = (before) => before === '' || /\s/.test(before);
const notAfterDot = (before) => before !== '.';
const notAfterName = (before) => !/[\w)\]]/.test(before);

const SWIFT = [
  ['comment', /\/\/.*|\/\*[\s\S]*?\*\//y],
  ['string', /#"[^\n]*?"#|"(?:\\.|[^"\\\n])*"/y],
  ['attribute', /[@#][A-Za-z_]\w*/y],
  ['number', /\d[\d_]*(?:\.\d+)?/y],
  [
    'keyword',
    words(`actor any as async await break case catch class continue default defer deinit do else
      enum extension false final for func get guard if import in init inout is let mutating nil
      nonisolated private protocol return self Self set some static struct super switch throw
      throws true try unowned var weak where while`),
    notAfterDot,
  ],
  ['type', /[A-Z]\w*/y],
  ['function', /[a-z_]\w*(?=\()/y],
  ['plain', /[\w$]+/y],
];

const JSX = [
  ['comment', /\/\/.*|\/\*[\s\S]*?\*\/|^# .*/my],
  ['string', /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/y],
  ['tag', /<\/?[A-Za-z][\w.]*/y, notAfterName],
  ['attribute', /[A-Za-z][\w-]*(?==[{"])/y],
  ['number', /\d[\d_]*(?:\.\d+)?/y],
  [
    'keyword',
    words(`as async await break case catch class const continue default do else export extends
      false finally for from function if import in let new null of return super switch this throw
      true try typeof undefined var void while`),
    notAfterDot,
  ],
  ['type', /[A-Z]\w*/y],
  ['function', /[a-z_$][\w$]*(?=\()/y],
  ['plain', /[\w$]+/y],
];

// TypeScript is JavaScript with a few more words.
const TS = [
  ...JSX.slice(0, 2),
  ['keyword', words('declare enum interface is keyof readonly type'), notAfterDot],
  ['type', words('any boolean never number string unknown'), notAfterDot],
  ...JSX.slice(2),
];

const JAVA = [
  ['comment', /\/\/.*|\/\*[\s\S]*?\*\//y],
  ['string', /"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"/y],
  ['attribute', /@[A-Za-z]\w*/y],
  ['number', /\d[\d_]*(?:\.\d+)?/y],
  [
    'keyword',
    words(`boolean break byte case catch char class continue default do double else enum extends
      false final finally float for if implements import instanceof int interface long new null
      package private protected public record return short static super switch this throw throws
      true try var void while yield`),
    notAfterDot,
  ],
  ['type', /[A-Z]\w*/y],
  ['function', /[a-z_]\w*(?=\()/y],
  ['plain', /[\w$]+/y],
];

const BASH = [
  ['comment', /#.*/y, startsWord],
  ['string', /'[^'\n]*'|"(?:\\.|[^"\\\n])*"/y],
  ['attribute', /--?[A-Za-z][\w-]*/y, startsWord],
  [
    'keyword',
    /(?:git|gh|npm|npx|node|java|docker|curl|psql|cd|mkdir|echo|export|\.\/mvnw)(?=\s|$)/my,
    startsWord,
  ],
  ['plain', /[^\s"'#]+/y],
];

const YAML = [
  ['comment', /(?:#|\/\/).*/y, startsWord],
  ['string', /'[^'\n]*'|"[^"\n]*"/y],
  ['type', /\$\{\{.*?\}\}/y],
  ['attribute', /[\w.-]+(?=:(?:\s|$)|=)/my],
  ['keyword', /(?:true|false)(?![\w-])/y],
  ['plain', /[^\s"'{},[\]]+/y],
];

const JSON_RULES = [
  ['attribute', /"(?:\\.|[^"\\\n])*"(?=\s*:)/y],
  ['string', /"(?:\\.|[^"\\\n])*"/y],
  ['number', /-?\d+(?:\.\d+)?/y],
  ['keyword', /(?:true|false|null)(?!\w)/y],
];

const DOCKERFILE = [
  ['comment', /^#.*/my],
  ['keyword', /^(?:FROM|RUN|CMD|COPY|ENV|EXPOSE|USER|WORKDIR|ENTRYPOINT)(?=\s)|\bAS(?=\s)/my],
  ['string', /"[^"\n]*"/y],
  ['attribute', /--?[A-Za-z][\w-]*/y, startsWord],
  ['plain', /[^\s"]+/y],
];

const CSS = [
  ['comment', /\/\*[\s\S]*?\*\//y],
  ['string', /"[^"\n]*"/y],
  ['keyword', /@[\w-]+/y],
  ['type', /[.#][A-Za-z][\w-]*(?=[^;{}]*\{)/y],
  ['number', /#[\da-fA-F]{3,8}(?!\w)|\d+(?:\.\d+)?(?:px|rem|em|%|ch|vh|vw)?/y],
  ['attribute', /[a-z-]+(?=\s*:)/y],
  ['plain', /[\w-]+/y],
];

const HTML = [
  ['comment', /<!--[\s\S]*?-->/y],
  ['tag', /<\/?[A-Za-z][\w-]*|\/?>/y],
  ['attribute', /[A-Za-z-]+(?==)/y],
  ['string', /"[^"\n]*"/y, (before) => before === '='],
  ['plain', /[^\s<>="]+/y],
];

const SQL = [
  ['comment', /--.*/y],
  ['string', /'[^'\n]*'/y],
  ['number', /\d+(?:\.\d+)?/y],
  [
    'keyword',
    words(`ADD ALTER ALWAYS ANALYZE AND AS BEGIN BETWEEN BY CHECK COLUMN COMMIT CONCURRENTLY CONFLICT
      CREATE DEFAULT DELETE DESC DO DROP EXPLAIN FOR FROM GENERATED GROUP HAVING IDENTITY INDEX
      INSERT INTO IS JOIN KEY LEFT LIMIT LISTEN LOCKED NOT NOTHING NOTIFY NULL ON OR ORDER PRIMARY
      REFERENCES RETURNING ROLLBACK SELECT SET SKIP TABLE UNIQUE UPDATE VALUES WHERE`),
  ],
  ['type', words('bigint boolean integer text timestamptz uuid')],
  ['function', /[A-Za-z_]\w*(?=\()/y],
  ['plain', /\w+/y],
];

const HTTP = [
  ['comment', /# .*/y, startsWord],
  ['keyword', /(?:GET|POST|PUT|PATCH|DELETE|HTTP\/[\d.]+)(?![\w-])/y, startsWord],
  ['attribute', /^[A-Z][A-Za-z-]*(?=:)/my],
  ['string', /"[^"\n]*"/y],
  ['number', /\d+(?![\w-])/y, startsWord],
  ['plain', /[^\s"{},]+/y],
];

// Documents: headings, and the marks at the start of a line.
const TEXT = [
  ['type', /^#{1,3} .*/my],
  ['attribute', /^(?:[-+] |\d+\. |\d\d:\d\d )/my],
  ['string', /`[^`\n]*`/y],
  ['plain', /[^\s`]+/y],
];

export const LANGUAGES = {
  swift: SWIFT,
  js: JSX,
  jsx: JSX,
  ts: TS,
  java: JAVA,
  bash: BASH,
  yaml: YAML,
  json: JSON_RULES,
  dockerfile: DOCKERFILE,
  css: CSS,
  html: HTML,
  sql: SQL,
  http: HTTP,
  text: TEXT,
};

function readPiece(code, position, rules) {
  const before = code[position - 1] ?? '';
  for (const [type, pattern, fits] of rules) {
    if (fits && !fits(before)) continue;
    pattern.lastIndex = position;
    const text = pattern.exec(code)?.[0];
    if (text) return { type, text };
  }
  return { type: 'plain', text: code[position] };
}

function tokenize(code, language) {
  // Styles inside an HTML page follow the CSS rules. The groups in the pattern keep
  // the tags, so every fourth part, starting with the third, is CSS.
  if (language === 'html') {
    return code
      .split(/(<style>)([\s\S]*?)(<\/style>)/)
      .flatMap((part, i) => tokenizeWith(part, i % 4 === 2 ? CSS : HTML));
  }
  return tokenizeWith(code, LANGUAGES[language] ?? BASH);
}

function tokenizeWith(code, rules) {
  const tokens = [];
  let position = 0;
  while (position < code.length) {
    const token = readPiece(code, position, rules);
    const previous = tokens.at(-1);
    if (previous?.type === token.type) previous.text += token.text;
    else tokens.push(token);
    position += token.text.length;
  }
  return tokens;
}

// Returns a list of lines. Each line is a list of { type, text }.
export function highlight(code, language) {
  const lines = [[]];
  for (const { type, text } of tokenize(code, language)) {
    text.split('\n').forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines.at(-1).push({ type, text: part });
    });
  }
  return lines;
}
