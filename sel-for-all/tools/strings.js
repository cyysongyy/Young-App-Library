// prints every Chinese string in data.js as JSON
global.window = {}; require('../data.js'); require('../school.js'); require('../quest.js');
const out = new Set(); (function walk(x) { if (typeof x === 'string') { if (/[㐀-鿿]/.test(x)) out.add(x); } else if (x && typeof x === 'object') Object.values(x).forEach(walk); })(window.DATA);
console.log(JSON.stringify([...out]));
