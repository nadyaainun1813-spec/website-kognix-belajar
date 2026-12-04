'use strict';
window.KognixNotes = (() => {
  const stop = new Set('yang dan dari dengan untuk pada adalah ini itu atau dalam sebagai karena akan jika lebih oleh juga kita suatu sebuah yaitu bisa dapat sudah tidak menjadi secara tentang tersebut video materi'.split(' '));
  const words = text => (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(w => w.length > 2 && !stop.has(w));
  const unique = items => [...new Map(items.filter(Boolean).map(s => [s.toLowerCase(), s])).values()];
  const rows = text => String(text || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const formula = text => /[=≈≠≤≥∝]/u.test(text) || /\\(?:frac|sqrt|sum|int)\b/.test(text);

  function clean(text) {
    const blocks = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n\s*\r?\n/);
    return blocks.map(block => {
      const lines = rows(block);
      if (/^(NOTE|STYLE|REGION)(?:\s|$)/.test(lines[0] || '')) return '';
      const timing = lines.findIndex(line => line.includes('-->'));
      const body = timing < 0 ? lines.filter(line => !/^WEBVTT(?:\s|$)/.test(line)) : lines.slice(timing+1);
      return body.join(' ').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
    }).filter(Boolean).filter((line,i,list)=>line !== list[i-1]).join('\n');
  }

  function summarize(source, title) {
    const text = clean(source);
    const sentences = unique(text.split(/(?<=[.!?])\s+(?!\d)|\n+/u).map(line => line.trim()));
    if (!sentences.length) throw Error('Masukkan transkrip atau subtitle video terlebih dahulu.');
    const keys = new Set(words(title));
    const freq = new Map();
    for (const line of sentences) for (const word of new Set(words(line))) freq.set(word, (freq.get(word) || 0) + 1);
    const formulas = sentences.filter(formula);
    const candidates = sentences.filter(s => !formula(s));
    const selected = candidates.map((line, i) => {
      const terms = [...new Set(words(line))];
      const score = terms.reduce((sum,w)=>sum + Math.log1p(freq.get(w)) + (keys.has(w) ? 2 : 0), 0);
      return {line, i, score: score / Math.sqrt(Math.max(1,terms.length))};
    }).sort((a,b)=>b.score-a.score || a.i-b.i).slice(0,8).sort((a,b)=>a.i-b.i);
    const sections = [title || 'Catatan belajar', '', 'Inti pembahasan',
      ...(selected.length ? selected.map(({line})=>'• '+line) : ['Belum ada penjelasan teori di transkrip.']),
      '', 'Rumus yang tertulis di transkrip',
      ...(formulas.length ? formulas.slice(0,12).map(line=>'• '+line) : ['Tidak ditemukan rumus tertulis. Lihat bagian Rumus & teori pada materi.'])];
    return sections.join('\n');
  }

  function material(lesson) {
    const points = Array.isArray(lesson.poin) ? lesson.poin.filter(x=>typeof x === 'string') : [];
    const formulas = unique([...rows(lesson.rumus), ...points.filter(formula)]);
    const theory = unique([...rows(lesson.teori), ...rows(lesson.ringkasan), ...points.filter(s=>!formula(s))]);
    return {formulas, theory};
  }
  return { summarize, material };
})();
