// Tatoeba から例文を集めて sentences.json を作るスクリプト（GitHub Actions で実行）
import fs from 'node:fs';

const API = 'https://api.tatoeba.org/v1/sentences';
// index.html の LV と同じ語数の範囲（TOEIC目安 400-500 ... 800-990）
const LV = [
  { sh: '4-8',   sp: '3-6'  },
  { sh: '7-11',  sp: '5-8'  },
  { sh: '9-14',  sp: '7-10' },
  { sh: '12-17', sp: '9-13' },
  { sh: '15-24', sp: '12-18' },
];
const TARGET = 1000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function collect(wordCount) {
  const seen = new Set();
  const out = [];
  let dry = 0;
  for (let n = 0; n < 40 && out.length < TARGET && dry < 4; n++) {
    const url = `${API}?lang=eng&trans:lang=jpn&trans:is_direct=yes&is_unapproved=no&word_count=${wordCount}&sort=random&limit=100`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    const json = await res.json();
    let added = 0;
    for (const s of json.data || []) {
      const t = (s.translations || [])[0];
      if (!t || seen.has(s.text)) continue;
      seen.add(s.text);
      out.push([s.text, t.text]);
      added++;
    }
    dry = added === 0 ? dry + 1 : 0;
    await sleep(700);
  }
  return out.slice(0, TARGET);
}

const result = { updated: new Date().toISOString(), sh: [], sp: [] };
for (const kind of ['sh', 'sp']) {
  for (let i = 0; i < LV.length; i++) {
    const list = await collect(LV[i][kind]);
    console.log(`${kind} level${i} (${LV[i][kind]} words): ${list.length}`);
    result[kind].push(list);
  }
}
fs.writeFileSync('sentences.json', JSON.stringify(result));
console.log('sentences.json written');