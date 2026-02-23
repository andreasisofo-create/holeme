
/**
* @class Italian lip-sync processor
* @author Based on LipsyncEn by Mika Suominen, adapted for Italian
*/

class LipsyncIt {

  /**
  * @constructor
  */
  constructor() {

    // Italian is largely phonetic, so rules are simpler than English.
    // Maps Italian letters/digraphs to Oculus lip-sync visemes.
    this.rules = {
      'A': [
        "[A]=aa"
      ],

      'B': [
        "[BB]=PP",
        "[B]=PP"
      ],

      'C': [
        "[CQU]=kk U",
        "[CHI]=kk I",
        "[CHE]=kk E",
        "[CH]=kk",
        "[CI]A=CH aa",
        "[CI]O=CH O",
        "[CI]U=CH U",
        "[CI]E=CH E",
        "[CI]=CH I",
        "[CE]=CH E",
        "[CC]I=CH CH I",
        "[CC]E=CH CH E",
        "[CC]=kk kk",
        "[C]I=CH I",
        "[C]E=CH E",
        "[C]=kk"
      ],

      'D': [
        "[DD]=DD DD",
        "[D]=DD"
      ],

      'E': [
        "[E]=E"
      ],

      'F': [
        "[FF]=FF FF",
        "[F]=FF"
      ],

      'G': [
        "[GLI]=nn I",
        "[GN]=nn",
        "[GHI]=kk I",
        "[GHE]=kk E",
        "[GH]=kk",
        "[GI]A=CH aa",
        "[GI]O=CH O",
        "[GI]U=CH U",
        "[GI]E=CH E",
        "[GI]=CH I",
        "[GE]=CH E",
        "[GG]I=CH CH I",
        "[GG]E=CH CH E",
        "[GG]=kk kk",
        "[G]I=CH I",
        "[G]E=CH E",
        "[G]=kk"
      ],

      'H': [
        "[H]="
      ],

      'I': [
        "[I]=I"
      ],

      'J': [
        "[J]=CH"
      ],

      'K': [
        "[K]=kk"
      ],

      'L': [
        "[LL]=nn nn",
        "[L]=nn"
      ],

      'M': [
        "[MM]=PP PP",
        "[M]=PP"
      ],

      'N': [
        "[NN]=nn nn",
        "[N]=nn"
      ],

      'O': [
        "[O]=O"
      ],

      'P': [
        "[PP]=PP PP",
        "[P]=PP"
      ],

      'Q': [
        "[QU]=kk U",
        "[Q]=kk"
      ],

      'R': [
        "[RR]=RR RR",
        "[R]=RR"
      ],

      'S': [
        "[SCI]=SS I",
        "[SCE]=SS E",
        "[SC]I=SS I",
        "[SC]E=SS E",
        "[SH]=SS",
        "[SS]=SS SS",
        "[S]=SS"
      ],

      'T': [
        "[TT]=DD DD",
        "[T]=DD"
      ],

      'U': [
        "[U]=U"
      ],

      'V': [
        "[VV]=FF FF",
        "[V]=FF"
      ],

      'W': [
        "[W]=FF"
      ],

      'X': [
        "[X]=kk SS"
      ],

      'Y': [
        "[Y]=I"
      ],

      'Z': [
        "[ZZ]=DD SS DD SS",
        "[Z]=DD SS"
      ]
    };

    const ops = {
      '#': '[AEIOUY]+',
      '.': '[BDVGJLMNRWZ]',
      '%': '(?:ER|E|ES|ED|ING|ELY)',
      '&': '(?:[SCGZXJ]|CH|SH)',
      '@': '(?:[TSRDLZNJ]|TH|CH|SH)',
      '^': '[BCDFGHJKLMNPQRSTVWXZ]',
      '+': '[EIY]',
      ':': '[BCDFGHJKLMNPQRSTVWXZ]*',
      ' ': '\\b'
    };

    // Convert rules to regex
    Object.keys(this.rules).forEach( key => {
      this.rules[key] = this.rules[key].map( rule => {
        const posL = rule.indexOf('[');
        const posR = rule.indexOf(']');
        const posE = rule.indexOf('=');
        const strLeft = rule.substring(0,posL);
        const strLetters = rule.substring(posL+1,posR);
        const strRight = rule.substring(posR+1,posE);
        const strVisemes = rule.substring(posE+1);

        const o = { regex: '', move: 0, visemes: [] };

        let exp = '';
        exp += [...strLeft].map( x => ops[x] || x ).join('');
        const ctxLetters = [...strLetters];
        ctxLetters[0] = ctxLetters[0].toLowerCase();
        exp += ctxLetters.join('');
        o.move = ctxLetters.length;
        exp += [...strRight].map( x => ops[x] || x ).join('');
        o.regex = new RegExp(exp);

        if ( strVisemes.length ) {
          strVisemes.split(' ').forEach( viseme => {
            o.visemes.push(viseme);
          });
        }

        return o;
      });
    });

    // Viseme durations in relative units
    this.visemeDurations = {
      'aa': 0.95, 'E': 0.90, 'I': 0.92, 'O': 0.96, 'U': 0.95, 'PP': 1.08,
      'SS': 1.23, 'TH': 1, 'DD': 1.05, 'FF': 1.00, 'kk': 1.21, 'nn': 0.88,
      'RR': 0.88, 'CH': 1.05, 'sil': 1
    };

    // Pauses in relative units
    this.specialDurations = { ' ': 1, ',': 3, '-': 0.5, "'": 0.5 };

    // Italian number words
    this.digits = ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove'];
    this.ones = ['', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove'];
    this.tens = ['', '', 'venti', 'trenta', 'quaranta', 'cinquanta', 'sessanta', 'settanta', 'ottanta', 'novanta'];
    this.teens = ['dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove'];

    this.ordinals = {
      1: 'primo', 2: 'secondo', 3: 'terzo', 4: 'quarto', 5: 'quinto',
      6: 'sesto', 7: 'settimo', 8: 'ottavo', 9: 'nono', 10: 'decimo',
      11: 'undicesimo', 12: 'dodicesimo', 13: 'tredicesimo', 14: 'quattordicesimo',
      15: 'quindicesimo', 16: 'sedicesimo', 17: 'diciassettesimo', 18: 'diciottesimo',
      19: 'diciannovesimo', 20: 'ventesimo', 30: 'trentesimo', 40: 'quarantesimo',
      50: 'cinquantesimo', 60: 'sessantesimo', 70: 'settantesimo', 80: 'ottantesimo',
      90: 'novantesimo', 100: 'centesimo', 1000: 'millesimo'
    };

    // Symbols to Italian
    this.symbols = {
      '%': 'percento', '€': 'euro', '&': 'e', '+': 'piu',
      '$': 'dollari', '@': 'chiocciola', '#': 'cancelletto'
    };
    this.symbolsReg = /[%€&\+\$@#]/g;
  }

  convert_digit_by_digit(num) {
    const chars = String(num).split('');
    return chars.map(d => this.digits[d]).join(' ');
  }

  convert_millions(num) {
    if (num >= 1000000) {
      const millions = Math.floor(num / 1000000);
      const rest = num % 1000000;
      let s = '';
      if (millions === 1) {
        s = 'un milione';
      } else {
        s = this.convert_thousands(millions) + ' milioni';
      }
      if (rest > 0) {
        s += ' ' + this.convert_thousands(rest);
      }
      return s;
    }
    return this.convert_thousands(num);
  }

  convert_thousands(num) {
    if (num >= 1000) {
      const thousands = Math.floor(num / 1000);
      const rest = num % 1000;
      let s = '';
      if (thousands === 1) {
        s = 'mille';
      } else {
        s = this.convert_hundreds(thousands) + 'mila';
      }
      if (rest > 0) {
        s += ' ' + this.convert_hundreds(rest);
      }
      return s;
    }
    return this.convert_hundreds(num);
  }

  convert_hundreds(num) {
    if (num > 99) {
      const h = Math.floor(num / 100);
      const rest = num % 100;
      let s = '';
      if (h === 1) {
        s = 'cento';
      } else {
        s = this.ones[h] + 'cento';
      }
      // Elision: cento + otto = centootto, cento + ottanta = centottanta
      if (rest === 8 || (rest >= 80 && rest < 90)) {
        s = s.slice(0, -1); // Remove trailing 'o'
      }
      if (rest > 0) {
        s += this.convert_tens(rest);
      }
      return s;
    }
    return this.convert_tens(num);
  }

  convert_tens(num) {
    num = Number(num);
    if (num === 0) return '';
    if (num < 10) return this.ones[num];
    if (num >= 10 && num < 20) return this.teens[num - 10];

    const ten = Math.floor(num / 10);
    const one = num % 10;
    let s = this.tens[ten];

    // Italian elision: venti + uno = ventuno, trenta + otto = trentotto
    if (one === 1 || one === 8) {
      s = s.slice(0, -1); // Remove trailing vowel from tens
    }
    s += this.ones[one];
    return s;
  }

  /**
  * Convert number to Italian words.
  * @param {number|string} num Number
  * @return {string} String
  */
  convertNumberToWords(num) {
    const n = parseFloat(num);
    if (num == '0') return 'zero';
    if (n < 0) return 'meno ' + this.convertNumberToWords(Math.abs(n).toString()).trim();

    // Handle decimals (Italian uses comma, but also handle period)
    if (n && !Number.isInteger(n)) {
      const parts = n.toString().split('.');
      return this.convertNumberToWords(parts[0]).trim() + ' virgola ' + this.convert_digit_by_digit(parts[1]).trim();
    }

    return this.convert_millions(Number(num)).trim();
  }

  /**
  * Convert ordinal number to Italian text.
  * @param {number} num Ordinal number
  * @return {string} Text
  */
  convertOrdinal(num) {
    if (this.ordinals.hasOwnProperty(num)) {
      return this.ordinals[num];
    }

    // For compound ordinals, only the last part is ordinal
    const hundreds = Math.floor(num / 100);
    const rest = num % 100;
    const tens = Math.floor(rest / 10) * 10;
    const ones = rest % 10;

    let s = '';
    if (hundreds > 0) {
      s = this.convert_hundreds(hundreds * 100);
    }
    if (tens > 0 && ones > 0) {
      const base = this.tens[Math.floor(tens / 10)];
      // Elision
      if (ones === 1 || ones === 8) {
        s += base.slice(0, -1);
      } else {
        s += base;
      }
      s += this.ordinals[ones] || (this.ones[ones] + 'esimo');
    } else if (tens > 0) {
      s += this.ordinals[tens] || (this.tens[Math.floor(tens / 10)] + 'esimo');
    } else if (ones > 0) {
      s += this.ordinals[ones] || (this.ones[ones] + 'esimo');
    } else {
      s += 'esimo';
    }

    return s;
  }

  /**
  * Preprocess Italian text.
  * @param {string} s Text
  * @return {string} Pre-processed text.
  */
  preProcessText(s) {
    let r = s.replace(/[#_*\":;]/g, '');

    // Symbols
    r = r.replace(this.symbolsReg, (symbol) => {
      return ' ' + this.symbols[symbol] + ' ';
    });

    // Numbers
    if (/\d/.test(r)) {

      // Ordinals: 1°, 2°, 3a, etc.
      r = r.replace(/\b(\d+)\s*[°ªº](?:\s|[.,!?;:]|$)/g, (match, number) => {
        return this.convertOrdinal(Number(number)) + ' ';
      });

      // Handle numbers with Italian thousands separator (period) and decimal (comma)
      r = r.replace(/\d{1,3}(?:\.\d{3})+(?:,\d+)?/g, (match) => {
        const cleaned = match.replace(/\./g, '').replace(',', '.');
        return this.convertNumberToWords(cleaned);
      });

      // Handle numbers with comma as decimal
      r = r.replace(/(\d+),(\d+)/g, (match, integer, decimal) => {
        return this.convertNumberToWords(integer).trim() + ' virgola ' + this.convert_digit_by_digit(decimal).trim();
      });

      // Remaining plain numbers
      r = r.replace(/-?\d+(\.\d+)?/g, (match) => {
        return this.convertNumberToWords(match);
      });
    }

    r = r.replace(/(\D)\1\1+/g, '$1$1')
      .replaceAll('  ', ' ')
      .trim();

    return r;
  }

  /**
  * Convert word to Oculus LipSync Visemes and durations.
  * @param {string} w Text
  * @return {Object} Oculus LipSync Visemes and durations.
  */
  wordsToVisemes(w) {
    let o = { words: w.toUpperCase(), visemes: [], times: [], durations: [], i: 0 };
    let t = 0;

    const chars = [...o.words];
    while (o.i < chars.length) {
      const c = chars[o.i];
      const ruleset = this.rules[c];
      if (ruleset) {
        let matched = false;
        for (let i = 0; i < ruleset.length; i++) {
          const rule = ruleset[i];
          const test = o.words.substring(0, o.i) + c.toLowerCase() + o.words.substring(o.i + 1);
          let matches = test.match(rule.regex);
          if (matches) {
            rule.visemes.forEach(viseme => {
              if (o.visemes.length && o.visemes[o.visemes.length - 1] === viseme) {
                const d = 0.7 * (this.visemeDurations[viseme] || 1);
                o.durations[o.durations.length - 1] += d;
                t += d;
              } else {
                const d = this.visemeDurations[viseme] || 1;
                o.visemes.push(viseme);
                o.times.push(t);
                o.durations.push(d);
                t += d;
              }
            });
            o.i += rule.move;
            matched = true;
            break;
          }
        }
        if (!matched) {
          o.i++;
          t += this.specialDurations[c] || 0;
        }
      } else {
        o.i++;
        t += this.specialDurations[c] || 0;
      }
    }

    return o;
  }

}

export { LipsyncIt };
