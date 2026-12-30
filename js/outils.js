/* Espace ASSDCA : outils communs */
(function () {
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoDay(new Date());
const parseD = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return isoDay(d); };
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const court = s => { if (!s) return 'sans date'; const d = parseD(s); return `${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}${Math.abs(d - new Date()) > 180 * 864e5 ? ' ' + d.getFullYear() : ''}`; };
const long = d => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const uid = () => { const a = new Uint8Array(9); crypto.getRandomValues(a); return [...a].map(x => x.toString(36).padStart(2, '0')).join('').slice(0, 14); };
const initiales = n => String(n || '?').split(/[\s-]+/).filter((w, i) => i ? /^[\p{Lu}\d]/u.test(w) : /^[\p{L}\d]/u.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
const clone = o => JSON.parse(JSON.stringify(o));
const taille = n => n > 1e6 ? (n / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' Mo' : Math.max(1, Math.round(n / 1e3)) + ' Ko';
const adresses = s => String(s || '').split(/[;,\n]/).map(x => { const m = /<([^>]+)>/.exec(x); return (m ? m[1] : x).trim(); }).filter(Boolean);
const adresseOk = a => /^[^@\s<>"']+@[^@\s<>"']+\.[a-z]{2,}$/i.test(a);
const texteHtml = t => esc(t).replace(/\n/g, '<br>');
const pluriel = (n, un, des) => n + ' ' + (n > 1 ? des : un);

/* Nettoyage d'un email reçu : aucun script, aucun formulaire, aucune image distante. Le résultat est en plus affiché
   dans un cadre isolé où les scripts sont interdits. */
const INTERDITS = 'script,iframe,frame,frameset,object,embed,applet,form,input,button,select,textarea,link,meta,base,svg,math,audio,video,source,track,template,noscript,dialog';
function nettoie(html, images) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  doc.querySelectorAll(INTERDITS).forEach(n => n.remove());
  let bloquees = 0; const trompeurs = [];
  doc.querySelectorAll('*').forEach(n => {
    for (const a of [...n.attributes]) {
      const k = a.name.toLowerCase();
      if (k.startsWith('on') || ['srcset', 'background', 'formaction', 'action', 'ping', 'target', 'id', 'name', 'poster', 'data', 'longdesc', 'usemap'].includes(k)) n.removeAttribute(a.name);
      if (k === 'style' && /url\s*\(|expression|@import|position\s*:\s*fixed/i.test(a.value)) n.removeAttribute(a.name);
    }
    if (n.tagName === 'STYLE') { if (/url\s*\(|@import/i.test(n.textContent)) n.remove(); }
    if (n.tagName === 'IMG') {
      const s = n.getAttribute('src') || ''; const cid = /^cid:(.+)$/i.exec(s);
      const loc = cid && images && images[cid[1]];
      if (loc) n.setAttribute('src', loc);
      else if (!/^data:image\/(png|jpe?g|gif|webp);/i.test(s)) { if (/^https?:/i.test(s)) bloquees++; n.remove(); }
    }
    if (n.tagName === 'A' || n.tagName === 'AREA') {
      const h = (n.getAttribute('href') || '').trim();
      if (!/^(https?:|mailto:|tel:)/i.test(h)) n.removeAttribute('href');
      else {
        n.setAttribute('target', '_blank'); n.setAttribute('rel', 'noopener noreferrer nofollow');
        const vu = /(?:https?:\/\/|www\.)([a-z0-9.-]+\.[a-z]{2,})/i.exec(n.textContent || '');
        if (vu && /^https?:/i.test(h)) { let reel = ''; try { reel = new URL(h).hostname.toLowerCase(); } catch (e) { /* adresse illisible */ } const a = vu[1].toLowerCase().replace(/^www\./, ''), b = reel.replace(/^www\./, ''); if (a !== b && !b.endsWith('.' + a) && !/safelinks\.protection\.outlook\.com$/.test(b)) trompeurs.push([vu[1], reel]); }
        n.setAttribute('title', h.slice(0, 200));
      }
    }
  });
  const styles = [...doc.querySelectorAll('style')].map(s => s.outerHTML).join('');
  return { html: styles + doc.body.innerHTML, bloquees, trompeurs };
}
const page = corps => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><style>html,body{margin:0;overflow-y:hidden;background:#fff;color:#101828;font:16px/1.6 'Segoe UI',system-ui,sans-serif;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{max-width:100%}pre{white-space:pre-wrap}a{color:#1C1C68}</style></head><body>${corps}</body></html>`;
function monte(hote, corps) {
  const f = document.createElement('iframe');
  f.setAttribute('sandbox', 'allow-same-origin allow-popups allow-popups-to-escape-sandbox'); // jamais allow-scripts
  f.title = 'Contenu du message'; f.srcdoc = page(corps);
  f.onload = () => { try { const d = f.contentDocument; const h = () => { f.style.height = Math.min(12000, Math.ceil(d.body.getBoundingClientRect().height) + 6) + 'px'; }; h(); new ResizeObserver(h).observe(d.body); } catch (e) { f.style.height = '70vh'; } };
  hote.replaceChildren(f);
}
/* Signature : lecture d'un email envoyé, ligne par ligne, jusqu'au message cité */
function lignes(html, images) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html'), out = []; let t = '', h = '';
  doc.querySelectorAll('style,script,head,title').forEach(n => n.remove());
  const pose = () => { const x = t.replace(/[\s\u00a0]+/g, ' ').trim(); if (x) out.push(h ? { t: x, h } : { t: x }); t = ''; h = ''; };
  const BLOC = /^(P|DIV|TD|TR|TABLE|LI|UL|OL|H[1-6]|HR|BLOCKQUOTE|SECTION)$/;
  const va = n => {
    if (n.nodeType === 3) { t += n.nodeValue; return; }
    if (n.nodeType !== 1) return;
    if (n.tagName === 'BR') return pose();
    if (n.tagName === 'IMG') { const c = /^cid:(.+)$/i.exec(n.getAttribute('src') || ''), d = c && images && images[c[1]]; if (d) { pose(); out.push({ i: d, w: Math.min(600, parseInt(n.getAttribute('width') || n.style.width, 10) || 0) }); } return; }
    const b = BLOC.test(n.tagName); if (b) pose();
    if (n.tagName === 'A' && /^https:/i.test(n.getAttribute('href') || '')) h = n.getAttribute('href');
    n.childNodes.forEach(va); if (b) pose();
  };
  va(doc.body); pose();
  const cite = out.findIndex(x => x.t && /^(de|from)\s*:|^-{3,}|a écrit\s*:$/i.test(x.t));
  return cite < 0 ? out : out.slice(0, cite);
}
const pareil = (a, b) => a.i ? a.i === b.i : !b.i && a.t === b.t;
// La signature est ce que deux emails différents ont en commun à la fin
function commun(a, b) { let n = 0; while (n < 14 && n < a.length && n < b.length && pareil(a[a.length - 1 - n], b[b.length - 1 - n])) n++; const s = n ? a.slice(-n) : []; const k = s.findIndex(x => x.i); if (k < 0) return null; const ap = s.slice(k + 1).filter(x => !x.i), l = ap.find(x => x.h); return { avant: s.slice(0, k).map(x => x.t).join('\n'), img: s[k].i, w: s[k].w, apres: ap.filter(x => x !== l).map(x => x.t).join('\n'), lienT: l ? l.t : '', lienU: l ? l.h : '' }; }
const imageOk = s => /^data:image\/(png|jpeg|gif);base64,[A-Za-z0-9+/=]+$/.test(s || '');
function signe(s, src) {
  const u = s.lienU && !window.GUARD.checkUrl(s.lienU, true) ? s.lienU : '';
  return [s.avant ? texteHtml(s.avant) : '', imageOk(s.img) ? `<img src="${esc(src || s.img)}"${s.w ? ` width="${+s.w}"` : ''} alt="Signature" style="max-width:100%;height:auto">` : '', s.apres ? texteHtml(s.apres) : '', s.lienT ? (u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(s.lienT)}</a>` : esc(s.lienT)) : ''].filter(Boolean).join('<br>');
}
// Signature « classique » : logo à gauche, filet bleu, coordonnées en vrai texte. Tableau simple, lisible par toutes les messageries
function carte(formule, gras, lignes2, src) {
  return `${formule ? texteHtml(formule) + '<br><br>' : ''}<table cellspacing="0" cellpadding="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#1B1B33"><tr>${src ? `<td style="padding:0 18px 0 0;vertical-align:middle"><img src="${esc(src)}" width="88" height="88" alt="ASSDCA" style="display:block"></td>` : ''}<td style="padding:2px 0 2px ${src ? 18 : 0}px;vertical-align:middle${src ? ';border-left:2px solid #1C1C68' : ''}"><span style="font-size:17px;font-weight:bold;color:#1C1C68">${esc(gras)}</span>${lignes2.filter(Boolean).map(x => '<br>' + x).join('')}</td></tr></table>`;
}
function classique(s, src) {
  const u = s.lienU && !window.GUARD.checkUrl(s.lienU, true) ? s.lienU : '', L = 'style="color:#1C1C68"', sep = ' &nbsp;|&nbsp; ';
  return carte(s.formule, s.nom, [s.fonction ? `<span style="color:#50506B">${esc(s.fonction)}</span>` : '', (s.tels || '').split(/\s*[/|;]\s*/).filter(Boolean).map(esc).join(sep), [adresseOk(s.email || '') ? `<a href="mailto:${esc(s.email)}" ${L}>${esc(s.email)}</a>` : '', u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" ${L}>${esc(s.lienT || 'Prendre rendez-vous')}</a>` : ''].filter(Boolean).join(sep)], src);
}
const plat = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
window.O = { carte, classique, plat, lignes, commun, signe, imageOk, esc, today, addDays, court, long, uid, initiales, clone, taille, adresses, adresseOk, texteHtml, pluriel, nettoie, monte, parseD, isoDay };
})();

/* Contrôle avant envoi : oublis et fautes de frappe */
window.CONTROLE = (() => {
  const ecart = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i), pp = null; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (pp && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1); } pp = p; p = c; } return p[b.length]; };
  const COURANTS = ['gmail.com', 'outlook.com', 'outlook.fr', 'hotmail.com', 'hotmail.fr', 'live.fr', 'yahoo.fr', 'yahoo.com', 'orange.fr', 'wanadoo.fr', 'free.fr', 'sfr.fr', 'laposte.net', 'bbox.fr', 'icloud.com', 'neuf.fr', 'live.com', 'msn.com', 'me.com', 'gmx.fr', 'gmx.com', 'outlook.be', 'hotmail.be', 'live.be', 'yahoo.be', 'proton.me', 'protonmail.com'];
  const FAUX = { 'gmail.fr': 'gmail.com', 'laposte.fr': 'laposte.net', 'orange.com': 'orange.fr', 'icloud.fr': 'icloud.com', 'wanadoo.com': 'wanadoo.fr', 'assdca.com': 'assdca.fr' };
  // Une adresse déjà connue n'est jamais remise en cause
  const adresse = (a, connues) => {
    a = a.toLowerCase(); if (connues.includes(a)) return ''; const [n, d] = a.split('@'); if (FAUX[d]) return n + '@' + FAUX[d];
    const doms = [...new Set([...COURANTS, ...connues.map(x => x.split('@')[1])])].filter(Boolean);
    if (!doms.includes(d)) { const p = doms.filter(x => x.length > 5 && ecart(d, x) <= (x.length > 9 ? 2 : 1)).sort((x, y) => ecart(d, x) - ecart(d, y))[0]; if (p) return n + '@' + p; }
    return n.length > 5 ? connues.find(x => { const [m, e] = x.split('@'); return e === d && !/\d/.test(m + n) && ecart(m, n) === 1; }) || '' : '';
  };
  const JOINT = /(?<!merci (pour|de) (la|votre|vos|les|cette) )(ci[- ]?joint|pi[eè]ces?[- ]jointes?|en annexe|je (vous |te )?joins(?! (au|par|d[eè]s)\b)|nous (vous )?joignons|vous trouverez (ci-|en pi)|document(s)? joint(s)?|fichier(s)? joint(s)?)/i;
  return { adresse, sansPiece: t => JOINT.test(t), aCompleter: t => (/\{(nom|moi)\}|\[[^\]\n]{2,40}\]|\bX{3,}\b/.exec(t) || [])[0] || '' };
})();

/* Les huit dossiers, qui servent aussi de catégories, et la reprise des anciennes catégories */
window.CLASSEMENT = {
  noms: ['Gouvernance', 'Sécurité civile', 'Solidarité - ESS', 'École et formation', 'Administration - RH', 'Finances et contrats', 'Partenaires et communication', 'Numérique'],
  avant: { 'Bénévoles': 'Administration - RH', 'DPS': 'Sécurité civile', 'Les Solidaires': 'Solidarité - ESS', 'Cadets': 'École et formation', 'Partenaires et mairies': 'Partenaires et communication', 'Presse': 'Partenaires et communication', 'Administratif': 'Finances et contrats' },
  // Les catégories d'une personne qui a son propre classement ne sont jamais renommées
  actif: false,
  neuf: l => window.CLASSEMENT.actif ? [...new Set((l || []).map(c => window.CLASSEMENT.avant[c] || c))] : [...(l || [])]
};

/* Hauteur réellement visible. Sur certains Android, l'application installée reçoit une hauteur qui oublie
   la barre d'état : le menu du bas se retrouve alors hors de l'écran. */
(function () {
'use strict';
const R = document.documentElement, V = window.visualViewport;
const installee = () => /Android/i.test(navigator.userAgent) && matchMedia('(display-mode: standalone)').matches;
function mesure() {
  const w = window.innerHeight; let h = Math.min(w, R.clientHeight || w);
  if (V && Math.abs(V.scale - 1) < .01 && w - V.height > 0 && w - V.height < 120) h = Math.min(h, V.height);
  // Une fenêtre installée perd toujours la barre d'état et celle des gestes : si presque rien ne manque, la mesure est fausse.
  if (installee() && Math.abs(window.innerWidth - screen.width) < 2 && screen.height - h < 40) h = screen.height - 40 - 50;
  R.style.setProperty('--haut', Math.floor(h) + 'px'); R.style.setProperty('--sous', Math.max(0, Math.ceil(w - h)) + 'px');
}
mesure(); addEventListener('resize', mesure); addEventListener('orientationchange', mesure); addEventListener('pageshow', mesure);
if (V) V.addEventListener('resize', mesure);
document.addEventListener('visibilitychange', () => { if (!document.hidden) mesure(); });
[150, 600, 1500].forEach(t => setTimeout(mesure, t));
})();
