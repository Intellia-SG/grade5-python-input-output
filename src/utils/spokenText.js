// Converts Python code snippets inside educational copy into natural,
// unambiguous Grade-5-friendly speech for ElevenLabs TTS.

function speakLiteralToken(quoteWord, inner) {
  if (inner === '') return quoteWord === 'quote' ? 'empty quotes' : 'empty single quotes';
  if (inner === ' ') return `${quoteWord} space ${quoteWord}`;
  if (inner === '-') return `${quoteWord} hyphen ${quoteWord}`;
  if (inner === ' | ') return `${quoteWord} pipe ${quoteWord}`;
  if (inner === ', ') return `${quoteWord} comma space ${quoteWord}`;
  if (inner === ',') return `${quoteWord} comma ${quoteWord}`;
  if (inner === '.') return `${quoteWord} period ${quoteWord}`;
  if (inner === '..') return `${quoteWord} dot dot ${quoteWord}`;
  if (inner === '!') return `${quoteWord} exclamation mark ${quoteWord}`;
  if (inner === '!!!') return `${quoteWord} three exclamation marks ${quoteWord}`;
  if (inner === '?') return `${quoteWord} question mark ${quoteWord}`;
  if (inner === ': ') return `${quoteWord} colon ${quoteWord}`;
  if (inner === ' : ') return `${quoteWord} colon ${quoteWord}`;
  if (inner === ' -> ') return `${quoteWord} arrow ${quoteWord}`;
  if (inner === '/') return `${quoteWord} slash ${quoteWord}`;
  if (inner === '*') return `${quoteWord} star ${quoteWord}`;

  let cleaned = inner
    .replace(/\\\\/g, ' double backslash ')
    .replace(/\\"/g, ' escaped double quote ')
    .replace(/\\'/g, ' escaped single quote ')
    .replace(/\\n/g, ' backslash n ')
    .replace(/\\t/g, ' backslash t ')
    .replace(/C:\\([A-Za-z0-9_]+)/g, 'C colon backslash $1')
    .replace(/\s+\+\s+/g, ' plus ')
    .replace(/\s+-\s+/g, ' minus ')
    .replace(/\s+\*\s+/g, ' times ');

  return `${quoteWord} ${cleaned.trim()} ${quoteWord}`;
}

function speakCodeInsideCall(argsStr) {
  let out = argsStr;
  const literals = [];
  const stash = (val) => {
    const token = `__LIT_${literals.length}__`;
    literals.push(val);
    return token;
  };

  // Nested empty function calls inside arguments e.g. int(input())
  out = out.replace(/\b(print|input|int|float|str|len|type)\(\)/g, '$1 function');

  // F-strings inside call
  out = out.replace(/\bf"((?:\\.|[^"\\])*)"/g, (_, inner) => {
    const spokenInner = inner
      .replace(/\\n/g, ' backslash n ')
      .replace(/\\t/g, ' backslash t ')
      .replace(/\{([^}]+)\}/g, (__, expr) => {
        const cleanExpr = expr
          .replace(/:\.2f/g, ' colon dot 2 f')
          .replace(/([A-Za-z_]\w*)\[(\d+)\]/g, '$1 index $2')
          .replace(/\s*\+\s*/g, ' plus ')
          .replace(/\s*\*\s*/g, ' times ')
          .replace(/\b(len|int|float|str)\(([^)]+)\)/g, '$1 of $2');
        return ` curly braces ${cleanExpr} `;
      })
      .replace(/=/g, ' equals ');
    return stash(`f-string quote ${spokenInner.trim()} quote`);
  });

  out = out.replace(/\bf'((?:\\.|[^'\\])*)'/g, (_, inner) => {
    const spokenInner = inner.replace(/\{([^}]+)\}/g, ' curly braces $1 ');
    return stash(`f-string single quote ${spokenInner.trim()} single quote`);
  });

  // Raw string r"..."
  out = out.replace(/\br"((?:\\.|[^"\\])*)"/g, (_, inner) =>
    stash(`raw string quote ${inner.replace(/\\n/g, ' backslash n ')} quote`)
  );

  // Quoted strings inside call
  out = out.replace(/"((?:\\.|[^"\\])*)"/g, (_, inner) => stash(speakLiteralToken('quote', inner)));
  out = out.replace(/(?<![a-zA-Z0-9])'((?:\\.|[^'\\])*)'(?![a-zA-Z0-9])/g, (_, inner) =>
    stash(speakLiteralToken('single quote', inner))
  );

  // Keyword args & commas ONLY outside string literals
  out = out.replace(/\b(sep|end)\s*=/g, '$1 equals ');
  out = out.replace(/\s*,\s*/g, ', comma, ');

  // Operators inside Python call (require spaces around - so hyphenated words stay intact)
  out = out
    .replace(/\s*\+\s*/g, ' plus ')
    .replace(/\s+-\s+/g, ' minus ')
    .replace(/\s*\*\s*/g, ' times ')
    .replace(/\s+\/\s+/g, ' divided by ');

  literals.forEach((val, idx) => {
    out = out.replace(`__LIT_${idx}__`, val);
  });

  return out;
}

export function toSpokenText(text) {
  if (!text || typeof text !== 'string') return '';

  let s = text.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");

  // Specific multi-quote or intentionally broken syntax strings
  s = s
    .replace(/"""\.\.\."""/g, 'triple quotes')
    .replace(/print\("He said "Yes""\)/g, 'print open parenthesis quote He said quote Yes quote quote close parenthesis')
    .replace(/print\("Python Rocks'\)/g, 'print open parenthesis double quote Python Rocks single quote close parenthesis')
    .replace(/print\("Hi"(?!\))/g, 'print open parenthesis quote Hi quote without a closing parenthesis');

  // Error names
  s = s
    .replace(/\bSyntaxError\b/g, 'Syntax Error')
    .replace(/\bTypeError\b/g, 'Type Error')
    .replace(/\bNameError\b/g, 'Name Error')
    .replace(/\bValueError\b/g, 'Value Error');

  s = s.replace(/>>>/g, 'Python prompt ');
  s = s.replace(/\b([A-Za-z_]\w*)\[(\d+)\]/g, '$1 index $2');

  // Format specifiers & special symbols in prose (brace replacements run AFTER f-string call handling)
  s = s.replace(/:\.2f\b/g, ' colon dot 2 f');
  s = s.replace(/\bwith \.0\b/g, 'with point zero');
  s = s.replace(/\bequals sign =/g, 'equals sign');
  s = s.replace(/right after !!!\./g, 'right after three exclamation marks.');
  s = s.replace(/appends ! right after/g, 'appends an exclamation mark right after');
  s = s.replace(/(\d+)\/(\d+)\/(\d+)/g, '$1 slash $2 slash $3');
  s = s.replace(/C:\\([A-Za-z0-9_]+)/g, 'C colon backslash $1');
  s = s.replace(/\bsep\s*=/g, 'sep equals ');
  s = s.replace(/\bend\s*=/g, 'end equals ');

  // Convert Python function calls iteratively from innermost to outermost
  for (let pass = 0; pass < 4; pass++) {
    s = s.replace(
      /\b(print|input|int|float|str|len|type)\(\)/g,
      (_, fn) => `${fn} function`
    );
    s = s.replace(
      /\b(print|input|int|float|str|len|type)\(([^()\n]+)\)/g,
      (_, fn, inner) => `${fn} open parenthesis ${speakCodeInsideCall(inner)} close parenthesis`
    );
  }

  s = s.replace(/\{\s*\}/g, 'curly braces');
  s = s.replace(/\{([A-Za-z_]\w*)\}/g, 'curly braces $1');

  // Remaining quoted literals in prose (outside function calls)
  s = s.replace(/"((?:\\.|[^"\\])*)"/g, (_, inner) => speakLiteralToken('quote', inner));
  s = s.replace(/(?<![a-zA-Z0-9])'((?:\\.|[^'\\])*)'(?![a-zA-Z0-9])/g, (_, inner) =>
    speakLiteralToken('single quote', inner)
  );

  // Escape sequences mentioned in prose
  s = s
    .replace(/\\\\/g, 'double backslash')
    .replace(/\\"/g, 'backslash double quote')
    .replace(/\\'/g, 'backslash single quote')
    .replace(/\\n/g, 'backslash n')
    .replace(/\\t/g, 'backslash t');

  // Operators in prose
  s = s
    .replace(/==/g, ' double equals ')
    .replace(/!=/g, ' not equals ')
    .replace(/\s*=\s*/g, ' equals ')
    .replace(/\s*\+\s*/g, ' plus ')
    .replace(/\s*\*\s*/g, ' times ')
    .replace(/\s+\/\s+/g, ' slash ');

  // Cleanup duplicate "function function" or awkward spacing before punctuation
  s = s
    .replace(/\b(print|input|int|float|str|len|type) function function\b/g, '$1 function')
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,!?])/g, '$1')
    .trim();

  return s;
}
