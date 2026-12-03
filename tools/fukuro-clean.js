// 袋回しの部屋の掃除：結果から24時間たった部屋（delAt をすぎたもの）と、
// つくってから48時間たっても終わっていない部屋を、消す。DRY=1 なら、見るだけ。
const fs = require('./fsauth.js');
(async () => {
  const dry = process.env.DRY === '1', now = Date.now(), H = 3600 * 1000;
  if (!(await fs.token())) { console.log('鍵がないので、何もしません'); return; }
  const rooms = await fs.list('fukuro', 300);
  let n = 0;
  for (const r of rooms) {
    const old = (r.delAt && now > r.delAt) || (r.doneAt && now > r.doneAt + 24 * H) || (!r.doneAt && now > (r.createdAt || 0) + 48 * H);
    if (!old) continue;
    n++;
    console.log((dry ? '（見るだけ）' : '消します') + ' ' + r.id.slice(0, 6) + '… 状態=' + r.status + ' 人数=' + Object.keys(r.members || {}).length);
    if (!dry) await fs.withRetry(() => fs.del('fukuro/' + r.id), 3, '部屋を消す');
  }
  console.log('部屋 ' + rooms.length + ' のうち、' + n + ' を' + (dry ? '消す対象として見つけました' : '消しました'));
})().catch((e) => { console.error(e); process.exit(1); });
