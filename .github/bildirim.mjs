// Ayın son günü 23.58'de (Türkiye) ligdeki izinli telefonlara "liderler açıklanıyor" bildirimi gönderir.
// Bildirimin yazısı sw.js içindedir; buradan yalnız boş bir uyarı gider. Paket kullanılmaz, yalnız Node.
import { webcrypto as wc } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const KOK = 'https://firestore.googleapis.com/v1/projects/game-de-kadas/databases/(default)/documents/bildirim';
const ANAHTAR = 'AIzaSyAe6c2fjTVy7f4jXItfHIMHcWFE3HY2HlY', SITE = 'https://burritosdekadas.github.io/oyun/';
const TR = 108e5, DK = 6e4, kim = (process.env.KIM || '').trim(), kuru = process.env.KURU === '1';
const b64 = b => Buffer.from(b).toString('base64url');

export function hedef(simdi) { // bu ayın son günü 23.58; gece 00.00-00.30 arası hâlâ biten ay sayılır
  const t = new Date(simdi + TR - 30 * DK);
  return Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 1) - TR - 2 * DK;
}
export async function coz(d, ozel) { // parça parça RSA-OAEP
  const p = []; for (const x of d.split('.')) p.push(Buffer.from(await wc.subtle.decrypt({ name: 'RSA-OAEP' }, ozel, Buffer.from(x, 'base64url'))));
  return Buffer.concat(p).toString();
}
export async function vapid(adres, jwk) {
  const k = await wc.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const g = b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64(JSON.stringify({ aud: new URL(adres).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: SITE }));
  const i = await wc.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, Buffer.from(g));
  const pub = Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, 'base64url'), Buffer.from(jwk.y, 'base64url')]);
  return `vapid t=${g}.${b64(i)}, k=${b64(pub)}`;
}
// yalnız tarayıcıların kendi bildirim sunucuları
export const guvenli = a => { try { const u = new URL(a); return u.protocol === 'https:' && /(^|\.)(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/.test(u.hostname) } catch { return false } };

async function calis() {
  const h = hedef(Date.now()), kalan = h - Date.now();
  if (!kim) {
    if (h < Date.UTC(2027, 0, 15)) return console.log('İlk dönem 31 Ocak 2027 gecesi bitiyor, Aralık sonunda bildirim yok.');
    if (kalan > 5 * 60 * DK) return console.log('Bugün ayın son günü değil.');
    if (process.env.GONDERILDI === 'true') return console.log('Bu ay zaten gönderildi.');
  }
  if (!process.env.BILDIRIM_ANAHTARI) throw new Error('BILDIRIM_ANAHTARI gizli değeri eklenmemiş.');
  const { v, r } = JSON.parse(process.env.BILDIRIM_ANAHTARI);
  const ozel = await wc.subtle.importKey('jwk', r, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt']);
  if (!kim && kalan > 0) { console.log(Math.round(kalan / DK) + ' dakika bekleniyor'); await new Promise(z => setTimeout(z, kalan)); }
  const l = []; let s = '';
  do {
    const q = await fetch(`${KOK}?pageSize=300&key=${ANAHTAR}${s && '&pageToken=' + encodeURIComponent(s)}`); if (!q.ok) throw new Error('Liste okunamadı: ' + q.status);
    const j = await q.json(); l.push(...(j.documents || [])); s = j.nextPageToken || '';
  } while (s);
  const adresler = new Set();
  for (const x of l) { if (kim && x.name.split('/').pop() !== kim) continue; try { const a = await coz(x.fields.d.stringValue, ozel); if (guvenli(a)) adresler.add(a); } catch { } }
  console.log(adresler.size + ' telefon'); const son = {};
  const sira = [...adresler], isci = async () => { for (let a; a = sira.pop();) { let k = 'hata'; try { if (kuru) k = 'kuru'; else k = (await fetch(a, { method: 'POST', headers: { authorization: await vapid(a, v), ttl: '1800', urgency: 'high' } })).status; } catch { } son[k] = (son[k] || 0) + 1; } };
  await Promise.all(Array.from({ length: 20 }, isci)); console.log('Sonuç', son);
  if (!kim && process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'bitti=1\n');
}
if (process.env.GITHUB_ACTIONS || process.env.CALIS) await calis();
