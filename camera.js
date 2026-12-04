'use strict';
window.KognixCamera = (() => {
  const modelUrl = new URL('glyph-model.json', document.currentScript.src);
  let modelRequest;
  function spans(active) {
    const result = [];
    for (let i = 0; i < active.length; i++) {
      if (!active[i]) continue;
      const start = i;
      while (active[i + 1]) i++;
      result.push([start, i + 1]);
    }
    return result;
  }

  function classify(input, model) {
    let activations = input;
    for (const [index, layer] of model.layers.entries()) {
      const output = Float32Array.from(layer.b);
      activations.forEach((value, i) => {
        if (value) output.forEach((_, j) => { output[j] += value * layer.w[i][j]; });
      });
      activations = index === model.layers.length - 1 ? output : output.map(v => Math.max(0, v));
    }
    const best = Math.max(...activations);
    const confidence = 1 / activations.reduce((sum, value) => sum + Math.exp(value - best), 0);
    return confidence < 0.4 ? '□' : model.alphabet[activations.indexOf(best)];
  }

  async function readPhoto(blob) {
    modelRequest ||= fetch(modelUrl).then(response => {
      if (!response.ok) throw Error('Model kamera belum tersedia.');
      return response.json();
    }).catch(error => { modelRequest = null; throw error; });
    const model = await modelRequest;
    const bitmap = await createImageBitmap(blob);
    const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    const w = canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    const h = canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const rgba = ctx.getImageData(0, 0, w, h).data;
    const ink = new Uint8Array(w * h);
    const rows = new Uint8Array(h);
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
      const i = y*w+x;
      if ((rgba[i*4]+rgba[i*4+1]+rgba[i*4+2])/3 < 135) ink[i] = rows[y] = 1;
    }
    const lines = spans(rows);
    if (!lines.length || lines.length > 14) throw Error('Potong foto ke satu soal cetak dengan latar terang, lalu coba lagi.');
    const glyph = document.createElement('canvas');
    glyph.width = 16; glyph.height = 20;
    const glyphCtx = glyph.getContext('2d', {willReadFrequently: true});
    let count = 0;
    return lines.map(([top,bottom]) => {
      const columns = new Uint8Array(w);
      for (let y=top; y<bottom; y++) for (let x=0; x<w; x++) if (ink[y*w+x]) columns[x] = 1;
      const letters = spans(columns);
      let previous = 0;
      return letters.map(([left,right], index) => {
        if (++count > 300) throw Error('Foto terlalu padat. Potong gambar ke satu soal saja.');
        let start = bottom, end = top;
        for (let y=top; y<bottom; y++) for (let x=left; x<right; x++) if (ink[y*w+x]) {
          start = Math.min(start, y); end = Math.max(end, y+1);
        }
        const gap = left - previous;
        previous = right;
        glyphCtx.drawImage(canvas, left, start, right-left, end-start, 0, 0, 16, 20);
        const pixels = glyphCtx.getImageData(0, 0, 16, 20).data;
        const input = Array.from({length: 320}, (_, i) => 1 - pixels[i*4]/255);
        input.push(Math.min(2, (right-left)/(end-start)));
        return (index && gap > (bottom-top)*0.29 ? ' ' : '') + classify(input, model);
      }).join('');
    }).join('\n');
  }

  const fmt = value => {
    if (!Number.isFinite(value)) throw Error('Nilai di luar rentang perhitungan.');
    return String(Number(value.toPrecision(12)));
  };
  function solve(question) {
    const s = question.toLowerCase().replace(/−/g, '-').replace(/²/g,'^2').replace(/³/g,'^3');
    const decimal = raw => Number(raw.replace(',', '.'));
    const answer = (concept, steps, result) =>
      `### Soal\n${question}\n\n### Konsep\n${concept}\n\n### Langkah penyelesaian\n${steps.map((step, i) => `${i+1}. ${step}`).join('\n')}\n\n### Jawaban akhir\n${result}`;
    if (/percepatan/.test(s)) {
      const mass = s.match(/([+-]?\d+(?:[.,]\d+)?)\s*kg\b/);
      const forces = [...s.matchAll(/([+-]?\d+(?:[.,]\d+)?)\s*n\b/g)];
      if (!mass || !forces.length) throw Error('Untuk mencari percepatan, masukkan massa (kg) dan resultan gaya (N).');
      if (forces.length !== 1 || !/resultan|gaya\s+neto|licin|tanpa\s+gesekan/.test(s) ||
          /koefisien|bidang miring|sudut|katrol/.test(s)) {
        throw Error('Masukkan satu nilai resultan gaya dan massa. Soal dengan beberapa gaya perlu dihitung resultannya dulu.');
      }
      const m=decimal(mass[1]), f=decimal(forces[0][1]);
      if (!(m>0)) throw Error('Massa harus lebih besar dari 0 kg.');
      return answer('Hukum II Newton. Percepatan = resultan gaya ÷ massa.',
        [`Massa = ${fmt(m)} kg. Resultan gaya = ${fmt(f)} N.`, `a = ${fmt(f)} ÷ ${fmt(m)}`],
        `a = ${fmt(f/m)} m/s²`);
    }
    const math = s.replace(/^(?:cari|hitung|tentukan)\s+(?:nilai\s+x\s+(?:dari\s+)?)?/, '');
    const derivative = math.match(/^turunan\s+(?:dari\s+)?(.+?)\??$/);
    const expression = (derivative ? derivative[1] : math).replace(/\s/g, '').replace(/\?$/, '').replace(/,/g,'.');
    const parse = part => {
      const tokens = part.match(/[+-]?[^+-]+/g);
      if (!tokens || tokens.join('') !== part) throw Error('Periksa kembali penulisan ekspresinya.');
      const values = new Map();
      for (const token of tokens) {
        const match = token.match(/^([+-]?)(\d+(?:\.\d+)?|\.\d+)?(x(?:\^(\d{1,2}))?)?$/);
        if (!match || (!match[2] && !match[3])) throw Error('Format ini belum didukung.');
        const power = match[3] ? Number(match[4] || 1) : 0;
        const coefficient = (match[1] === '-' ? -1 : 1) * Number(match[2] || 1);
        values.set(power, (values.get(power) || 0) + coefficient);
      }
      return values;
    };
    if (derivative) {
      const terms = [...parse(expression)].sort(([a],[b])=>b-a);
      const term = (c,p) => p === 0 ? fmt(c) : (c === 1 ? '' : c === -1 ? '-' : fmt(c)) + 'x' + (p===1 ? '' : '^'+p);
      const result = terms.filter(([p,c])=>p && c).map(([p,c])=>term(p*c,p-1)).join(' + ').replace(/ \+ -/g, ' - ') || '0';
      return answer('Aturan pangkat. Turunan konstanta adalah 0.',
        terms.map(([p,c])=>`${term(c,p)} → ${p ? term(c*p,p-1) : '0'}`), `f′(x) = ${result}`);
    }
    if (expression.includes('=')) {
      const sides = expression.split('=');
      if (sides.length !== 2) throw Error('Gunakan satu tanda sama dengan.');
      const [left,right] = sides.map(parse);
      if ([...left.keys(),...right.keys()].some(p=>p>1)) throw Error('Versi ini mendukung persamaan linear satu variabel.');
      const a=(left.get(1)||0)-(right.get(1)||0), b=(right.get(0)||0)-(left.get(0)||0);
      return answer('Persamaan linear satu variabel.',
        [`Pindahkan suku x ke kiri dan konstanta ke kanan: (${fmt(a)})x = ${fmt(b)}.`,
          a ? `Bagi kedua ruas dengan ${fmt(a)}.` : `Ruas kiri bernilai 0 untuk setiap x.`],
        a ? `x = ${fmt(b/a)}` : b ? 'Tidak ada solusi.' : 'Semua nilai x adalah solusi.');
    }
    throw Error('Coba persamaan 2x + 5 = 17, turunan 3x^2 − 2x, atau soal percepatan dengan massa dan resultan gaya.');
  }
  return {readPhoto, solve};
})();
