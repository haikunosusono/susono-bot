// Firebase Authentication の「匿名」ログイン（袋回しの「登録なしで入る」）を、有効にする／いまの状態を見る。
// ON=1 で有効にする。ON が空なら、見るだけ。サービスアカウント（SA_JSON）で動く。
const crypto = require('crypto');
const PROJECT = process.env.FB_PROJECT || 'haikunosusono';
async function token() {
  const sa = JSON.parse(process.env.SA_JSON || '{}'); if (!sa.private_key) throw new Error('鍵がありません');
  const now = Math.floor(Date.now() / 1000), b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const head = b64({ alg: 'RS256', typ: 'JWT' }), body = b64({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/cloud-platform', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 600 });
  const sig = crypto.createSign('RSA-SHA256').update(head + '.' + body).sign(sa.private_key, 'base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + head + '.' + body + '.' + sig });
  const j = await r.json(); if (!j.access_token) throw new Error('トークンが取れません: ' + JSON.stringify(j).slice(0, 200)); return j.access_token;
}
(async () => {
  const t = await token(), H = { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', 'X-Goog-User-Project': PROJECT };
  const url = 'https://identitytoolkit.googleapis.com/admin/v2/projects/' + PROJECT + '/config';
  let r = await fetch(url, { headers: H }), j = await r.json();
  if (!r.ok) throw new Error('読めません ' + r.status + ' ' + JSON.stringify(j).slice(0, 300));
  const show = (c) => console.log('匿名: ' + !!(c.signIn && c.signIn.anonymous && c.signIn.anonymous.enabled) + ' ／ メール: ' + !!(c.signIn && c.signIn.email && c.signIn.email.enabled));
  show(j);
  if (process.env.ON !== '1') { console.log('見るだけで、おわり'); return; }
  r = await fetch(url + '?updateMask=signIn.anonymous.enabled', { method: 'PATCH', headers: H, body: JSON.stringify({ signIn: { anonymous: { enabled: true } } }) }); j = await r.json();
  if (!r.ok) throw new Error('変えられません ' + r.status + ' ' + JSON.stringify(j).slice(0, 300));
  console.log('有効にしました'); show(j);
})().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
