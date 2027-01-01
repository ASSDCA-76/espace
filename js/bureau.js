/* Espace ASSDCA : recherche unique, qui attend quoi, notes, réunions, décisions, échéances, fil par personne avec Teams */
(function () {
'use strict';
const { esc, today, addDays, court, long, uid, initiales, clone, adresseOk, texteHtml, pluriel, plat } = window.O;
// Échéances suivies ici : ce que le conseil engage. Les véhicules et le matériel relèvent de la sécurité civile et sont dans Zeus
const TYPES = ['Convention', 'Agrément'], VEHIC = 'Véhicule et matériel';
const suivie = e => e.type !== VEHIC;
// Au tri, sont cochés d'avance : les véhicules, et les assurances qui ne parlent pas d'un local ou de l'association
const aRetirer = e => !suivie(e) || (e.type === 'Assurance' && !/local|locaux|boutique|batiment|responsabilite|association/.test(plat(e.titre)));
const INST = ['Conseil d\'administration', 'Bureau', 'Assemblée générale', 'Réunion d\'équipe', 'Partenaires', 'Autre'];
const RAPPEL = [['30', '1 mois avant'], ['60', '2 mois avant'], ['90', '3 mois avant'], ['180', '6 mois avant']];
const VIDE = () => ({ version: 1, reunions: [], decisions: [], echeances: [], subventions: [], historique: [] });

window.BUREAU = function (c) {
const { S, K, CFG, DEMO, ic, tag, chips, dit, erreur, garde, fais, rend, va, fenetre, champ, val, err, fin2, demandeOui } = c;
const G = window.GUARD, brou = {};
Object.assign(S, { cleFb: null, bu: null, buT: null, etatB: '', gq: '', gr: null, gc: false, pq: '', fil: {}, teams: null, etatT: '', tmsg: {} });
const peut = () => c.admin() || !!(S.pers && S.pers.bureau);
const jours = d => Math.round((new Date(d + 'T12:00') - new Date(today() + 'T12:00')) / 864e5);
const sain = (...l) => { for (const t of l) { const g = G.checkString(t); if (g) throw { msg: 'Texte refusé par la sécurité : ' + g + '.' }; } };
const contient = (q, ...l) => { const t = plat(l.filter(Boolean).join(' ')); return plat(q).split(/\s+/).filter(Boolean).every(x => t.includes(x)); };
const pj = t => (t || '').length > 90 ? t.slice(0, 90) + '…' : t || '';

/* ---------- Données communes : réunions, décisions, échéances ---------- */
async function lit() {
  if (!peut()) { S.bu = null; return; }
  try { const r = await K.lisBureau(); S.bu = Object.assign(VIDE(), r.data); S.buT = r.etag; S.etatB = 'ok'; await litCle(); }
  catch (e) { S.bu = null; S.etatB = e.code === 403 ? 'Le partage du fichier des réunions n\'est pas encore fait pour vous. Demandez à un administrateur de fermer puis rouvrir votre accès « Réunions et échéances ».' : erreur(e); }
  rend();
}
/* Clés Facebook et Instagram du relais : la date vient du fichier du relais, elle se remet donc à jour seule à chaque nouvelle clé */
const JCLE = 21;
async function litCle() {
  S.cleFb = null; if (!c.admin() || !K.lisRelais) return;
  try {
    const r = (await K.lisRelais()).data; if (!r) return;
    const perdues = Object.values(r.etat || {}).filter(x => x && x.err === 'cle').length, f = new Date(r.fin || '');
    if (perdues) S.cleFb = { date: today(), perdues }; else if (!isNaN(f)) S.cleFb = { date: f.toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }), perdues: 0 };
  } catch (e) { /* fichier du relais absent ou non partagé : pas de rappel */ }
}
const cleE = () => S.cleFb ? [{ id: 'k-fb', type: 'Clé d\'accès', titre: S.cleFb.perdues ? 'Clés Facebook coupées : à refaire' : 'Renouveler les clés Facebook et Instagram', date: S.cleFb.date, rappel: String(JCLE), resp: S.moi.email }] : [];
const CLE1 = 'me/accounts?limit=100&fields=name,access_token,instagram_business_account';
function formCle() {
  const k = S.cleFb; if (!k) return; const bt = (n, u) => lien(n, u, 'b1'), et = (t, h) => `<li><b>${t}</b>${h}</li>`;
  const d = fenetre(`<h2>${k.perdues ? 'Refaire les clés Facebook' : 'Renouveler les clés Facebook'}</h2>
  <p>${k.perdues ? `Facebook a coupé l'accès à ${pluriel(k.perdues, 'compte', 'comptes')}. Les chiffres ne se mettent plus à jour dans Communication.` : `À faire avant le <b>${date(k.date)}</b>. Après cette date, les publications et les chiffres n'arrivent plus dans Communication. Vos Pages, elles, continuent normalement.`}</p>
  <p class="mut">Cinq étapes, avec votre compte Facebook. N'envoyez jamais ces clés à personne, même en capture.</p>
  <ol class="etapes cle5">
  ${et('Créer une nouvelle clé', `<p>Ouvrez l'explorateur de Meta. Vérifiez que l'application est « Communication ASSDCA » et que ces autorisations sont dans la liste : <b>pages_show_list</b>, <b>pages_read_engagement</b>, <b>read_insights</b>, <b>instagram_basic</b>, <b>instagram_manage_insights</b>, <b>business_management</b>, <b>pages_manage_posts</b> et <b>instagram_content_publish</b>. Ajoutez celles qui manquent. Touchez <b>Generate Access Token</b>, puis validez dans la fenêtre Facebook.</p>${bt('Ouvrir l\'explorateur', 'https://developers.facebook.com/tools/explorer')}`)}
  ${et('Vérifier sa durée', '<p>Touchez le petit <b>i</b> bleu à gauche de la clé, puis ouvrez-la dans l\'outil de token. Si « Expiration » indique <b>Jamais</b>, passez à la suite. Sinon, touchez <b>Prolonger le token d\'accès</b> tout en bas, copiez la nouvelle clé et collez-la dans l\'explorateur, à la place de l\'ancienne.</p>')}
  ${et('Afficher les clés des Pages', `<p>Dans la barre du haut de l'explorateur, remplacez le texte par cette ligne, puis touchez <b>Envoyer</b>. Copiez ensuite toute la réponse : appui long, Tout sélectionner, Copier.</p><p class="lcle">${esc(CLE1)}</p><button type="button" class="b1" id="kc">Copier la ligne</button>`)}
  ${et('La ranger dans GitHub', `<p>Collez la réponse dans la grande case <b>Secret</b>, puis touchez <b>Mettre à jour le secret</b>.</p>${bt('Ouvrir la case des clés', 'https://github.com/ASSDCA-76/relais-communication/settings/secrets/actions/META_PAGES')}`)}
  ${et('Lancer le relais', `<p>Touchez <b>Exécuter le workflow</b>, puis le bouton vert du même nom. Une coche verte apparaît au bout de quelques minutes : c'est fini.</p>${bt('Ouvrir le relais', 'https://github.com/ASSDCA-76/relais-communication/actions/workflows/relais.yml')}`)}
  </ol><p class="mut">Rien à noter ici : la prochaine date se met à jour toute seule après la dernière étape.</p><div class="wrap fin"><button type="button" class="b2" data-x>Fermer</button></div>`, { large: 1 });
  d.querySelector('#kc').onclick = async () => { try { await navigator.clipboard.writeText(CLE1); dit('Ligne copiée.'); } catch (e) { dit('La copie n\'est pas possible ici. Sélectionnez la ligne à la main.', { mal: 1 }); } };
}
async function change(fn, action, o) {
  if (!S.bu) throw { msg: 'Les réunions et échéances ne sont pas ouvertes.' };
  for (let i = 0; i < 4; i++) {
    const d = clone(S.bu); fn(d);
    d.historique = [{ q: new Date().toISOString(), par: S.moi.nom, action }, ...(d.historique || [])].slice(0, 300);
    garde(S.bu, d, o);
    try { S.buT = await K.ecrisBureau(d, S.buT); S.bu = d; return; }
    catch (e) { if (e.code !== 412) throw e; const r = await K.lisBureau(); S.bu = Object.assign(VIDE(), r.data); S.buT = r.etag; }
  }
  throw { msg: 'Le fichier des réunions est très sollicité. Réessayez dans un instant.' };
}
const reunion = id => S.bu && S.bu.reunions.find(r => r.id === id);
const surReunion = (id, fn, action) => change(d => { const r = d.reunions.find(x => x.id === id); if (!r) throw { msg: 'Cette réunion n\'existe plus.' }; fn(r, d); }, action);
// Prochaine date utile d'une subvention : dépôt, puis bilan à rendre
const suiteS = s => s.statut === 'prep' && s.limite ? { titre: 'Subvention à déposer : ' + s.financeur, date: s.limite } : s.statut === 'accordee' && s.bilan ? { titre: 'Bilan à rendre : ' + s.financeur, date: s.bilan } : null;
const dates = () => S.bu ? [...cleE(), ...S.bu.echeances.filter(suivie), ...S.bu.subventions.map(s => { const x = suiteS(s); return x && Object.assign(x, { id: 's-' + s.id, type: 'Subvention', rappel: '45', resp: s.resp }); }).filter(Boolean)].filter(e => !e.clos) : [];
const alertes = () => S.bu ? dates().filter(e => jours(e.date) <= +(e.rappel || 60)).sort((a, b) => a.date < b.date ? -1 : 1) : [];
const etatE = e => { const j = jours(e.date); return e.clos ? tag('Close', 'gry') : j < 0 ? tag('Dépassée', 'red') : j <= 15 ? tag(j ? 'Dans ' + pluriel(j, 'jour', 'jours') : 'Aujourd\'hui', 'red') : j <= +(e.rappel || 60) ? tag('Dans ' + pluriel(j, 'jour', 'jours'), 'org') : tag(date(e.date), 'gry'); };
const date = d => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

/* ---------- Notes et engagements personnels : rangés dans la boîte de la personne ---------- */
const perso = k => ((S.suivi.moi || {})[k] || {}).l || [];
async function changePerso(k, fn) {
  if (S.etat.moi !== 'ok') throw { msg: 'Votre boîte n\'est pas encore ouverte. Autorisez d\'abord vos emails.' };
  const f = await K.ecrisSuivi(c.MOI, k, x => { x.l = x.l || []; fn(x.l); x.l = x.l.slice(0, 200); }); (S.suivi.moi = S.suivi.moi || {})[k] = f;
}
const oteNote = id => changePerso('notes', l => { const i = l.findIndex(x => x.id === id); if (i >= 0) l.splice(i, 1); });
async function note(t) { t = t.trim(); if (!t) return false; sain(t); await changePerso('notes', l => l.unshift({ id: uid(), t: t.slice(0, 2000), le: new Date().toISOString() })); dit('Noté.'); return true; }
const NOTE = '<form data-bf="note" class="noter"><label class="sr" for="nv">Noter vite</label><input id="nv" maxlength="2000" autocomplete="off" placeholder="Noter vite, puis Entrée" data-bi="nv" value="{v}"><button type="submit" class="b2">Noter</button></form>';
function vNotes() {
  const l = perso('notes');
  return `<section class="card pad" id="notes"><h2>Mes notes</h2>${NOTE.replace('{v}', () => esc(brou.nv || ''))}${l.slice(0, 12).map(n => `<div class="note nt"><span>${texteHtml(n.t)}</span><span class="wrap"><button type="button" class="b2 pt" data-a="noteTache" data-v="${n.id}">Tâche</button><button type="button" class="b2 pt" data-a="noteMail" data-v="${n.id}">Email</button><button type="button" class="b2 pt" data-a="noteAttente" data-v="${n.id}">Attente</button><button type="button" class="b2 pt" data-a="noteOte" data-v="${n.id}">Effacer</button></span></div>`).join('')}${l.length > 12 ? `<p class="mut">Et ${l.length - 12} de plus dans la recherche.</p>` : ''}<p class="mut">Visibles par vous seul.</p></section>`;
}

/* ---------- Ma journée ---------- */
function pourJour() {
  const it = [];
  alertes().filter(e => !e.resp || e.resp === S.moi.email).forEach(e => it.push({ k: 'ech', i: 'reunions', c: 'org', t: e.titre, s: 'Échéance, ' + e.type, e: etatE(e), g: jours(e.date) < 0 ? 0 : jours(e.date) <= 15 ? 1 : 2, a: 'ech', v: e.id }));
  if (S.bu) S.bu.reunions.filter(r => r.statut !== 'close' && r.date >= today() && r.date <= addDays(today(), 7)).forEach(r => it.push({ k: 'ech', i: 'reunions', c: 'blu', t: r.titre, s: 'Réunion à préparer, ' + r.inst, e: tag(r.date === today() ? 'Aujourd\'hui' : court(r.date), r.date === today() ? 'org' : 'gry'), g: r.date === today() ? 1 : 2, a: 'reunion', v: r.id }));
  perso('engagements').filter(e => !e.fait && e.avant && e.avant <= addDays(today(), 3)).forEach(e => it.push({ k: 'ech', i: 'attentes', c: 'blu', t: e.quoi, s: e.sens === 'dois' ? 'Vous le devez à ' + e.qui : e.qui + ' vous le doit', e: tag(e.avant < today() ? 'En retard' : e.avant === today() ? 'Aujourd\'hui' : court(e.avant), e.avant < today() ? 'red' : 'org'), g: e.avant < today() ? 0 : e.avant === today() ? 1 : 2, a: 'va', v: 'attentes' }));
  return it;
}

/* ---------- Qui attend quoi ---------- */
const persProj = id => ((S.ann || {}).personnes || []).find(x => x.id === id) || {};
const internes = () => new Set([S.moi.email, ...c.boites().map(b => b.adresse).filter(Boolean)]);
function attentes() {
  const dois = [], doit = [], l = [...new Map([...c.tous(), ...c.anciens(), ...c.tous('sentitems')].map(m => [c.cleBox(m), m])).values()], cb = m => c.cleBox(m);
  (S.proj || []).forEach(p => (p.data.taches || []).forEach(t => {
    if (t.statut === 'termine') return; const f = c.fin(t), base = { quoi: t.titre, ou: 'Tâche, ' + p.data.nom, avant: f, a: 'projet', v: p.key }, pil = p.data.piloteId;
    if (t.statut === 'avalider') { if (pil === S.projMoi) dois.push(Object.assign(base, { qui: persProj(t.respId).nom || 'L\'équipe', ou: 'Tâche à valider, ' + p.data.nom })); else if (t.respId === S.projMoi) doit.push(Object.assign(base, { qui: persProj(pil).nom || 'Le pilote', email: persProj(pil).email, ou: 'Validation, ' + p.data.nom })); return; }
    if (t.respId === S.projMoi) dois.push(Object.assign(base, { qui: pil && pil !== S.projMoi ? persProj(pil).nom : 'Projet ' + p.data.nom }));
    else if (t.respId && pil === S.projMoi) doit.push(Object.assign(base, { qui: persProj(t.respId).nom || 'Non attribuée', email: persProj(t.respId).email }));
  }));
  l.forEach(m => {
    const x = m.f.conf, b = { quoi: m.sujet, a: 'msg', v: cb(m) };
    if (x && x.a === S.moi.email && m.st !== 'traite') return dois.push(Object.assign(b, { qui: x.nom, ou: 'Email confié, ' + m.boite, avant: x.avant || '' }));
    if (x && x.par === S.moi.email && !x.fait) return doit.push(Object.assign(b, { qui: c.nomDe(x.a), email: x.a, ou: 'Email confié, ' + m.boite, avant: x.avant || '' }));
    if (m.resp && m.resp !== S.moi.email) return;
    if (m.dossier === 'sentitems') {
      // Une question envoyée depuis plus de 3 jours, restée sans suite dans la conversation
      const j = m.date.slice(0, 10), a = m.a.filter(y => y.email && !internes().has(y.email))[0];
      if (m.box === 'moi' && m.f.st !== 'traite' && a && j <= addDays(today(), -3) && j >= addDays(today(), -45) && m.apercu.includes('?') && !l.some(y => y.conv === m.conv && y.date > m.date)) doit.push(Object.assign(b, { qui: a.nom || a.email, email: a.email, ou: 'Votre question du ' + court(m.date) + ', sans réponse', avant: '', sq: 1 }));
      return;
    }
    if (m.st === 'attente' && l.some(y => y.conv && y.conv === m.conv && y.dossier === 'inbox' && y.date > m.date)) return; // la réponse est arrivée
    if (m.st === 'attente') doit.push(Object.assign(b, { qui: m.qui, email: m.de.email, ou: 'Email en attente, ' + m.boite, avant: m.f.rel || '' }));
    else if (m.st === 'atraiter' && (m.tard || m.urgent)) dois.push(Object.assign(b, { qui: m.qui, ou: 'Réponse à un email, ' + m.boite, avant: '', vieux: m.date.slice(0, 10) }));
  });
  if (S.com) S.com.publications.filter(p => p.statut === 'valid').forEach(p => { const b = { quoi: p.titre, ou: 'Publication à approuver', avant: p.date || '', a: 'pub', v: p.id }; if (c.peutApprouver(p)) dois.push(Object.assign(b, { qui: p.creePar || 'Communication' })); else if (p.redacteur === S.comMoi.id) { const q = c.approbs(p).map(i => S.com.personnes.find(x => x.id === i)).filter(Boolean)[0]; doit.push(Object.assign(b, { qui: q ? q.nom : 'Communication', email: q && q.email })); } });
  perso('engagements').filter(e => !e.fait).forEach(e => (e.sens === 'dois' ? dois : doit).push({ id: e.id, qui: e.qui, email: e.email, quoi: e.quoi, ou: e.conv ? 'Votre email du ' + court(e.env.slice(0, 10)) + ', sans réponse' : 'Noté le ' + court(e.le), avant: e.avant || '' }));
  c.valids().forEach(v => { if (v.etat === 'demande' && v.a === S.moi.email) dois.push({ qui: v.parNom, quoi: v.sujet, ou: 'Email à valider', avant: '', a: 'valid', v: v.k }); else if (v.par === S.moi.email && v.etat === 'demande') doit.push({ qui: v.aNom, email: v.a, quoi: v.sujet, ou: 'Validation d\'un email', avant: '', a: 'valid', v: v.k }); });
  const tri = (a, b) => (a.avant || a.vieux || '9') < (b.avant || b.vieux || '9') ? -1 : 1;
  return { dois: dois.sort(tri), doit: doit.sort(tri) };
}
function vAttentes() {
  const { dois, doit } = attentes(), q = S.arg === 'doit' ? 'doit' : S.arg === 'dois' ? 'dois' : '';
  const e = x => x.avant ? tag(x.avant < today() ? 'En retard' : x.avant === today() ? 'Aujourd\'hui' : court(x.avant), x.avant < today() ? 'red' : x.avant === today() ? 'org' : 'gry') : '';
  const lg = (x, s) => `<div class="at"><button type="button" class="g" data-a="${x.a || 'eng'}" data-v="${esc(x.v || x.id)}"><b>${esc(x.quoi)}</b><span class="mut">${esc(x.ou)}</span></button>${e(x)}<span class="wrap">${s === 'doit' && adresseOk(x.email || '') ? `<button type="button" class="b2 pt" data-a="relance" data-v="${esc(x.email)}" data-q="${esc(x.quoi)}">Relancer</button>` : ''}${x.sq ? `<button type="button" class="b2 pt" data-a="sansAttente" data-v="${esc(x.v)}">Pas d'attente</button>` : ''}${x.id ? `<button type="button" class="b2 pt" data-a="engFait" data-v="${x.id}">C'est fait</button>` : ''}</span></div>`;
  const bloc = (l, s) => { const par = new Map(); l.forEach(x => par.set(x.qui, [...(par.get(x.qui) || []), x])); return [...par].map(([n, xs]) => `<h3 class="gt">${esc(n)}</h3>${xs.map(x => lg(x, s)).join('')}`).join('') || `<p class="mut vide">${S.charge ? 'Lecture en cours…' : s === 'dois' ? 'Vous ne devez rien à personne.' : 'Personne ne vous doit rien.'}</p>`; };
  return `<header class="tete"><div><h1>Qui attend quoi</h1><p class="mut">Réuni depuis vos emails, vos projets et vos notes. Vous seul voyez cette page.</p></div><button type="button" class="b1" data-a="eng">${ic('plus', 18)}Ajouter</button></header>
  <div class="moit"><section class="card"><div class="ch"><h2>Vous devez (${dois.length})</h2></div>${bloc(dois, 'dois')}</section><section class="card"><div class="ch"><h2>On vous doit (${doit.length})</h2></div>${bloc(doit, 'doit')}</section></div>`;
}
function formEng(id, o = {}) {
  const e0 = perso('engagements').find(x => x.id === id) || Object.assign({ sens: 'doit', qui: '', email: '', quoi: '', avant: '' }, o);
  const d = fenetre(`<h2>${e0.id ? 'Modifier' : 'Ajouter une attente'}</h2>${champ('es1', 'Qui doit quelque chose', e0.sens, { o: [['doit', 'Quelqu\'un me le doit'], ['dois', 'Je le dois à quelqu\'un']] })}${champ('es2', 'Personne', e0.qui, { max: 120 })}${champ('es3', 'Quoi', e0.quoi, { t: 'texte', n: 2, max: 500 })}${champ('es4', 'Pour le (facultatif)', e0.avant, { t: 'date' })}${champ('es5', 'Son adresse email, pour relancer (facultatif)', e0.email || '', { t: 'email' })}<p class="mut">Visible par vous seul.</p>${fin2('Enregistrer')}`, { ok: async () => {
    const x = { sens: val(d, 'es1'), qui: val(d, 'es2'), quoi: val(d, 'es3'), avant: val(d, 'es4'), email: val(d, 'es5').toLowerCase() }; if (!x.qui || !x.quoi) return err(d, 'Indiquez la personne et ce qui est attendu.'); if (x.email && !adresseOk(x.email)) return err(d, 'Vérifiez l\'adresse email.'); sain(x.qui, x.quoi);
    await changePerso('engagements', l => { const y = l.find(z => z.id === e0.id); if (y) Object.assign(y, x); else l.unshift(Object.assign({ id: uid(), le: today() }, x)); }); if (o.ap) await o.ap(); dit('Enregistré.');
  } });
}

/* ---------- Réunions, décisions, échéances ---------- */
function vReunions() {
  if (!S.bu) return `<h1>Réunions et échéances</h1><p class="mut vide">${esc(S.etatB && S.etatB !== 'ok' ? S.etatB : 'Lecture en cours…')}</p>`;
  if (S.arg.startsWith('r-')) return vReunion(S.arg.slice(2));
  const o = ['decisions', 'echeances', 'subventions'].includes(S.arg) ? S.arg : 'liste', na = alertes().length;
  const B = { liste: ['reunionNew', 'Nouvelle réunion'], decisions: ['decision', 'Ajouter une décision'], echeances: ['ech', 'Ajouter une échéance'], subventions: ['sub', 'Ajouter une demande'] }[o];
  const T = { liste: 'Réunions', decisions: 'Décisions', echeances: 'Échéances', subventions: 'Subventions' }[o];
  return `<header class="tete"><div><h1>${T}</h1><p class="mut">${o === 'echeances' && na ? pluriel(na, 'échéance à surveiller', 'échéances à surveiller') + '. ' : ''}${o === 'echeances' ? 'Conventions engagées par le conseil et agréments à renouveler.' : 'Partagé avec les personnes à qui cet écran est ouvert.'}</p></div><button type="button" class="b1" data-a="${B[0]}" data-v="">${ic('plus', 18)}${B[1]}</button></header>
  ${{ liste: vListeR, decisions: vDecisions, echeances: vEcheances, subventions: vSubventions }[o]()}`;
}
/* ---------- Subventions ---------- */
const STS = { prep: ['À déposer', 'org'], deposee: ['Déposée', 'blu'], accordee: ['Accordée', 'grn'], refusee: ['Refusée', 'gry'], soldee: ['Soldée', 'gry'] };
const PIECES = ['Formulaire de demande', 'Statuts', 'Liste des dirigeants', 'Budget prévisionnel', 'Comptes du dernier exercice', 'Rapport d\'activité', 'RIB'];
const euro = n => (+n || 0).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' €';
const nombre = t => { const n = +String(t).replace(/[\s\u202f\u00a0€]/g, '').replace(',', '.'); return t === '' ? 0 : isNaN(n) || n < 0 ? null : n; };
function vSubventions() {
  const ord = { prep: 0, accordee: 1, deposee: 2, soldee: 3, refusee: 4 }, l = S.bu.subventions.slice().sort((a, b) => ord[a.statut] - ord[b.statut] || ((suiteS(a) || {}).date || '9').localeCompare((suiteS(b) || {}).date || '9')), an = today().slice(0, 4), som = (k, t) => l.filter(t).reduce((n, x) => n + (+x[k] || 0), 0);
  const act = x => ['accordee', 'soldee'].includes(x.statut);
  return `${l.length ? `<section class="card pad chs"><div class="chiffres"><div><b>${euro(som('demande', x => x.statut === 'deposee'))}</b><span class="mut">en attente de réponse</span></div><div><b>${euro(som('accorde', act))}</b><span class="mut">accordés au total</span></div><div><b>${euro(l.filter(x => x.statut === 'accordee').reduce((n, x) => n + Math.max(0, (+x.accorde || 0) - (+x.depense || 0)), 0))}</b><span class="mut">restant à dépenser</span></div></div></section>` : ''}
  <section class="card">${l.map(x => { const n = suiteS(x), p = x.pieces || [], f = p.filter(y => y.ok).length; return `<button type="button" class="li" data-a="sub" data-v="${x.id}"><span class="g"><b>${esc(x.financeur)}</b><span class="mut">${esc(x.objet || 'Sans objet')}${x.demande ? ', ' + euro(act(x) ? x.accorde : x.demande) : ''}${x.statut === 'prep' && p.length ? `. Pièces : ${f} sur ${p.length}` : ''}${x.statut === 'accordee' && +x.accorde ? `. Dépensé : ${euro(x.depense)}` : ''}</span></span><span class="wrap">${tag(...STS[x.statut])}${n ? etatE({ date: n.date, rappel: 45 }) : ''}</span></button>`; }).join('') || '<p class="mut vide">Ajoutez vos demandes en cours. L\'Espace vous prévient avant la date de dépôt et avant le bilan à rendre.</p>'}</section>`;
}
function formSub(id) {
  const e = S.bu.subventions.find(x => x.id === id) || { financeur: '', objet: '', statut: 'prep', demande: '', accorde: '', depense: '', limite: '', bilan: '', resp: S.moi.email, lien: '', note: '', pieces: PIECES.map(t => ({ t, ok: false })) }, p = e.pieces || [];
  const m = v => v === '' || v == null ? '' : String(v).replace('.', ',');
  const d = fenetre(`<h2>${id ? 'Subvention' : 'Nouvelle demande'}</h2>${champ('s1', 'Financeur', e.financeur, { max: 160, ph: 'Ville, Département, FDVA…' })}${champ('s2', 'Objet', e.objet, { max: 200, ph: 'Achat de matériel de secours' })}${champ('s3', 'Où en est-on', e.statut, { o: Object.entries(STS).map(([k, v]) => [k, v[0]]) })}<div class="deuxs"><div>${champ('s4', 'Montant demandé', m(e.demande), { max: 14 })}</div><div>${champ('s5', 'Montant accordé', m(e.accorde), { max: 14 })}</div><div>${champ('s6', 'Date limite de dépôt', e.limite, { t: 'date' })}</div><div>${champ('s7', 'Bilan à rendre le', e.bilan, { t: 'date' })}</div></div>${champ('s8', 'Déjà dépensé sur cette subvention', m(e.depense), { max: 14 })}<fieldset><legend>Pièces du dossier</legend><div class="pile1">${p.map((x, i) => `<label class="case"><input type="checkbox" id="sp${i}"${x.ok ? ' checked' : ''}>${esc(x.t)}</label>`).join('')}</div></fieldset>${champ('s9', 'Ajouter des pièces, une par ligne', '', { t: 'texte', n: 2, max: 1500 })}${champ('sa', 'Responsable', e.resp, { o: [['', 'Tout le monde'], ...quiB().map(x => [x.email, x.nom])] })}${champ('sb', 'Lien vers le dossier (facultatif)', e.lien, { max: 900, ph: 'https://' })}${champ('sc', 'Note (facultatif)', e.note, { t: 'texte', n: 2, max: 2000 })}${e.lien ? `<a class="b2" href="${esc(G.safeHref(e.lien))}" target="_blank" rel="noopener noreferrer">Ouvrir le dossier</a>` : ''}${fin2('Enregistrer', id ? '<button type="button" class="b3" id="sx">Supprimer</button>' : '')}`, { large: 1, ok: async () => {
    const n = ['s4', 's5', 's8'].map(k => nombre(val(d, k))), x = { financeur: val(d, 's1'), objet: val(d, 's2'), statut: val(d, 's3'), demande: n[0], accorde: n[1], depense: n[2], limite: val(d, 's6'), bilan: val(d, 's7'), resp: val(d, 'sa'), lien: val(d, 'sb'), note: val(d, 'sc') }, g = x.lien && G.checkUrl(x.lien, true);
    if (!x.financeur) return err(d, 'Indiquez le financeur.'); if (n.includes(null)) return err(d, 'Écrivez les montants en chiffres, par exemple 1500 ou 1500,50.'); if (x.statut === 'accordee' && !x.accorde) return err(d, 'Indiquez le montant accordé.'); if (x.statut === 'prep' && !x.limite) return err(d, 'Indiquez la date limite de dépôt.'); if (g) return err(d, 'Lien refusé : ' + g + '.');
    x.pieces = [...p.map((y, i) => ({ t: y.t, ok: d.querySelector('#sp' + i).checked })), ...val(d, 's9').split('\n').map(t => t.trim()).filter(Boolean).map(t => ({ t: t.slice(0, 160), ok: false }))].slice(0, 40); sain(x.financeur, x.objet, x.note, ...x.pieces.map(y => y.t));
    await change(b => { const y = b.subventions.find(z => z.id === id); if (y) Object.assign(y, x); else b.subventions.push(Object.assign({ id: uid(), le: today() }, x)); }, `a ${id ? 'modifié' : 'ajouté'} la subvention « ${x.financeur} »`); dit(x.statut === 'accordee' && !x.bilan ? 'Enregistré. Pensez à noter la date du bilan à rendre.' : 'Enregistré.');
  } });
  const b = d.querySelector('#sx'); if (b) b.onclick = async () => { if (await demandeOui('Supprimer cette demande ?', `« ${e.financeur} » sera retirée pour tout le monde. Pour garder une trace, choisissez plutôt « Refusée » ou « Soldée ».`, 'Supprimer')) await fais(async () => { await change(y => { y.subventions = y.subventions.filter(z => z.id !== id); }, `a supprimé la subvention « ${e.financeur} »`); d.close(); }, 'Demande supprimée.'); };
}
function vListeR() {
  const l = S.bu.reunions, av = l.filter(r => r.statut !== 'close').sort((a, b) => a.date < b.date ? -1 : 1), ap = l.filter(r => r.statut === 'close').sort((a, b) => a.date < b.date ? 1 : -1);
  const lg = r => `<button type="button" class="li" data-a="reunion" data-v="${r.id}"><span class="ico t-blu">${ic('reunions')}</span><span class="g"><b>${esc(r.titre)}</b><span class="mut">${esc(r.inst)}, ${date(r.date)}${r.heure ? ' à ' + esc(r.heure) : ''}, ${pluriel(r.points.length, 'point', 'points')}</span></span>${r.statut === 'encours' ? tag('En cours', 'org') : r.statut === 'close' ? tag('Terminée', 'grn') : ''}</button>`;
  return `<section class="card"><div class="ch"><h2>À venir</h2></div>${av.map(lg).join('') || '<p class="mut vide">Aucune réunion à préparer.</p>'}</section>${ap.length ? `<section class="card esp"><div class="ch"><h2>Terminées</h2></div>${ap.slice(0, 60).map(lg).join('')}</section>` : ''}`;
}
function vDecisions() {
  const q = brou.dq || '', l = S.bu.decisions.filter(d => contient(q, d.texte, d.inst, d.sujet)).sort((a, b) => a.date < b.date ? 1 : -1);
  return `<label class="sr" for="dq">Chercher une décision</label><input id="dq" type="search" data-bi="dq" placeholder="Chercher une décision" value="${esc(q)}"><section class="card esp">${l.map(d => `<button type="button" class="li" data-a="decision" data-v="${d.id}"><span class="g"><b>${esc(d.texte)}</b><span class="mut">${esc(d.inst)}, ${date(d.date)}${d.sujet ? ' · ' + esc(d.sujet) : ''}</span></span>${d.fin ? tag('N\'est plus en vigueur', 'gry') : ''}</button>`).join('') || `<p class="mut vide">${q ? 'Aucune décision trouvée.' : 'Les décisions prises en réunion se rangent ici toutes seules. Vous pouvez aussi ajouter les plus anciennes.'}</p>`}</section>`;
}
const dateFr = t => { const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec((t || '').trim()); if (!m) return ''; const d = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`, x = new Date(d + 'T12:00'); return !isNaN(x) && x.getDate() === +m[1] ? d : ''; };
// Une échéance par ligne : intitulé ; type ; date ; rappel en jours ; note
function formImport() {
  const d = fenetre(`<h2>Coller une liste d'échéances</h2><p class="mut">Une par ligne : intitulé ; Convention ou Agrément ; date (jj/mm/aaaa) ; rappel en jours ; note. Vous vérifierez tout avant l'enregistrement.</p>${champ('hi', 'Liste', '', { t: 'texte', n: 9, max: 20000 })}${fin2('Vérifier')}`, { ok: () => {
    const faux = [], zeus = [], l = val(d, 'hi').split('\n').map(x => x.trim()).filter(Boolean).map((x, i) => { const [titre, type, dt, r, ...n] = x.split(';').map(y => y.trim()), q = dateFr(dt); if (!titre || !q) { faux.push(i + 1); return null; } if (/v[ée]hicule|mat[ée]riel/i.test(type)) { zeus.push(i + 1); return null; } return { titre: titre.slice(0, 200), type: TYPES.find(y => plat(y) === plat(type)) || 'Convention', date: q, rappel: RAPPEL.some(y => y[0] === r) ? r : '60', note: n.join(' ; ').slice(0, 1000) }; }).filter(Boolean);
    if (faux.length) return err(d, 'Intitulé ou date à corriger, ligne ' + faux.join(', ') + '.'); if (zeus.length) return err(d, 'Les véhicules et le matériel se suivent dans Zeus. À retirer, ligne ' + zeus.join(', ') + '.'); if (!l.length) return err(d, 'Collez au moins une ligne.');
    setTimeout(() => verifie(l), 0);
  } });
}
function formTri() {
  const l = S.bu.echeances.filter(e => !TYPES.includes(e.type)).sort((a, b) => aRetirer(b) - aRetirer(a) || (a.type < b.type ? -1 : a.type > b.type ? 1 : 0));
  const d = fenetre(`<h2>Trier les échéances</h2><p class="mut">Cochez ce qui ne doit plus être suivi ici. Une copie de sécurité est faite avant. Les conventions et les agréments ne sont pas concernés.</p><div class="pile1">${l.map((e, i) => `<label class="case"><input type="checkbox" id="t${i}"${aRetirer(e) ? ' checked' : ''}><span>${esc(e.titre)}<br><span class="mut">${esc(e.type)}, ${date(e.date)}</span></span></label>`).join('')}</div>${fin2('Retirer les lignes cochées')}`, { ok: async () => {
    const x = l.filter((e, i) => d.querySelector('#t' + i).checked).map(e => e.id); if (!x.length) return err(d, 'Cochez au moins une ligne.');
    if (c.admin()) await c.sauve('-avant-tri'); else if (x.length > 2) return err(d, 'Seul un administrateur peut retirer plus de deux échéances à la fois.');
    await change(b => { b.echeances = b.echeances.filter(e => !x.includes(e.id)); }, `a retiré ${pluriel(x.length, 'échéance', 'échéances')} du suivi`, { allowBulk: true }); dit(pluriel(x.length, 'échéance retirée.', 'échéances retirées.'));
  } });
}
function verifie(l) {
  const la = t => S.bu.echeances.find(e => plat(e.titre) === plat(t));
  const d = fenetre(`<h2>${pluriel(l.length, 'échéance à vérifier', 'échéances à vérifier')}</h2><p class="mut">Décochez ce que vous ne voulez pas, corrigez les dates si besoin.</p>${l.map((e, i) => `<div class="note imp"><label class="case"><input type="checkbox" id="i${i}"${la(e.titre) ? '' : ' checked'}><b>${esc(e.titre)}</b></label><span class="mut">${esc(e.type)}${e.note ? '. ' + esc(e.note) : ''}${la(e.titre) ? '. Déjà enregistrée.' : ''}</span><span class="wrap"><input type="date" id="j${i}" value="${e.date}" aria-label="Date de fin, ${esc(e.titre)}">${etatE(e)}</span></div>`).join('')}${champ('hr', 'Responsable', S.moi.email, { o: [['', 'Tout le monde'], ...quiB().map(p => [p.email, p.nom])] })}${fin2('Enregistrer')}`, { large: 1, ok: async () => {
    const x = l.map((e, i) => Object.assign({}, e, { oui: d.querySelector('#i' + i).checked, date: val(d, 'j' + i) })).filter(e => e.oui); if (!x.length) return err(d, 'Cochez au moins une échéance.'); if (x.some(e => !e.date)) return err(d, 'Il manque une date.');
    sain(...x.flatMap(e => [e.titre, e.note])); const resp = val(d, 'hr');
    await change(b => x.forEach(e => { const y = b.echeances.find(z => plat(z.titre) === plat(e.titre)), v = { titre: e.titre, type: e.type, date: e.date, rappel: e.rappel, note: e.note, resp }; if (y) { if (y.date !== e.date) y.passees = [y.date, ...(y.passees || [])].slice(0, 12); Object.assign(y, v); } else b.echeances.push(Object.assign({ id: uid(), lien: '' }, v)); }), `a ajouté ${pluriel(x.length, 'échéance', 'échéances')} depuis une liste`); dit(pluriel(x.length, 'échéance enregistrée.', 'échéances enregistrées.'));
  } });
}
function vEcheances() {
  const hors = S.bu.echeances.filter(e => !TYPES.includes(e.type)), nv = hors.filter(e => !suivie(e)).length, l = [...cleE(), ...S.bu.echeances.filter(suivie)].sort((a, b) => (!!a.clos - !!b.clos) || (a.date < b.date ? -1 : 1));
  return `${hors.length ? `<div class="avis esp0"><span>${nv ? pluriel(nv, 'échéance de véhicule n\'est plus suivie', 'échéances de véhicules ne sont plus suivies') + ' ici. Les véhicules relèvent de Zeus.' : pluriel(hors.length, 'échéance n\'est ni une convention ni un agrément', 'échéances ne sont ni des conventions ni des agréments') + '.'}</span><button type="button" class="b2" data-a="echTri">Faire le tri</button></div>` : ''}<div class="wrap esp0"><button type="button" class="b2" data-a="echImport">Coller une liste</button></div><section class="card">${l.map(e => `<button type="button" class="li" data-a="ech" data-v="${e.id}"><span class="g"><b>${esc(e.titre)}</b><span class="mut">${esc(e.type)}, ${date(e.date)}${e.resp ? ', ' + esc(c.nomDe(e.resp)) : ''}</span></span>${etatE(e)}</button>`).join('') || '<p class="mut vide">Ajoutez les conventions engagées par le conseil et les agréments à renouveler. L\'Espace vous prévient avant la date.</p>'}</section>`;
}
const quiB = () => S.acces.personnes.filter(p => p.acces === 'admin' || p.bureau);
function formEch(id) {
  const e = S.bu.echeances.find(x => x.id === id) || { titre: '', type: TYPES[0], date: '', rappel: '60', resp: S.moi.email, lien: '', note: '' };
  const d = fenetre(`<h2>${id ? 'Échéance' : 'Nouvelle échéance'}</h2>${champ('h1', 'Intitulé', e.titre, { max: 200, ph: 'Convention avec la commune' })}${champ('h2', 'Type', e.type, { o: [...new Set([...TYPES, e.type])].map(x => [x, x]) })}${champ('h3', 'Date de fin', e.date, { t: 'date' })}${champ('h4', 'Me prévenir', String(e.rappel), { o: RAPPEL })}${champ('h5', 'Responsable', e.resp, { o: [['', 'Tout le monde'], ...quiB().map(p => [p.email, p.nom])] })}${champ('h6', 'Lien vers le document (facultatif)', e.lien, { max: 900, ph: 'https://' })}${champ('h7', 'Note (facultatif)', e.note, { t: 'texte', n: 2, max: 1000 })}${(e.passees || []).length ? `<p class="mut">Dates précédentes : ${e.passees.map(date).join(', ')}.</p>` : ''}<p class="mut">Pour un renouvellement, changez simplement la date : l'ancienne est gardée.</p>${e.lien ? `<a class="b2" href="${esc(G.safeHref(e.lien))}" target="_blank" rel="noopener noreferrer">Ouvrir le document</a>` : ''}${fin2('Enregistrer', id ? `<button type="button" class="b3" id="hc">${e.clos ? 'Rouvrir' : 'Clore'}</button>` : '')}`, { ok: async () => {
    const x = { titre: val(d, 'h1'), type: val(d, 'h2'), date: val(d, 'h3'), rappel: val(d, 'h4'), resp: val(d, 'h5'), lien: val(d, 'h6'), note: val(d, 'h7') }, g = x.lien && G.checkUrl(x.lien, true); if (!x.titre || !x.date) return err(d, 'Indiquez un intitulé et une date.'); if (g) return err(d, 'Lien refusé : ' + g + '.');
    await change(b => { const y = b.echeances.find(z => z.id === id); if (y) { if (y.date !== x.date) y.passees = [y.date, ...(y.passees || [])].slice(0, 12); Object.assign(y, x); if (x.date > today()) y.clos = false; } else b.echeances.push(Object.assign({ id: uid() }, x)); }, `a ${id ? 'modifié' : 'ajouté'} l'échéance « ${x.titre} »`); dit('Échéance enregistrée.');
  } });
  const b = d.querySelector('#hc'); if (b) b.onclick = () => fais(async () => { await change(y => { const z = y.echeances.find(w => w.id === id); z.clos = !z.clos; }, `a ${e.clos ? 'rouvert' : 'clos'} l'échéance « ${e.titre} »`); d.close(); }, 'Enregistré.');
}
function formDec(id, r, p) {
  const e = S.bu.decisions.find(x => x.id === id) || { texte: '', date: r ? r.date : today(), inst: r ? r.inst : INST[0], sujet: p ? p.t : '' };
  const d = fenetre(`<h2>${id ? 'Décision' : 'Nouvelle décision'}</h2>${champ('d1', 'Décision, en une phrase', e.texte, { t: 'texte', n: 3, max: 1500 })}${champ('d2', 'Date', e.date, { t: 'date' })}${champ('d3', 'Prise par', e.inst, { o: INST.map(x => [x, x]) })}${champ('d4', 'Sujet (facultatif)', e.sujet || '', { max: 200 })}${id ? `<label class="case"><input type="checkbox" id="d5"${e.fin ? ' checked' : ''}>N'est plus en vigueur</label>` : ''}${fin2('Enregistrer', e.reunion && reunion(e.reunion) && S.arg !== 'r-' + e.reunion ? '<button type="button" class="b2" id="dr">Voir la réunion</button>' : '')}`, { ok: async () => {
    const x = { texte: val(d, 'd1'), date: val(d, 'd2'), inst: val(d, 'd3'), sujet: val(d, 'd4') }; if (!x.texte || !x.date) return err(d, 'Indiquez la décision et sa date.');
    if (id) x.fin = d.querySelector('#d5').checked ? e.fin || today() : '';
    await change(b => { const y = b.decisions.find(z => z.id === id); if (y) Object.assign(y, x); else b.decisions.push(Object.assign({ id: uid(), par: S.moi.nom }, r ? { reunion: r.id, point: p.id } : {}, x)); }, `a ${id ? 'modifié' : 'enregistré'} une décision`); dit('Décision enregistrée.');
  } });
  const b = d.querySelector('#dr'); if (b) b.onclick = () => { d.close(); va('reunions', 'r-' + e.reunion); };
}
function formReunion(id) {
  const r = reunion(id) || { titre: '', inst: INST[0], date: addDays(today(), 7), heure: '18:30', lieu: '', gens: '' };
  const d = fenetre(`<h2>${id ? 'Modifier la réunion' : 'Nouvelle réunion'}</h2>${champ('u1', 'Titre', r.titre, { max: 200, ph: 'Bureau de janvier' })}${champ('u2', 'Type', r.inst, { o: INST.map(x => [x, x]) })}${champ('u3', 'Date', r.date, { t: 'date' })}${champ('u4', 'Heure', r.heure, { t: 'time' })}${champ('u5', 'Lieu', r.lieu, { max: 200 })}${champ('u6', 'Participants', r.gens, { t: 'texte', n: 2, max: 1500 })}${id ? '' : `${champ('u7', 'Ordre du jour, un point par ligne', '', { t: 'texte', n: 5 })}<label class="case"><input type="checkbox" id="u8">Reprendre les points non traités de la dernière réunion du même type</label>${S.etatA === 'ok' ? '<label class="case"><input type="checkbox" id="u9">Ajouter aussi à mon agenda</label>' : ''}`}${fin2('Enregistrer', id ? '<button type="button" class="b3" id="ux">Supprimer</button>' : '')}`, { ok: async () => {
    const x = { titre: val(d, 'u1'), inst: val(d, 'u2'), date: val(d, 'u3'), heure: val(d, 'u4'), lieu: val(d, 'u5'), gens: val(d, 'u6') }; if (!x.titre || !x.date) return err(d, 'Indiquez un titre et une date.');
    if (id) { await surReunion(id, y => Object.assign(y, x), `a modifié la réunion « ${x.titre} »`); return dit('Réunion enregistrée.'); }
    const pts = val(d, 'u7').split('\n').map(t => t.trim().replace(/^([-•*]|\d+[.)])\s*/, '')).filter(Boolean), n = uid();
    if (d.querySelector('#u8').checked) { const p = S.bu.reunions.filter(y => y.inst === x.inst && y.date <= x.date).sort((a, b) => a.date < b.date ? 1 : -1)[0]; if (p) pts.push(...p.points.filter(y => !y.fait && !pts.includes(y.t)).map(y => y.t)); }
    await change(b => { b.reunions.push(Object.assign({ id: n, statut: 'prep', points: pts.map(t => ({ id: uid(), t: t.slice(0, 300), notes: '', fait: false })) }, x)); }, `a créé la réunion « ${x.titre} »`);
    const ag = d.querySelector('#u9'); if (ag && ag.checked && x.heure) { const h = +x.heure.slice(0, 2), f = h >= 22 ? '23:59' : String(h + 2).padStart(2, '0') + x.heure.slice(2); try { await K.rendezvous({ titre: x.titre, de: x.date + 'T' + x.heure, a: x.date + 'T' + f, lieu: x.lieu, invites: [] }); c.litAgenda(); } catch (e) { dit('Réunion créée, mais pas ajoutée à l\'agenda. ' + erreur(e), { mal: 1 }); va('reunions', 'r-' + n); return; } }
    dit('Réunion créée.'); va('reunions', 'r-' + n);
  } });
  const b = d.querySelector('#ux'); if (b) b.onclick = async () => { if (await demandeOui('Supprimer cette réunion ?', `« ${r.titre} » et ses notes seront effacées. Les décisions déjà enregistrées sont gardées.`, 'Supprimer')) { d.close(); fais(async () => { await change(y => { y.reunions = y.reunions.filter(z => z.id !== id); }, `a supprimé la réunion « ${r.titre} »`); va('reunions'); }, 'Réunion supprimée.'); } };
}
function vReunion(id) {
  const r = reunion(id); if (!r) return '<button type="button" class="b2" data-a="va" data-v="reunions">Toutes les réunions</button><p class="mut vide">Cette réunion n\'existe plus.</p>';
  const clos = r.statut === 'close', enC = r.statut === 'encours', faits = r.points.filter(p => p.fait).length, dec = S.bu.decisions.filter(d => d.reunion === id), prec = S.bu.decisions.filter(d => d.inst === r.inst && d.reunion !== id && !d.fin && d.date <= r.date).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 5);
  return `<header class="tete"><div><button type="button" class="b2" data-a="va" data-v="reunions">Toutes les réunions</button><h1>${esc(r.titre)}</h1><p class="mut">${esc(r.inst)}, ${date(r.date)}${r.heure ? ' à ' + esc(r.heure) : ''}${r.lieu ? ', ' + esc(r.lieu) : ''}</p></div><div class="wrap">${r.statut === 'prep' ? '<button type="button" class="b1" data-a="rst" data-v="encours">Démarrer la réunion</button>' : enC ? '<button type="button" class="b1" data-a="rst" data-v="close">Terminer la réunion</button>' : '<button type="button" class="b1" data-a="rcr">Compte rendu</button><button type="button" class="b2" data-a="rst" data-v="encours">Rouvrir</button>'}${clos ? '' : '<button type="button" class="b2" data-a="rodj">Envoyer l\'ordre du jour</button>'}<button type="button" class="b2" data-a="reunionMod" data-v="${id}">Modifier</button></div></header>
  <div class="deux"><div class="pile">${enC ? `<p class="mut">${faits} sur ${pluriel(r.points.length, 'point traité', 'points traités')}. Vos notes s'enregistrent dès que vous quittez la case.</p>` : ''}${r.points.map((p, i) => { const ds = dec.filter(d => d.point === p.id); return `<section class="card pad${p.fait ? ' fait' : ''}"><div class="entre"><h2>${i + 1}. ${esc(p.t)}</h2>${enC ? `<button type="button" class="chip${p.fait ? ' on' : ''}" aria-pressed="${p.fait}" data-a="rpt" data-v="${p.id}">Traité</button>` : ''}</div>
  ${enC ? `<label class="sr" for="n${p.id}">Notes sur ce point</label><textarea id="n${p.id}" rows="3" maxlength="15000" placeholder="Notes" data-bi="n${p.id}" data-bc="notes" data-p="${p.id}">${esc(brou['n' + p.id] != null ? brou['n' + p.id] : p.notes)}</textarea>` : p.notes ? `<p>${texteHtml(p.notes)}</p>` : ''}
  ${ds.map(d => `<button type="button" class="note dc" data-a="decision" data-v="${d.id}"><b>Décision.</b> ${esc(d.texte)}</button>`).join('')}${(p.taches || []).map(t => `<button type="button" class="note dc" data-a="projet" data-v="${esc(t.k)}"><b>Tâche.</b> ${esc(t.t)}${t.qui ? ', ' + esc(t.qui) : ''}</button>`).join('')}
  ${enC ? `<div class="wrap"><button type="button" class="b1" data-a="rdec" data-v="${p.id}">Décision</button>${(S.proj || []).length ? `<button type="button" class="b2" data-a="rtache" data-v="${p.id}">Tâche</button>` : ''}</div>` : clos ? '' : `<div class="wrap"><button type="button" class="b2 pt" data-a="rmonte" data-v="${p.id}"${i ? '' : ' disabled'}>Monter</button><button type="button" class="b2 pt" data-a="rote" data-v="${p.id}">Retirer</button></div>`}</section>`; }).join('')}
  ${clos ? '' : `<form data-bf="point" class="noter"><label class="sr" for="np">Nouveau point</label><input id="np" maxlength="300" autocomplete="off" data-bi="np" placeholder="Ajouter un point à l'ordre du jour" value="${esc(brou.np || '')}"><button type="submit" class="b2">Ajouter</button></form>`}</div>
  <div class="pile">${r.gens ? `<section class="card pad"><h2>Participants</h2><p>${texteHtml(r.gens)}</p></section>` : ''}<section class="card pad"><h2>Décisions précédentes</h2>${prec.map(d => `<button type="button" class="note dc" data-a="decision" data-v="${d.id}">${esc(d.texte)}<br><span class="mut">${date(d.date)}</span></button>`).join('') || '<p class="mut">Aucune décision de ce type pour l\'instant.</p>'}</section></div></div>`;
}
const enTete = r => `${r.titre}\n${r.inst}, ${date(r.date)}${r.heure ? ' à ' + r.heure : ''}${r.lieu ? '\nLieu : ' + r.lieu : ''}`;
const cr = r => `Compte rendu\n\n${enTete(r)}${r.gens ? '\nParticipants : ' + r.gens.replace(/\s*\n\s*/g, ', ') : ''}\n` + r.points.map((p, i) => `\n${i + 1}. ${p.t}${p.fait ? '' : ' (non traité)'}\n${p.notes ? p.notes + '\n' : ''}${S.bu.decisions.filter(d => d.reunion === r.id && d.point === p.id).map(d => `Décision : ${d.texte}\n`).join('')}${(p.taches || []).map(t => `À faire : ${t.t}${t.qui ? ' (' + t.qui + ')' : ''}\n`).join('')}`).join('');
// Notes en cours de frappe : enregistrées avant de changer d'écran ou de se déconnecter
let file = Promise.resolve();
const gardeNotes = () => (file = file.catch(() => {}).then(gardeNotes1));
async function gardeNotes1() {
  for (const x of S.bu ? S.bu.reunions : []) { const ps = x.points.filter(p => brou['n' + p.id] != null && brou['n' + p.id] !== p.notes); if (!ps.length) continue; const v = Object.fromEntries(ps.map(p => [p.id, brou['n' + p.id]])); await surReunion(x.id, y => y.points.forEach(p => { if (v[p.id] != null) p.notes = v[p.id]; }), `a pris des notes dans « ${x.titre} »`); Object.keys(v).forEach(k => { if (brou['n' + k] === v[k]) delete brou['n' + k]; }); }
}
const cour = () => reunion(S.arg.slice(2));

/* ---------- Recherche unique ---------- */
const LIENS = () => [['Zeus', CFG.zeusUrl || 'https://zeus.assdca.fr/'], ['Teams', 'https://teams.microsoft.com/'], ['Word', 'https://www.office.com/launch/word'], ['Excel', 'https://www.office.com/launch/excel'], ['PowerPoint', 'https://www.office.com/launch/powerpoint'], ['SharePoint', 'https://' + (CFG.site || 'assdca76200.sharepoint.com').split(':')[0] + '/'], ['Suivi des projets', CFG.suiviUrl], ['Communication', CFG.comUrl], ['Site assdca.fr', 'https://assdca.fr/']].filter(x => x[1]);
const lien = (n, u, cl = 'b2') => `<a class="${cl}" href="${esc(G.safeHref(u))}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>`;
function local(q) {
  const r = [], P = (t, s, a, v, i) => r.push({ t, s, a, v, i });
  contacts().filter(x => contient(q, x.nom, x.email)).slice(0, 6).forEach(x => P(x.nom, x.email || 'Groupe Teams', 'gens', x.cle, 'gens'));
  (S.proj || []).forEach(p => { if (contient(q, p.data.nom, p.data.ref)) P(p.data.nom, 'Projet', 'projet', p.key, 'projets'); (p.data.taches || []).filter(t => contient(q, t.titre)).slice(0, 6).forEach(t => P(t.titre, 'Tâche, ' + p.data.nom, 'projet', p.key, 'tache')); });
  if (S.com) S.com.publications.filter(p => contient(q, p.titre)).slice(0, 6).forEach(p => P(p.titre, 'Publication, ' + c.PST[p.statut].toLowerCase(), 'pub', p.id, 'com'));
  if (S.bu) { S.bu.decisions.filter(d => contient(q, d.texte, d.sujet)).slice(0, 6).forEach(d => P(pj(d.texte), 'Décision du ' + date(d.date), 'decision', d.id, 'reunions')); S.bu.echeances.filter(d => contient(q, d.titre, d.type)).slice(0, 6).forEach(d => P(d.titre, 'Échéance du ' + date(d.date), 'ech', d.id, 'reunions')); S.bu.reunions.filter(d => contient(q, d.titre, ...d.points.flatMap(p => [p.t, p.notes]))).slice(0, 6).forEach(d => P(d.titre, 'Réunion du ' + date(d.date), 'reunion', d.id, 'reunions')); }
  perso('notes').filter(n => contient(q, n.t)).slice(0, 6).forEach(n => P(pj(n.t), 'Note du ' + court(n.le), 'noteVoir', n.id, 'modeles'));
  r.push(...c.autres(q));
  return r;
}
let tempo;
async function distant() {
  const q = S.gq.trim(); if (q.length < 3 || (S.gr && S.gr.q === q)) return;
  S.gc = true; rend(); const r = { q, mails: [], docs: [], panne: '' };
  await Promise.all([
    Promise.all(c.boites().filter(b => S.etat[b.id] === 'ok').map(b => K.liste(b, 'tous', { cherche: q, n: 15 }).then(x => x.items))).then(l => { r.mails = l.flat().sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 20); }).catch(e => { r.panne = erreur(e); }),
    K.documents(q).then(l => { r.docs = l; }).catch(e => { r.panneD = erreur(e); })
  ]);
  if (S.gq.trim() === q) { S.gr = r; S.gc = false; rend(); }
}
function vChercher() {
  const q = S.gq.trim(), l = q.length > 1 ? local(q) : [], ap = q ? LIENS().filter(x => contient(q, x[0])) : [], r = S.gr && S.gr.q === q ? S.gr : null;
  const lg = x => `<button type="button" class="li" data-a="${x.a}" data-v="${esc(x.v)}"><span class="ico t-blu">${ic(x.i)}</span><span class="g"><b>${esc(x.t)}</b><span class="mut">${esc(x.s)}</span></span></button>`;
  return `<header class="tete"><div><h1>Chercher partout</h1><p class="mut">${q ? 'Résultats pour « ' + esc(q) + ' »' : 'Écrivez en haut une personne, un email, un document ou une décision.'}</p></div></header>
  ${ap.length ? `<div class="wrap esp">${ap.map(x => lien('Ouvrir ' + x[0], x[1], 'b1')).join('')}</div>` : ''}
  ${!q ? `<h2 class="esp">Ouvrir</h2><div class="wrap">${LIENS().map(x => lien(...x)).join('')}</div><p class="mut esp">Sur ordinateur, Ctrl + K place le curseur dans la recherche.</p>` : `
  ${l.length ? `<section class="card esp"><div class="ch"><h2>Dans l'Espace</h2></div>${l.map(lg).join('')}</section>` : ''}
  ${q.length < 3 ? '<p class="mut vide">Tapez au moins trois lettres pour chercher aussi dans les emails et les documents.</p>' : `<div class="moit esp"><section class="card"><div class="ch"><h2>Emails</h2></div>${r ? r.mails.map(m => `<button type="button" class="li" data-a="gmsg" data-v="${esc(c.cleBox(m))}"><span class="g"><b>${esc(m.sujet)}</b><span class="mut">${esc(c.decore(m).qui)}, ${date(m.date.slice(0, 10))}</span></span></button>`).join('') || `<p class="mut vide">${esc(r.panne || 'Aucun email.')}</p>` : '<p class="mut vide">Recherche…</p>'}</section>
  <section class="card"><div class="ch"><h2>Documents</h2></div>${r ? r.docs.map(x => `<a class="li" href="${esc(G.safeHref(x.lien))}" target="_blank" rel="noopener noreferrer"><span class="g"><b>${esc(x.nom)}</b><span class="mut">${esc(x.ou)}${x.date ? ', ' + date(x.date.slice(0, 10)) : ''}</span></span></a>`).join('') || `<p class="mut vide">${esc(r.panneD || 'Aucun document.')}</p>` : '<p class="mut vide">Recherche…</p>'}</section></div>`}
  <div class="wrap esp">${lien('Chercher « ' + pj(q) + ' » sur Google', 'https://www.google.com/search?q=' + encodeURIComponent(q))}</div>`}`;
}

/* ---------- Fil par personne, avec Teams ---------- */
const robot = e => /^(no-?reply|ne-?pas-?repondre|noreply|notification|mailer-daemon|postmaster)/i.test(e);
const autreT = t => t.membres.filter(m => m.email !== S.moi.email);
const seul = t => t.type === 'oneOnOne' && autreT(t).length === 1 && autreT(t)[0].email;
function contacts() {
  const m = new Map(), non = internes(), P = (email, nom, d) => { email = (email || '').toLowerCase(); if (!email || non.has(email) || robot(email)) return; const x = m.get(email) || { cle: email, email, nom: '', date: '' }; if (nom && (!x.nom || x.nom === email)) x.nom = nom; if (d > x.date) x.date = d; m.set(email, x); };
  c.tous().forEach(x => P(x.de.email, x.de.nom, x.date)); c.tous('sentitems').forEach(x => x.a.forEach(y => P(y.email, y.nom, x.date)));
  S.acces.personnes.forEach(p => P(p.email, p.nom, '')); ((S.ann || {}).personnes || []).forEach(p => P(p.email, p.nom, ''));
  (S.teams || []).forEach(t => { const d = (t.dernier || {}).date || ''; if (seul(t)) P(autreT(t)[0].email, autreT(t)[0].nom, d); else if (d) m.set('chat:' + t.id, { cle: 'chat:' + t.id, email: '', nom: t.sujet || autreT(t).map(x => x.nom.split(' ')[0]).slice(0, 4).join(', ') || 'Conversation Teams', date: d, grp: true }); });
  return [...m.values()].map(x => Object.assign(x, { nom: x.nom || x.email })).sort((a, b) => a.date === b.date ? a.nom.localeCompare(b.nom, 'fr') : a.date < b.date ? 1 : -1);
}
const chatDe = cle => (S.teams || []).find(t => cle.startsWith('chat:') ? t.id === cle.slice(5) : seul(t) && autreT(t)[0].email === cle);
async function litTeams() { try { S.teams = await K.chats(); S.etatT = 'ok'; } catch (e) { S.teams = null; S.detT = [K.refus, e.code, e.detail].filter(x => x && x !== 'autorisation').join(', ').slice(0, 160); S.etatT = ['autorisation', 401, 403].includes(e.code) ? 'autoriser' : 'panne'; } rend(); if (S.vue === 'gens' && S.arg) litFil(S.arg); }
async function litChat(cle) { const t = chatDe(cle); if (!t) return; try { S.tmsg[t.id] = await K.chatMessages(t.id); } catch (e) { S.tmsg[t.id] = S.tmsg[t.id] || []; dit(erreur(e), { mal: 1 }); } rend(); }
async function litFil(cle) {
  litChat(cle); if (cle.startsWith('chat:') || S.fil[cle]) return; S.fil[cle] = { l: [], c: true };
  const l = await Promise.all(c.boites().filter(b => S.etat[b.id] === 'ok').map(b => K.liste(b, 'tous', { cherche: 'participants:' + cle, n: 50 }).then(x => x.items).catch(() => []))); S.fil[cle] = { l: l.flat() }; rend();
}
function fil(cle) {
  const t = chatDe(cle), non = internes(), de = m => m.de.email === cle || m.a.some(x => x.email === cle), l = cle.startsWith('chat:') ? [] : [...new Map([...((S.fil[cle] || {}).l || []), ...c.tous(), ...c.tous('sentitems')].filter(m => m.dossier !== 'drafts' && de(m)).map(m => [c.cleBox(m), m])).values()];
  return [...l.map(m => ({ d: m.date, moi: non.has(m.de.email), m })), ...((t && S.tmsg[t.id]) || []).map(x => ({ d: x.date, moi: x.moi, x }))].sort((a, b) => a.d < b.d ? 1 : -1).slice(0, 120);
}
function vGens() {
  if (!S.etatT) { S.etatT = 'lit'; setTimeout(litTeams, 0); }
  const q = S.pq, tl = contacts(), l = tl.filter(x => contient(q, x.nom, x.email)).slice(0, 80), cle = S.arg, p = cle && (tl.find(x => x.cle === cle) || { cle, email: cle, nom: cle });
  const av = S.etatT === 'autoriser' ? `<div class="avis">Ajoutez vos conversations Teams à côté de vos emails.${S.essaiT && S.detT ? ' Motif du refus : ' + esc(S.detT) + '.' : ''}<button type="button" class="b1" data-a="autoriser" data-v="t">Autoriser Teams</button></div>` : S.etatT === 'panne' ? '<div class="avis">Teams est indisponible pour le moment.</div>' : '';
  let droite = '<p class="mut vide">Choisissez une personne pour voir tous vos échanges avec elle.</p>';
  if (p) {
    const t = chatDe(cle), at = attentes(), nb = at.doit.filter(x => x.email === cle), nd = at.dois.filter(x => x.qui === p.nom), k = 't' + cle;
    let jourP = '';
    droite = `<div class="wrap retour2"><button type="button" class="b2" data-a="va" data-v="gens">Toutes les personnes</button></div><div class="exp"><span class="av grand">${esc(initiales(p.nom))}</span><span class="g"><b class="tt">${esc(p.nom)}</b><span class="mut">${esc(p.email || 'Conversation Teams de groupe')}</span></span></div>
    <div class="wrap">${p.email ? `<button type="button" class="b1" data-a="gmail" data-v="${esc(p.email)}">${ic('plus', 18)}Email</button>` : ''}${p.email && !t ? lien('Écrire dans Teams', 'https://teams.microsoft.com/l/chat/0/0?users=' + encodeURIComponent(p.email)) : ''}${p.email ? `<button type="button" class="b2" data-a="geng" data-v="${esc(p.email)}">Ajouter une attente</button>` : ''}</div>
    ${nb.length + nd.length ? `<section class="note esp"><b>En cours avec cette personne</b>${nb.map(x => `<span>Vous attendez : ${esc(x.quoi)}</span>`).join('')}${nd.map(x => `<span>Vous devez : ${esc(x.quoi)}</span>`).join('')}</section>` : ''}
    ${t ? `<form data-bf="teams" class="noter esp"><label class="sr" for="tz">Message Teams</label><textarea id="tz" rows="2" maxlength="8000" data-bi="${esc(k)}" placeholder="Répondre dans Teams${p.grp ? ', à tout le groupe' : ''}">${esc(brou[k] || '')}</textarea><button type="submit" class="b1">Envoyer</button></form>` : ''}
    <div class="fils">${fil(cle).map(e => { const j = e.d.slice(0, 10), s = j !== jourP ? `<h3 class="jr">${date(j)}</h3>` : ''; jourP = j; const h = new Date(e.d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); return s + (e.m ? `<button type="button" class="bul${e.moi ? ' moi' : ''}" data-a="fmsg" data-v="${esc(c.cleBox(e.m))}"><span class="mut">Email, ${h}</span><b>${esc(e.m.sujet)}</b><span>${esc(e.m.apercu)}</span></button>` : `<div class="bul${e.moi ? ' moi' : ''}"><span class="mut">Teams${p.grp && !e.moi ? ', ' + esc(e.x.de) : ''}, ${h}</span><span>${texteHtml(e.x.texte)}</span></div>`); }).join('') || `<p class="mut vide">${(S.fil[cle] || {}).c ? 'Recherche des échanges…' : 'Aucun échange trouvé.'}</p>`}</div>`;
  }
  return `<div class="gens${p ? ' op' : ''}"><section class="card gl"><div class="ch"><h1>Personnes</h1>${av}<label class="sr" for="pq">Chercher une personne</label><input id="pq" type="search" autocomplete="off" data-bi="pq" placeholder="Chercher une personne" value="${esc(q)}"></div>${l.map(x => `<button type="button" class="li${x.cle === cle ? ' on' : ''}" data-a="gens" data-v="${esc(x.cle)}"><span class="av">${esc(initiales(x.nom))}</span><span class="g"><b>${esc(x.nom)}</b><span class="mut">${x.grp ? 'Groupe Teams' : esc(x.email)}</span></span>${x.date ? `<span class="mut">${court(x.date)}</span>` : ''}</button>`).join('') || '<p class="mut vide">Personne ne correspond.</p>'}</section><section class="gd">${droite}</section></div>`;
}

/* ---------- Toutes les pages (téléphone) ---------- */

/* Relance automatique : une attente est notée à l'envoi, puis close dès qu'une réponse arrive */
const attendre = x => changePerso('engagements', l => l.unshift(Object.assign({ id: uid(), sens: 'doit', le: today() }, x)));
const vuesRel = new Set();
async function controleRel() {
  const l = perso('engagements').filter(e => e.conv && !e.fait), ok = [];
  for (const e of l) {
    let r = c.tous().find(m => m.conv === e.conv && m.date > e.env); const b = c.boites().find(x => x.id === e.box);
    if (!r && b && e.avant <= today() && !vuesRel.has(e.id)) { vuesRel.add(e.id); try { r = (await K.conversation(b, e.conv)).find(m => m.dossier !== 'sentitems' && m.date > e.env); } catch (x) { vuesRel.delete(e.id); } }
    if (r) ok.push(e.id);
  }
  if (ok.length) { await changePerso('engagements', x => x.forEach(e => { if (ok.includes(e.id)) e.fait = today(); })).catch(() => {}); rend(); }
}

/* ---------- Actions ---------- */
const ouvre = (m) => { c.ferme(); S.trouve = [m]; S.cherche = m.sujet; va('messages'); setTimeout(() => c.ouvreMessage(c.decore(m)), 30); };
const laNote = v => perso('notes').find(n => n.id === v) || { t: '' };
const courte = t => t.split('\n')[0].slice(0, 200);
const actions = {
  echTri: formTri,
  noter: () => { const d = fenetre(`<h2>Noter vite</h2>${champ('nn', 'Votre note', '', { t: 'texte', n: 4, max: 2000 })}<p class="mut">Visible par vous seul, dans l\'accueil.</p>${fin2('Noter')}`, { ok: async () => await note(val(d, 'nn')) || err(d, 'Écrivez votre note.') }); d.querySelector('#nn').focus(); },
  noteVoir: v => { const n = laNote(v); fenetre(`<h2>Note du ${court(n.le)}</h2><p>${texteHtml(n.t)}</p><div class="wrap fin"><button type="button" class="b2" data-x>Fermer</button></div>`); },
  noteTache: v => { const n = laNote(v); c.formTache('', null, { titre: courte(n.t), note: n.t.length > 200 || n.t.includes('\n') ? n.t : '', ap: () => oteNote(v) }); },
  noteMail: v => c.redaction({ texte: laNote(v).t }), noteAttente: v => formEng('', { quoi: laNote(v).t.slice(0, 500), ap: () => oteNote(v) }),
  noteOte: v => { const n = laNote(v); return fais(() => oteNote(v)).then(ok => ok && dit('Note effacée.', { fait: () => fais(() => changePerso('notes', l => l.unshift(n))) })); },
  eng: v => formEng(v), engFait: v => fais(() => changePerso('engagements', l => { const e = l.find(x => x.id === v); if (e) e.fait = today(); }), 'C\'est noté.'),
  relance: (v, el) => c.redaction({ a: v, sujet: 'Relance : ' + el.dataset.q, texte: `Bonjour,\n\nJe reviens vers vous au sujet de : ${el.dataset.q}.\n\nPouvez-vous me dire où vous en êtes ?\n\nMerci d'avance,` }),
  sansAttente: v => { const m = c.tous('sentitems').find(x => c.cleBox(x) === v); return m && fais(() => c.suit(m, f => { f.st = 'traite'; }), 'Retiré de la liste.'); },
  ongR: v => va('reunions', v === 'liste' ? '' : v), ech: v => S.bu && (v === 'k-fb' ? formCle() : String(v).startsWith('s-') ? formSub(v.slice(2)) : formEch(v)), sub: v => S.bu && formSub(v), echImport: () => S.bu && formImport(), decision: v => S.bu && formDec(v), reunionNew: () => formReunion(), reunionMod: v => formReunion(v), reunion: v => { c.ferme(); va('reunions', 'r-' + v); },
  rst: async v => { const r = cour(); if (v === 'close') { const n = r.points.filter(p => !p.fait).length; if (n && !await demandeOui('Terminer la réunion ?', `${pluriel(n, 'point n\'est pas traité', 'points ne sont pas traités')}. Vous pourrez les reprendre à la prochaine réunion.`, 'Terminer')) return; } await fais(async () => { await gardeNotes(); await surReunion(r.id, x => { x.statut = v; }, `a ${v === 'close' ? 'terminé' : 'ouvert'} la réunion « ${r.titre} »`); }); if (v === 'close') actions.rcr(); },
  rpt: v => fais(async () => { await gardeNotes(); await surReunion(cour().id, r => { const p = r.points.find(x => x.id === v); p.fait = !p.fait; }, 'a avancé dans l\'ordre du jour'); }),
  rmonte: v => fais(() => surReunion(cour().id, r => { const i = r.points.findIndex(x => x.id === v); if (i > 0) r.points.splice(i - 1, 0, r.points.splice(i, 1)[0]); }, 'a changé l\'ordre du jour')),
  rote: v => { const r = cour(), i = r.points.findIndex(x => x.id === v), p = r.points[i]; return fais(() => surReunion(r.id, x => { x.points = x.points.filter(y => y.id !== v); }, 'a retiré un point')).then(ok => ok && dit('Point retiré.', { fait: () => fais(() => surReunion(r.id, x => { x.points.splice(i, 0, p); }, 'a remis un point')) })); },
  rdec: async v => { if (await fais(gardeNotes) === false) return; const r = cour(); formDec('', r, r.points.find(p => p.id === v)); },
  rtache: async v => { if (await fais(gardeNotes) === false) return; const r = cour(), p = r.points.find(x => x.id === v); c.formTache('', null, { titre: p.t, note: `Décidé en réunion : ${r.titre}, ${date(r.date)}`, ap: (k, t, qui) => surReunion(r.id, x => { const y = x.points.find(z => z.id === v); (y.taches = y.taches || []).push({ k, t, qui: qui || '' }); }, 'a créé une tâche en réunion') }); },
  rcr: () => { const r = cour(); const d = fenetre(`<h2>Compte rendu</h2>${champ('cc', 'Relisez et corrigez avant de l\'envoyer', cr(r), { t: 'texte', n: 14, max: 19000 })}<p class="mut">C'est une base de travail. Le procès-verbal officiel se fait sur papier à en-tête.</p><div class="wrap fin"><button type="button" class="b1" id="c1">Envoyer par email</button><button type="button" class="b2" id="c2">Copier</button><button type="button" class="b2" data-x>Fermer</button></div>`, { large: true });
    d.querySelector('#c1').onclick = () => { const t = val(d, 'cc'); d.close(); c.redaction({ sujet: 'Compte rendu : ' + r.titre, texte: 'Bonjour,\n\nVoici le compte rendu de notre réunion.\n\n' + t }); };
    d.querySelector('#c2').onclick = async () => { try { await navigator.clipboard.writeText(val(d, 'cc')); dit('Compte rendu copié.'); } catch (e) { dit('La copie n\'est pas possible sur cet appareil.', { mal: 1 }); } }; },
  rodj: () => { const r = cour(); c.redaction({ sujet: 'Ordre du jour : ' + r.titre, texte: `Bonjour,\n\nVoici l'ordre du jour de notre prochaine réunion.\n\n${enTete(r)}\n\n${r.points.map((p, i) => `${i + 1}. ${p.t}`).join('\n')}\n` }); },
  gens: v => { c.ferme(); va('gens', v); }, gmail: v => c.redaction({ a: v }), geng: v => { const p = contacts().find(x => x.email === v); formEng('', { qui: p ? p.nom : v, email: v }); },
  gmsg: v => { const m = S.gr && S.gr.mails.find(x => c.cleBox(x) === v); if (m) ouvre(m); },
  fmsg: v => { const e = fil(S.arg).find(x => x.m && c.cleBox(x.m) === v); if (e) ouvre(e.m); }
};
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.bi; if (!k) return; const v = e.target.value;
  if (k === 'gq') { S.gq = v; clearTimeout(tempo); tempo = setTimeout(distant, 600); if (S.vue === 'chercher') rend(); else va('chercher'); } else if (k === 'pq') { S.pq = v; rend(); } else { brou[k] = v; if (k === 'dq') rend(); }
});
document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.bc === 'notes') setTimeout(() => fais(gardeNotes), 400); /* après le clic en cours, sinon il serait perdu */ });
document.addEventListener('submit', async e => {
  const k = e.target.dataset && e.target.dataset.bf; if (!k) return; e.preventDefault(); if (e.target._en) return; e.target._en = 1;
  try {
    if (k === 'gq') { clearTimeout(tempo); if (S.vue !== 'chercher') va('chercher'); distant(); }
    if (k === 'note' && await fais(() => note(brou.nv || ''))) { brou.nv = ''; rend(); }
    if (k === 'point') { const t = (brou.np || '').trim(); if (t && await fais(() => surReunion(cour().id, r => { r.points.push({ id: uid(), t: t.slice(0, 300), notes: '', fait: false }); }, 'a ajouté un point'))) { brou.np = ''; rend(); const n = document.getElementById('np'); if (n) n.focus(); } }
    if (k === 'teams') { const cle = S.arg, b = 't' + cle, t = (brou[b] || '').trim(), ch = chatDe(cle); if (t && ch && await fais(() => K.chatEnvoie(ch.id, t))) { brou[b] = ''; dit(DEMO ? 'Envoi simulé dans Teams.' : 'Message envoyé dans Teams.'); await litChat(cle); } }
  } finally { e.target._en = 0; }
});
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && S.pers && !document.querySelector('dialog[open]')) { e.preventDefault(); if (S.vue === 'chercher') document.getElementById('gq').select(); else va('chercher'); } });
// Fil Teams ouvert : relu toutes les 20 secondes
setInterval(() => { if (!DEMO && S.vue === 'gens' && S.arg && !document.hidden && S.etatT === 'ok' && chatDe(S.arg)) litChat(S.arg); }, 20000);
function arrive() { if (S.vue === 'gens' && S.arg && S.pers) litFil(S.arg); if (S.vue === 'chercher') setTimeout(() => { const n = document.getElementById('gq'); if (n) n.focus(); }, 30); gardeNotes().catch(x => dit(erreur(x), { mal: 1 })); }
const sale = () => !!(S.bu && S.bu.reunions.some(r => r.points.some(p => brou['n' + p.id] != null && brou['n' + p.id] !== p.notes)));
const vide = () => { Object.keys(brou).forEach(k => delete brou[k]); Object.assign(S, { cleFb: null, bu: null, buT: null, etatB: '', gq: '', gr: null, pq: '', fil: {}, teams: null, etatT: '', tmsg: {} }); };
const noteDecision = (texte, date, sujet) => change(b => { b.decisions.push({ id: uid(), par: S.moi.nom, texte, date, inst: INST[0], sujet }); }, 'a enregistré une décision');
return { peut, dates, attendre, noteDecision, controleRel, lit, pourJour, vNotes, vAttentes, vReunions, vChercher, vGens, actions, arrive, sale, garde: gardeNotes, vide, alertes, nDois: () => attentes().dois.filter(x => x.avant && x.avant < today()).length };
};
})();
