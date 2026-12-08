// 裾野だより（お知らせ）を1件のせる。KIND・TITLE・BODY・URL を受けとる。DRY=1 なら、見るだけ。
const fs = require('./fsauth.js');
(async () => {
  const title = String(process.env.TITLE || '').trim(); if (!title) throw new Error('見出しがありません');
  const at = Date.now(), o = { kind: process.env.KIND || 'お知らせ', title: title.slice(0, 80), body: String(process.env.BODY || '').trim().slice(0, 400), url: String(process.env.URL || '').trim(), at: at, by: 'unei' };
  console.log(JSON.stringify(o));
  if (process.env.DRY === '1') { console.log('見るだけで、おわり'); return; }
  if (!(await fs.token())) throw new Error('鍵がありません');
  await fs.withRetry(() => fs.patch('news/n' + at, o), 3, 'お知らせをのせる');
  console.log('のせました news/n' + at);
})().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
