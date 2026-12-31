/* Espace ASSDCA : conseil d'administration. Candidatures, mandats, accueil d'un administrateur et assiduité, d'après les statuts.
   Les convocations restent dans Zeus. Aucun nom n'est écrit ici : les données sont dans « conseil.json », partagé seulement avec les personnes autorisées. */
(function () {
'use strict';
const { esc, today, addDays, court, uid, initiales, clone, adresseOk, pluriel, plat } = window.O;
/* Règles et numéros d'articles, pour chaque version des statuts. La seconde ne s'applique qu'après le vote de l'assemblée générale extraordinaire */
const STATUTS = {
  2024: { nom: 'Statuts du 27 janvier 2024', court: 'statuts de 2024', art: { candidat: '13', salarie: '14', mandat: '13', fonctions: '13', conseil: '13', convention: '13', registre: '13', ri: '16', budget: '11', formalites: '22' }, tresorier: false,
    presence: 'La moitié au moins des membres doit être présente.' },
  2027: { nom: 'Statuts révisés en 2027', court: 'statuts révisés', art: { candidat: '18', salarie: '22', mandat: '18', fonctions: '19', conseil: '18', convention: '18', registre: '18', ri: '23', budget: '16', formalites: '30' }, tresorier: true,
    presence: 'La moitié au moins des membres doit participer, sur place ou à distance.' }
};
const FONC = { '': 'Administrateur', president: 'Président', vice: 'Vice-président', secretaire: 'Secrétaire général', tresorier: 'Trésorier' };
const ETAPES = [['statuts', 'Lire les statuts', '', 'doc'], ['role', 'Comprendre le rôle du conseil', 'conseil', 'regles'], ['ri', 'Lire le règlement intérieur', 'ri', 'doc'], ['pv', 'Lire les derniers procès-verbaux', 'registre', 'doc'], ['budget', 'Voir le budget prévisionnel', 'budget', 'doc'], ['interets', 'Déclarer mes liens d\'intérêts', 'convention', 'interets']];
const DOCS = [['statuts', 'Statuts en vigueur'], ['ri', 'Règlement intérieur'], ['pv', 'Procès-verbaux du conseil'], ['budget', 'Budget prévisionnel']];
const COND = [['majeur', 'Majeur au jour de l\'élection', 'candidat'], ['anciennete', 'Membre depuis plus de 6 mois', 'candidat'], ['cotisation', 'À jour de cotisation', 'candidat'], ['nonSalarie', 'N\'est pas salarié de l\'association', 'salarie']];
const VIDE = () => ({ version: 1, statuts: '2024', assemblee: '', interets: false, docs: {}, membres: [], seances: [], historique: [] });

window.CONSEIL = function (c) {
const { S, K, DEMO, ic, tag, dit, erreur, garde, fais, rend, va, fenetre, champ, val, err, fin2, demandeOui } = c, G = window.GUARD;
Object.assign(S, { co: null, coT: null, etatC: '' });
const gere = () => c.admin(), peut = () => gere() || !!(S.pers && S.pers.conseil);
const date = d => d ? new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const ST = () => STATUTS[S.co.statuts] || STATUTS[2024], art = k => 'Article ' + ST().art[k];
const plus4 = d => d ? (+d.slice(0, 4) + 4) + (d.slice(4) === '-02-29' ? '-02-28' : d.slice(4)) : '';
const membre = id => S.co && S.co.membres.find(m => m.id === id), elus = () => S.co ? S.co.membres.filter(m => m.etat === 'elu') : [], moi = () => elus().find(m => m.email === S.moi.email);

async function lit() {
  if (!peut()) { S.co = null; return; }
  try { const r = await K.lisConseil(); S.co = Object.assign(VIDE(), r.data); S.coT = r.etag; S.etatC = 'ok'; }
  catch (e) { S.co = null; S.etatC = e.code === 403 ? 'Le fichier du conseil n\'est pas encore partagé avec vous. Demandez à un administrateur de l\'Espace de fermer puis rouvrir votre accès « Conseil d\'administration ».' : erreur(e); }
  rend();
}
async function change(fn, action) {
  if (!S.co) throw { msg: 'Les données du conseil ne sont pas ouvertes.' };
  for (let i = 0; i < 4; i++) {
    const d = clone(S.co); fn(d); d.historique = [{ q: new Date().toISOString(), par: S.moi.nom, action }, ...(d.historique || [])].slice(0, 300); garde(S.co, d);
    try { S.coT = await K.ecrisConseil(d, S.coT); S.co = d; return; }
    catch (e) { if (e.code !== 412) throw e; const r = await K.lisConseil(); S.co = Object.assign(VIDE(), r.data); S.coT = r.etag; }
  }
  throw { msg: 'Le fichier du conseil est très sollicité. Réessayez dans un instant.' };
}
const sur = (id, fn, action) => change(d => { const m = d.membres.find(x => x.id === id); if (!m) throw { msg: 'Cette fiche n\'existe plus.' }; fn(m, d); }, action);
// Le fichier doit exister avant d'être partagé
async function assure() { if (!S.coT) S.coT = await K.ecrisConseil(Object.assign(VIDE(), S.co), null); }

/* ---------- Calculs ---------- */
const etapes = () => ETAPES.filter(e => e[0] !== 'interets' || S.co.interets);
const faite = (m, k) => k === 'interets' ? !!(m.interets && m.interets.le) : !!(m.lus || {})[k];
const reste = m => etapes().filter(e => !faite(m, e[0])).length;
// Absences sans excuse à la suite, en partant de la séance la plus récente. Une présence ou une excuse remet le compte à zéro
function suite(m) { let n = 0; for (const s of S.co.seances.filter(x => x.date >= (m.elu || '')).sort((a, b) => a.date < b.date ? 1 : -1)) { const p = (s.p || {})[m.id]; if (!p) continue; if (p !== 'absent') break; n++; } return n; }
const limite = () => S.co.assemblee ? addDays(S.co.assemblee, -10) : '';
function recevable(m) { const x = m.cand || {}, f = []; if (!x.recue) f.push('date de réception de la lettre'); COND.forEach(([k, t]) => { if (!x[k]) f.push(t.charAt(0).toLowerCase() + t.slice(1)); }); return { retard: !!(x.recue && limite() && x.recue > limite()), manque: f }; }
function points() {
  if (!S.co) return []; const l = [], n = elus().length;
  elus().forEach(m => {
    const a = suite(m); if (a >= 3) l.push(['red', m.nom + ' : ' + a + ' absences sans excuse à la suite', 'Considéré comme démissionnaire. ' + art('conseil') + '. À constater par le conseil.', m.id]); else if (a === 2) l.push(['org', m.nom + ' : 2 absences sans excuse à la suite', 'À la troisième, la personne est considérée comme démissionnaire. ' + art('conseil') + '.', m.id]);
    if (m.fin && m.fin <= today()) l.push(['red', m.nom + ' : mandat terminé le ' + date(m.fin), 'Une nouvelle élection est nécessaire.', m.id]); else if (m.fin && m.fin <= addDays(today(), 120)) l.push(['org', m.nom + ' : mandat jusqu\'au ' + date(m.fin), 'À prévoir à l\'ordre du jour de l\'assemblée générale.', m.id]);
    if (m.provisoire) l.push(['org', m.nom + ' : remplacement provisoire', 'À confirmer par la prochaine assemblée générale. ' + art('mandat') + '.', m.id]);
  });
  if (n && n < 3) l.push(['red', 'Le conseil compte ' + pluriel(n, 'membre', 'membres'), 'Il en faut au moins 3. ' + art('mandat') + '.', '']); if (n > 10) l.push(['red', 'Le conseil compte ' + n + ' membres', 'Le maximum est de 10. ' + art('mandat') + '.', '']);
  if (n >= 3) { if (!elus().some(m => m.fonction === 'president')) l.push(['org', 'Aucun président n\'est désigné', 'Le conseil le désigne parmi ses membres. ' + art('fonctions') + '.', '']); if (!elus().some(m => m.fonction === 'vice')) l.push(['org', 'Aucun vice-président n\'est désigné', art('fonctions') + '.', '']); if (!elus().some(m => m.fonction === 'secretaire')) l.push(['org', 'Aucun secrétaire général n\'est désigné', art('fonctions') + '.', '']); }
  return l;
}
function pourJour() {
  if (!S.co) return []; const it = [], m = moi(), r = m ? reste(m) : 0;
  if (r) it.push({ k: 'ech', i: 'conseil', c: 'blu', t: 'Votre parcours d\'administrateur', s: 'Conseil d\'administration', e: tag(pluriel(r, 'étape', 'étapes'), 'gry'), g: 2, a: 'va', v: 'conseil' });
  if (gere()) points().filter(p => p[3]).forEach(p => it.push({ k: 'ech', i: 'conseil', c: 'org', t: p[1], s: 'Conseil d\'administration', e: tag('À voir', p[0]), g: p[0] === 'red' ? 0 : 2, a: 'coF', v: p[3] }));
  return it;
}

/* ---------- Écrans ---------- */
function vConseil() {
  if (!S.co) return `<h1>Conseil d'administration</h1><p class="mut vide">${esc(S.etatC && S.etatC !== 'ok' ? S.etatC : 'Lecture en cours…')}</p>`;
  if (S.arg.startsWith('m-') && gere()) return vFiche(S.arg.slice(2));
  const m = moi(), P = gere() ? points() : [], E = elus().sort((a, b) => ordre(a) - ordre(b) || a.nom.localeCompare(b.nom, 'fr'));
  return `<header class="tete"><div><h1>Conseil d'administration</h1><p class="mut">${esc(ST().nom)}. Les convocations restent dans Zeus.</p></div>${gere() ? `<button type="button" class="b1" data-a="coNeuf">${ic('plus', 18)}Ajouter</button>` : ''}</header>
  ${P.length ? `<h2 class="esp">À voir</h2><section class="card">${P.map(p => `<${p[3] ? `button type="button" data-a="coF" data-v="${p[3]}"` : 'div'} class="li"><span class="g"><b>${esc(p[1])}</b><span class="mut">${esc(p[2])}</span></span>${tag(p[0] === 'red' ? 'Important' : 'À prévoir', p[0])}</${p[3] ? 'button' : 'div'}>`).join('')}</section>` : ''}
  ${m ? `<div class="esp">${mandat(m)}${parcours(m, true)}</div>` : gere() ? '' : '<p class="mut vide">Aucun mandat n\'est enregistré à votre nom.</p>'}
  <h2 class="esp">Membres du conseil (${E.length})</h2><section class="card">${E.map(x => `<${gere() ? `button type="button" data-a="coF" data-v="${x.id}"` : 'div'} class="li"><span class="av">${esc(initiales(x.nom))}</span><span class="g"><b>${esc(x.nom)}</b><span class="mut">${FONC[x.fonction || '']}${x.fin ? ', mandat jusqu\'au ' + date(x.fin) : ''}</span></span>${gere() && reste(x) ? tag(pluriel(reste(x), 'étape restante', 'étapes restantes'), 'gry') : ''}</${gere() ? 'button' : 'div'}>`).join('') || '<p class="mut vide">Aucun membre enregistré.</p>'}</section>
  ${gere() ? vCandidats() + vSeances() + vReglagesC() : ''}`;
}
const ordre = m => ({ president: 0, vice: 1, secretaire: 2, tresorier: 3 }[m.fonction] ?? 4);
const mandat = m => { const a = suite(m); return `<section class="card pad"><span class="exp"><span class="av grand">${esc(initiales(m.nom))}</span><span class="g"><b>${esc(m.nom)}</b><span class="mut">${FONC[m.fonction || '']}</span></span></span><dl class="fic"><dt>${m.provisoire ? 'Désigné par le conseil le' : 'Élu le'}</dt><dd>${date(m.elu) || 'À compléter'}</dd><dt>Fin du mandat</dt><dd>${date(m.fin) || 'À compléter'}<br><span class="mut">${m.remplace ? 'Date du mandat remplacé' : 'Mandat de 4 ans'}, ${art('mandat').toLowerCase()}</span></dd><dt>Absences sans excuse, à la suite</dt><dd>${tag(a + ' sur 3', a >= 3 ? 'red' : a === 2 ? 'org' : 'grn')}</dd></dl></section>`; };
function parcours(m, mien) {
  const E = etapes(), n = E.filter(e => faite(m, e[0])).length;
  return `<h2 class="esp">${mien ? 'Mes premiers pas' : 'Parcours d\'accueil'}</h2><section class="card"><div class="ch"><div class="entre"><span class="mut">${n} sur ${E.length}</span>${n === E.length ? tag('Terminé', 'grn') : ''}</div><i class="barre"><i style="width:${Math.round(n / E.length * 100)}%"></i></i></div>${E.map(([k, t, a, g]) => {
    const f = faite(m, k), u = (S.co.docs || {})[k], qd = k === 'interets' ? (m.interets || {}).le : (m.lus || {})[k];
    return `<div class="li pas"><span class="ico ${f ? 't-grn' : 't-gry'}">${ic(f ? 'coche' : 'horloge', 18)}</span><span class="g"><b>${t}</b><span class="mut">${a ? art(a) : esc(ST().nom)}${f ? ', fait le ' + court(qd) : ''}${g === 'doc' && !u ? '. Document à ajouter' : ''}</span></span>${mien ? `<span class="wrap">${g === 'doc' && u ? `<a class="b2 pt" href="${esc(G.safeHref(u))}" target="_blank" rel="noopener noreferrer">Ouvrir</a>` : ''}${g === 'regles' ? '<button type="button" class="b2 pt" data-a="coRegles">Lire</button>' : ''}${g === 'interets' ? `<button type="button" class="b2 pt" data-a="coInt">${f ? 'Modifier' : 'Déclarer'}</button>` : `<button type="button" class="b2 pt" data-a="coLu" data-v="${k}" aria-pressed="${f}">${f ? 'Annuler' : 'C\'est fait'}</button>`}</span>` : ''}</div>`; }).join('')}</section>`;
}
function vCandidats() {
  const l = S.co.membres.filter(m => m.etat === 'candidat');
  return `<h2 class="esp">Candidatures (${l.length})</h2><section class="card">${S.co.assemblee && S.co.assemblee >= today() ? `<p class="ch mut"><span class="g">Assemblée du ${date(S.co.assemblee)} : lettres à recevoir au plus tard le ${date(limite())}. ${art('candidat')}.</span></p>` : ''}${l.map(m => { const r = recevable(m); return `<button type="button" class="li" data-a="coCand" data-v="${m.id}"><span class="av">${esc(initiales(m.nom))}</span><span class="g"><b>${esc(m.nom)}</b><span class="mut">${r.manque.length ? 'À vérifier : ' + esc(r.manque.join(', ')) : 'Lettre reçue le ' + date(m.cand.recue)}</span></span>${r.retard ? tag('Hors délai', 'red') : r.manque.length ? tag('Incomplète', 'org') : tag('Recevable', 'grn')}</button>`; }).join('') || '<p class="mut vide">Aucune candidature enregistrée.</p>'}</section>`;
}
function vSeances() {
  const l = S.co.seances.slice().sort((a, b) => a.date < b.date ? 1 : -1), an = today().slice(0, 4), n = l.filter(s => s.date.startsWith(an) && s.date <= today()).length;
  return `<h2 class="esp">Séances du conseil</h2><section class="card"><div class="ch entre"><span class="mut g">${an} : ${pluriel(n, 'séance notée', 'séances notées')}, 3 au moins par an. ${art('conseil')}.</span><button type="button" class="b2" data-a="coSeance" data-v="">Noter les présences</button></div>${l.slice(0, 12).map(s => { const v = Object.values(s.p || {}), k = x => v.filter(y => y === x).length; return `<button type="button" class="li" data-a="coSeance" data-v="${s.id}"><span class="g"><b>${date(s.date)}</b><span class="mut">${pluriel(k('present'), 'présent', 'présents')}, ${pluriel(k('excuse'), 'excusé', 'excusés')}, ${pluriel(k('absent'), 'absent sans excuse', 'absents sans excuse')}</span></span>${v.length ? tag(k('present') * 2 >= v.length ? 'Conseil valable' : 'Trop peu de présents', k('present') * 2 >= v.length ? 'grn' : 'red') : ''}</button>`; }).join('')}</section>`;
}
const vReglagesC = () => `<h2 class="esp">Réglages du conseil</h2><section class="card pad"><p><b>${esc(ST().nom)}</b><br><span class="mut">Les articles affichés viennent de cette version.</span></p><p class="mut">${DOCS.map(([k, t]) => t + ' : ' + ((S.co.docs || {})[k] ? 'lien enregistré' : 'à ajouter')).join('<br>')}<br>Déclaration de liens d'intérêts : ${S.co.interets ? 'active' : 'arrêtée'}</p><div class="wrap"><button type="button" class="b2" data-a="coReg">Modifier les réglages</button></div></section>`;
function vFiche(id) {
  const m = membre(id); if (!m || m.etat !== 'elu') return '<button type="button" class="b2" data-a="va" data-v="conseil">Retour au conseil</button><p class="mut vide">Cette fiche n\'existe plus.</p>';
  const p = m.email && S.acces.personnes.find(x => x.email === m.email), ouvert = p && (p.acces === 'admin' || p.conseil), i = m.interets;
  return `<div class="wrap"><button type="button" class="b2" data-a="va" data-v="conseil">Retour au conseil</button></div><div class="esp">${mandat(m)}</div>
  <div class="wrap esp"><button type="button" class="b1" data-a="coMod" data-v="${m.id}">Modifier</button>${m.email ? `<button type="button" class="b2" data-a="coMail" data-v="${m.id}">Préparer l'email d'accueil</button>` : ''}<button type="button" class="b3" data-a="coFin" data-v="${m.id}">Fin de mandat</button></div>
  ${ouvert ? '' : `<div class="avis esp"><span>${m.email ? 'Cette personne ne peut pas encore ouvrir la page du conseil.' : 'Ajoutez son adresse de l\'association pour lui ouvrir l\'accès.'}</span>${m.email ? `<button type="button" class="b2" data-a="annuP" data-v="${esc(m.email)}">Ouvrir l'accès</button>` : ''}</div>`}
  ${parcours(m, m.email === S.moi.email)}
  ${S.co.interets ? `<h2 class="esp">Liens d'intérêts</h2><section class="card pad"><p>${i && i.le ? (i.rien ? 'Aucun lien déclaré' : esc(i.texte)) + `<br><span class="mut">Déclaré le ${date(i.le)}</span>` : '<span class="mut">Pas encore déclaré.</span>'}</p></section>` : ''}`;
}

/* ---------- Fenêtres ---------- */
const regles = () => { const s = ST(); return [
  ['Composition', 'De 3 à 10 membres, élus pour quatre ans au scrutin secret par l\'assemblée générale.', 'mandat'],
  ['Fonctions', 'Le conseil désigne un président, un ou plusieurs vice-présidents et un secrétaire général' + (s.tresorier ? ', et s\'il le souhaite un trésorier' : '') + '.', 'fonctions'],
  ['Réunions', 'Au moins trois par an, sur convocation écrite du président ou à la demande de la moitié des membres.', 'conseil'],
  ['Présence', s.presence, 'conseil'],
  ['Vote', 'À la majorité des membres présents, et seulement sur les questions de l\'ordre du jour. En cas d\'égalité, la voix du président l\'emporte.', 'conseil'],
  ['Absences', 'Trois séances manquées à la suite sans excuse valent démission.', 'conseil'],
  ['Contrats', 'Un contrat entre l\'association et l\'entreprise d\'un administrateur ou d\'un proche doit être autorisé par le conseil, puis présenté à l\'assemblée générale.', 'convention'],
  ['Procès-verbaux', 'Les décisions sont inscrites au registre et signées par le président et le secrétaire.', 'registre']]; };
function voirRegles() {
  const m = moi(), f = m && faite(m, 'role'), d = fenetre(`<h2>Le rôle du conseil</h2><p class="mut">Résumé des ${esc(ST().court)}. Le texte des statuts fait foi.</p>${regles().map(r => `<div class="note"><b>${r[0]}</b><br>${esc(r[1])} <span class="mut">${art(r[2])}.</span></div>`).join('')}<div class="wrap fin">${m && !f ? '<button type="button" class="b1" id="rl">J\'ai lu</button>' : ''}<button type="button" class="b2" data-x>Fermer</button></div>`);
  const b = d.querySelector('#rl'); if (b) b.onclick = () => { d.close(); actions.coLu('role'); };
}
function formInterets() {
  const m = moi(); if (!m) return; const i = m.interets || {};
  const d = fenetre(`<h2>Mes liens d'intérêts</h2><p>Indiquez toute entreprise que vous, votre conjoint ou un proche dirigez et qui pourrait passer un contrat avec l'association.</p><p class="mut">${art('convention')} : un tel contrat doit être autorisé par le conseil. La déclaration elle-même est une règle interne. Elle est gardée dans un fichier partagé avec les membres du conseil qui utilisent l'Espace.</p><label class="case"><input type="checkbox" id="i0"${i.rien ? ' checked' : ''}>Je n'ai aucun lien à déclarer</label>${champ('i1', 'Entreprise et lien', i.texte || '', { t: 'texte', n: 4, max: 1500 })}${fin2('Enregistrer')}`, { ok: async () => {
    const rien = d.querySelector('#i0').checked, t = val(d, 'i1'); if (!rien && !t) return err(d, 'Décrivez le lien, ou cochez « aucun lien à déclarer ».'); if (rien && t) return err(d, 'Effacez le texte, ou décochez « aucun lien à déclarer ».');
    await sur(m.id, x => { x.interets = { le: today(), rien, texte: t }; }, 'a mis à jour sa déclaration de liens d\'intérêts'); dit('Déclaration enregistrée.');
  } });
}
/* Choix dans l'annuaire : les premières lettres du prénom, du nom ou de l'adresse suffisent, sans accent. Le nom et l'adresse sont remplis ensemble */
const LISTE = '<div class="prop" id="cop" role="listbox" aria-label="Personnes de l\'annuaire" hidden></div>';
function proposeP(d, idN, idE, id) {
  const n = d.querySelector('#' + idN), e = d.querySelector('#' + idE), z = d.querySelector('#cop'); let l = [], k = -1;
  n.setAttribute('role', 'combobox'); n.setAttribute('aria-controls', 'cop'); n.setAttribute('aria-expanded', 'false'); n.setAttribute('autocomplete', 'off'); n.placeholder = 'Premières lettres du nom';
  const ferme = () => { z.hidden = true; k = -1; n.setAttribute('aria-expanded', 'false'); n.removeAttribute('aria-activedescendant'); };
  const prend = x => { if (emailPris(x.email, id)) return; n.value = x.nom; e.value = x.email; ferme(); n.dispatchEvent(new Event('change', { bubbles: true })); };
  const montre = () => {
    const m = plat(n.value).split(/\s+/).filter(Boolean); if (!m.length) return ferme();
    l = c.gens().filter(x => { const t = plat(x.nom).split(/[\s'-]+/).concat(plat(x.email)); return m.every(y => t.some(w => w.startsWith(y))); }).slice(0, 8); k = -1;
    const etat = S.etatU === 'lit' ? 'Lecture de l\'annuaire…' : S.etatU === 'ok' ? (l.length ? '' : 'Personne à ce nom dans l\'annuaire. Vous pouvez continuer à écrire le nom.') : 'Annuaire non lu : seules les personnes qui ont déjà accès à l\'Espace sont proposées. Ouvrez Réglages > Annuaire pour l\'autoriser.';
    z.innerHTML = l.map((x, i) => { const pris = emailPris(x.email, id); return `<button type="button" role="option" id="co-${i}" data-i="${i}" tabindex="-1" aria-selected="false"${pris ? ' disabled' : ''}><b>${esc(x.nom)}</b><span class="mut">${esc(x.email)}${pris ? ', déjà enregistré' : ''}</span></button>`; }).join('') + (etat ? `<p class="mut">${etat}</p>` : ''); z.hidden = false; n.setAttribute('aria-expanded', 'true');
  };
  n.addEventListener('input', montre); n.addEventListener('blur', () => setTimeout(() => { if (!z.contains(document.activeElement)) ferme(); }, 150));
  z.addEventListener('pointerdown', ev => ev.preventDefault()); z.addEventListener('click', ev => { const b = ev.target.closest('[data-i]'); if (b) prend(l[+b.dataset.i]); });
  n.addEventListener('keydown', ev => {
    if (z.hidden) return; const b = [...z.querySelectorAll('[data-i]:not(:disabled)')];
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); return ferme(); }
    if (ev.key === 'Enter' && k >= 0) { ev.preventDefault(); return prend(l[+b[k].dataset.i]); }
    if (!['ArrowDown', 'ArrowUp'].includes(ev.key) || !b.length) return; ev.preventDefault(); k = (k + (ev.key === 'ArrowDown' ? 1 : -1) + b.length + (k < 0 && ev.key === 'ArrowUp' ? 1 : 0)) % b.length; b.forEach((x, i) => x.setAttribute('aria-selected', String(i === k))); n.setAttribute('aria-activedescendant', b[k].id); b[k].scrollIntoView({ block: 'nearest' });
  });
  if (S.etatU !== 'ok') c.litGens().then(() => { if (d.open && !z.hidden) montre(); });
}
const emailPris = (e, id) => e && S.co.membres.some(m => m.email === e && m.id !== id);
function formCand(id) {
  const m = membre(id) || { nom: '', email: '', cand: {} }, x = m.cand || {};
  const d = fenetre(`<h2>${id ? 'Candidature' : 'Nouvelle candidature'}</h2>${champ('k1', 'Nom et prénom', m.nom, { max: 120 })}${LISTE}${champ('k2', 'Adresse de l\'association (facultatif)', m.email, { t: 'email' })}${champ('k3', 'Lettre reçue le', x.recue || '', { t: 'date' })}<div class="pile1">${COND.map(([k, t, a]) => `<label class="case"><input type="checkbox" id="k-${k}"${x[k] ? ' checked' : ''}><span>${t}<br><span class="mut">${art(a)}</span></span></label>`).join('')}</div>${fin2('Enregistrer', id ? '<button type="button" class="b1" id="kq">Élu</button><button type="button" class="b3" id="kx">Retirer</button>' : '')}`, { ok: async () => { if (await garder() === false) return false; dit('Candidature enregistrée.'); } });
  const garder = async () => {
    const nom = val(d, 'k1'), email = val(d, 'k2').toLowerCase(), cand = { recue: val(d, 'k3') }; COND.forEach(([k]) => { cand[k] = d.querySelector('#k-' + k).checked; });
    if (!nom) return err(d, 'Indiquez un nom.'); if (email && !adresseOk(email)) return err(d, 'Cette adresse n\'est pas valide.'); if (emailPris(email, id)) return err(d, 'Une autre fiche utilise déjà cette adresse.');
    await change(y => { const z = y.membres.find(w => w.id === id); if (z) Object.assign(z, { nom, email, cand }); else y.membres.push({ id: uid(), etat: 'candidat', nom, email, cand }); }, (id ? 'a modifié la candidature de ' : 'a enregistré la candidature de ') + nom);
  };
  proposeP(d, 'k1', 'k2', id); if (!id) return;
  d.querySelector('#kx').onclick = async () => { if (await demandeOui('Retirer cette candidature ?', 'La fiche de ' + m.nom + ' sera effacée.', 'Retirer')) fais(async () => { await change(y => { y.membres = y.membres.filter(w => w.id !== id); }, 'a retiré une candidature'); d.close(); }, 'Candidature retirée.'); };
  d.querySelector('#kq').onclick = () => fais(async () => { if (await garder() === false) return; const r = recevable(membre(id)); if ((r.retard || r.manque.length) && !await demandeOui('Candidature non recevable', (r.retard ? 'La lettre est arrivée après la date limite. ' : '') + (r.manque.length ? 'Il manque : ' + r.manque.join(', ') + '. ' : '') + art('candidat') + '. Voulez-vous continuer ?', 'Continuer')) return; d.close(); setTimeout(() => formMembre(id), 80); });
}
function formMembre(id) {
  const m = membre(id) || { nom: '', email: '' }, neuf = m.etat !== 'elu', def = S.co.assemblee && S.co.assemblee <= addDays(today(), 60) ? S.co.assemblee : today(), F = Object.entries(FONC).filter(([k]) => k !== 'tresorier' || ST().tresorier || m.fonction === 'tresorier');
  const d = fenetre(`<h2>${neuf ? 'Ouvrir un mandat' : 'Modifier le mandat'}</h2>${champ('m1', 'Nom et prénom', m.nom, { max: 120 })}${LISTE}${champ('m2', 'Adresse de l\'association', m.email || '', { t: 'email' })}${champ('m6', 'Origine du mandat', m.remplace ? (m.provisoire ? 'prov' : 'rempl') : 'elu', { o: [['elu', 'Élu par l\'assemblée générale'], ['prov', 'Remplacement provisoire, décidé par le conseil'], ['rempl', 'Remplacement confirmé par l\'assemblée générale']] })}${champ('m3', 'Date', m.elu || def, { t: 'date' })}${champ('m4', 'Fin du mandat', m.fin || plus4(m.elu || def), { t: 'date' })}<p class="mut" id="m7"></p>${champ('m5', 'Fonction, désignée par le conseil', m.fonction || '', { o: F })}${fin2('Enregistrer')}`, { ok: async () => {
    const o = val(d, 'm6'), x = { nom: val(d, 'm1'), email: val(d, 'm2').toLowerCase(), elu: val(d, 'm3'), fin: val(d, 'm4'), fonction: val(d, 'm5'), remplace: o !== 'elu', provisoire: o === 'prov' };
    if (!x.nom || !x.elu || !x.fin) return err(d, 'Indiquez le nom et les deux dates.'); if (x.email && !adresseOk(x.email)) return err(d, 'Cette adresse n\'est pas valide.'); if (x.fin <= x.elu) return err(d, 'La fin du mandat doit être après son début.'); if (o === 'elu' && x.fin > addDays(plus4(x.elu), 62)) return err(d, 'Un mandat dure quatre ans. ' + art('mandat') + '.'); if (emailPris(x.email, id)) return err(d, 'Une autre fiche utilise déjà cette adresse.');
    if (['president', 'secretaire'].includes(x.fonction)) { const a = elus().find(y => y.id !== id && y.fonction === x.fonction); if (a) return err(d, FONC[x.fonction] + ' : cette fonction est déjà tenue par ' + a.nom + '.'); }
    if (neuf && elus().length >= 10) return err(d, 'Le conseil compte déjà 10 membres, le maximum. ' + art('mandat') + '.');
    let k = id; await change(y => { const z = y.membres.find(w => w.id === id); if (z) { Object.assign(z, x, { etat: 'elu' }); delete z.cand; } else { k = uid(); y.membres.push(Object.assign({ id: k, etat: 'elu', lus: {} }, x)); } }, (neuf ? 'a ouvert le mandat de ' : 'a modifié le mandat de ') + x.nom); dit(neuf ? 'Mandat ouvert.' : 'Mandat enregistré.'); if (neuf) va('conseil', 'm-' + k);
  } });
  proposeP(d, 'm1', 'm2', id);
  let main = !!m.fin; d.querySelector('#m4').addEventListener('input', () => { main = true; }); const maj = () => { const o = val(d, 'm6'); if (o === 'elu' && !main) d.querySelector('#m4').value = plus4(val(d, 'm3')); d.querySelector('#m7').textContent = o === 'elu' ? 'Quatre ans. Ajustez à la date de l\'assemblée générale quand elle est connue. ' + art('mandat') + '.' : 'Reprenez la date de fin du mandat de la personne remplacée. ' + art('mandat') + '.'; }; d.querySelector('#m3').addEventListener('change', maj); d.querySelector('#m6').addEventListener('change', maj); maj();
}
function formSeance(id) {
  const s = S.co.seances.find(x => x.id === id) || { date: today(), p: {} }, O3 = [['present', 'Présent'], ['excuse', 'Excusé'], ['absent', 'Absent sans excuse']], l = S.co.membres.filter(m => m.etat === 'elu' || (s.p || {})[m.id]);
  if (!l.length) return dit('Enregistrez d\'abord les membres du conseil.', { mal: 1 });
  const d = fenetre(`<h2>${id ? 'Présences' : 'Noter les présences'}</h2>${champ('q0', 'Date de la séance', s.date, { t: 'date' })}${l.map(m => champ('q-' + m.id, esc(m.nom), (s.p || {})[m.id] || (id ? '' : 'present'), { o: [...(id && !(s.p || {})[m.id] ? [['', 'Non concerné']] : []), ...O3] })).join('')}${fin2('Enregistrer', id ? '<button type="button" class="b3" id="qx">Supprimer</button>' : '')}`, { ok: async () => {
    const q = val(d, 'q0'), p = {}; Object.entries(s.p || {}).forEach(([k, v]) => { if (!membre(k)) p[k] = v; }); // présences de personnes parties
     if (!q) return err(d, 'Indiquez la date.'); if (q > today()) return err(d, 'Les présences se notent après la séance.'); if (S.co.seances.some(x => x.date === q && x.id !== id)) return err(d, 'Une séance est déjà notée à cette date.');
    l.forEach(m => { const v = val(d, 'q-' + m.id); if (v && q >= (m.elu || '')) p[m.id] = v; }); if (!Object.keys(p).length) return err(d, 'Aucun mandat n\'était ouvert à cette date.');
    await change(y => { const z = y.seances.find(w => w.id === id); if (z) Object.assign(z, { date: q, p }); else y.seances.push({ id: uid(), date: q, p }); }, 'a noté les présences du ' + date(q)); dit('Présences enregistrées.');
  } });
  const b = d.querySelector('#qx'); if (b) b.onclick = async () => { if (await demandeOui('Supprimer cette séance ?', 'Les présences du ' + date(s.date) + ' seront effacées.', 'Supprimer')) fais(async () => { await change(y => { y.seances = y.seances.filter(w => w.id !== id); }, 'a supprimé une séance'); d.close(); }, 'Séance supprimée.'); };
}
function formReg() {
  const o = S.co, D = o.docs || {};
  const d = fenetre(`<h2>Réglages du conseil</h2>${champ('g1', 'Prochaine assemblée générale', o.assemblee || '', { t: 'date' })}${champ('g2', 'Statuts en vigueur', o.statuts, { o: Object.entries(STATUTS).map(([k, s]) => [k, s.nom]) })}<h3>Documents à lire</h3>${DOCS.map(([k, t]) => champ('g-' + k, t, D[k] || '', { max: 900, ph: 'Lien SharePoint, https://' })).join('')}<label class="case"><input type="checkbox" id="g3"${o.interets ? ' checked' : ''}><span>Demander une déclaration de liens d'intérêts<br><span class="mut">Les statuts ne la prévoient pas : à activer après l'accord du conseil.</span></span></label>${fin2('Enregistrer')}`, { ok: async () => {
    const docs = {}; for (const [k, t] of DOCS) { const u = val(d, 'g-' + k); if (u) { const g = /^https:\/\//i.test(u) ? G.checkUrl(u, true) : 'il doit commencer par https://'; if (g) return err(d, t + ', lien refusé : ' + g + '.'); docs[k] = u; } }
    const statuts = val(d, 'g2'); if (statuts !== o.statuts && !await demandeOui('Changer de statuts ?', statuts === '2027' ? 'Ne continuez que si l\'assemblée générale extraordinaire a voté les nouveaux statuts. Tous les articles affichés changeront, et chacun devra relire les statuts.' : 'Les articles affichés redeviendront ceux de 2024.', 'Changer')) return false;
    await change(y => { if (y.statuts !== statuts) y.membres.forEach(m => { if (m.lus) { delete m.lus.statuts; delete m.lus.role; } }); Object.assign(y, { assemblee: val(d, 'g1'), statuts, docs, interets: d.querySelector('#g3').checked }); }, 'a modifié les réglages du conseil'); dit('Réglages enregistrés.');
  } });
}
function formFin(id) {
  const m = membre(id), d = fenetre(`<h2>Fin de mandat</h2><p>La fiche de ${esc(m.nom)}, son parcours et sa déclaration seront effacés. Le nombre de présents à chaque séance reste.</p>${champ('f1', 'Motif', 'terme', { o: [['terme', 'Mandat arrivé à son terme'], ['demission', 'Démission'], ['absences', 'Trois absences sans excuse'], ['exclusion', 'Exclusion de l\'association'], ['autre', 'Autre motif']] })}<p class="mut">En cas de départ avant la fin, le conseil peut pourvoir au remplacement en attendant l'assemblée générale. ${art('mandat')}. Le président déclare le changement en préfecture. ${art('formalites')}.</p>${fin2('Terminer le mandat')}`, { ok: async () => {
    const mo = d.querySelector('#f1').selectedOptions[0].textContent; await change(y => { y.membres = y.membres.filter(w => w.id !== id); }, 'a terminé un mandat : ' + mo.toLowerCase()); va('conseil');
    const p = S.acces.personnes.find(x => x.email === m.email && x.conseil && x.acces !== 'admin'); if (p) setTimeout(async () => { if (await demandeOui('Fermer aussi son accès ?', p.nom + ' peut encore ouvrir la page du conseil.', 'Fermer l\'accès')) c.acces(p.email); }, 90); else dit('Mandat terminé.');
  } });
}
const actions = {
  coF: v => va('conseil', 'm-' + v), coRegles: voirRegles, coInt: formInterets, coCand: formCand, coSeance: formSeance, coReg: formReg, coMod: formMembre, coFin: formFin,
  coNeuf: () => { const d = fenetre('<h2>Ajouter</h2><div class="choixd"><button type="button" class="b1 g0" id="n1">Une candidature</button><button type="button" class="b2 g0" id="n2">Un administrateur déjà en fonction</button></div><div class="wrap fin"><button type="button" class="b2" data-x>Annuler</button></div>'), f = g => () => { d.close(); setTimeout(() => g(''), 80); }; d.querySelector('#n1').onclick = f(formCand); d.querySelector('#n2').onclick = f(formMembre); },
  coLu: k => { const m = moi(); if (!m) return; const f = faite(m, k); return fais(() => sur(m.id, x => { x.lus = x.lus || {}; if (f) delete x.lus[k]; else x.lus[k] = today(); }, 'a mis à jour son parcours'), f ? 'Étape à refaire.' : 'Étape enregistrée.'); },
  coMail: v => { const m = membre(v), p = String(m.nom).trim().split(/\s+/), pr = p.find(x => /[a-zà-ÿ]/.test(x)) || p[0]; c.redaction({ a: m.email, sujet: 'Bienvenue au conseil d\'administration de l\'ASSDCA', texte: `Bonjour ${pr},\n\nBienvenue au conseil d'administration. Votre mandat court jusqu'au ${date(m.fin)}.\n\nPour bien commencer, un parcours vous attend dans l'Espace ASSDCA, page « Conseil » :\n${etapes().map(e => '- ' + e[1].charAt(0).toLowerCase() + e[1].slice(1)).join(' ;\n')}.\n\n${location.origin + location.pathname.replace(/index\.html$/, '')}#conseil\n\nLe conseil se réunit au moins trois fois par an. Si vous ne pouvez pas venir, prévenez-nous : trois absences sans excuse à la suite valent démission, selon nos statuts.\n\nJe reste disponible pour répondre à vos questions.` }); }
};
const vide = () => Object.assign(S, { co: null, coT: null, etatC: '' });
const dateAssemblee = d => change(x => { x.assemblee = d; }, 'a changé la date de l\'assemblée');
return { peut, lit, assure, dateAssemblee, pourJour, vConseil, actions, vide, nb: () => gere() && S.co ? points().length : 0 };
};
})();
