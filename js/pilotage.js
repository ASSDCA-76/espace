/* Espace ASSDCA : préparation de l'assemblée générale et tableau de bord CAP 2031.
   Aucun nom ni contenu réel ici : les données sont dans « assemblee.json » et « cap2031.json », chacun partagé seulement avec les personnes autorisées. */
(function () {
'use strict';
const { esc, today, addDays, court, uid, initiales, clone, pluriel, plat } = window.O;
/* Étapes proposées. Le nombre de jours est compté à partir de l'assemblée. « max » : date limite fixée par les statuts, on ne peut pas la dépasser.
   Articles des statuts du 27 janvier 2024 */
const MODELE = [
  ['date', 'Fixer la date et réserver la salle', -90, '10', 'président'],
  ['odj', 'Arrêter l\'ordre du jour avec le conseil', -45, '13', 'président', 'Ordre du jour'],
  ['appel', 'Appeler les candidatures au conseil', -40, '13', 'secrétaire général'],
  ['membres', 'Mettre à jour la liste des membres à jour de cotisation', -30, '10', 'secrétaire général', 'Liste des membres'],
  ['financier', 'Préparer le rapport financier', -30, '11', 'responsable des finances', 'Rapport financier'],
  ['activite', 'Rédiger le rapport d\'activité', -25, '11', 'secrétaire général', 'Rapport d\'activité'],
  ['moral', 'Rédiger le rapport moral', -20, '11', 'président', 'Rapport moral'],
  ['budget', 'Préparer le budget prévisionnel', -20, '11', 'responsable des finances', 'Budget prévisionnel'],
  ['verif', 'Faire vérifier les comptes par les deux vérificateurs', -15, '19', 'vérificateurs aux comptes', 'Avis des vérificateurs'],
  ['convoc', 'Préparer la convocation et le modèle de pouvoir', -15, '10', 'secrétaire général', 'Convocation et pouvoir'],
  ['envoi', 'Envoyer les convocations', -10, '10', 'secrétaire général', '', -10],
  ['candidats', 'Clore les candidatures et établir la liste', -10, '13', 'président', 'Liste des candidats', -10],
  ['dispo', 'Mettre les rapports et les comptes à disposition des membres', -10, '19', 'secrétaire général'],
  ['vote', 'Préparer et essayer le vote', -5, '11', 'responsable du vote'],
  ['emarge', 'Préparer la feuille d\'émargement et les pouvoirs reçus', -1, '10', 'secrétaire général', 'Feuille d\'émargement'],
  ['jour', 'Vérifier le quorum et tenir l\'assemblée', 0, '10', 'président'],
  ['bureau', 'Réunir le nouveau conseil pour désigner les fonctions', 7, '13', 'président'],
  ['pv', 'Rédiger et faire signer le procès-verbal', 15, '11', 'secrétaire général', 'Procès-verbal'],
  ['suite', 'Répartir les décisions votées et leur suivi', 15, '13', 'président'],
  ['prefecture', 'Déclarer les changements de dirigeants en préfecture', 90, '22', 'président', 'Récépissé', 90]
];
const REGLES = [
  ['Convocation', 'Au moins 10 jours avant l\'assemblée, par email, courrier, affichage ou presse.', '10'],
  ['Candidatures', 'Par lettre au président, au moins 10 jours avant. Le candidat est majeur, membre depuis plus de 6 mois et à jour de cotisation.', '13'],
  ['Présence nécessaire', 'Au moins la moitié des membres ayant le droit de vote, plus un.', '10'],
  ['Si nous ne sommes pas assez', 'Une nouvelle assemblée est convoquée sous 4 semaines. Elle peut alors décider sans condition de présence.', '10'],
  ['Pouvoirs', 'Deux au maximum par membre présent et à jour de cotisation.', '10'],
  ['Rapports', 'Rapport moral, rapport d\'activité, rapport financier et budget prévisionnel, tous soumis au vote.', '11'],
  ['Vérification des comptes', 'Par deux membres élus pour un an.', '19'],
  ['Votes', 'À main levée, sauf si un quart des présents demande le vote secret. L\'élection du conseil est toujours secrète.', '11'],
  ['Ordre du jour', 'On vote seulement sur les points inscrits. Le président de séance peut proposer un changement, avec l\'accord de la majorité.', '10'],
  ['Assemblée extraordinaire', 'Pour modifier les statuts : majorité des deux tiers, à bulletin secret.', '12']
];
/* Étapes propres à l'application de vote. « lie » : ouvre cette application */
const MODELE_VOTE = [
  ['v-adherents', 'Importer la liste des adhérents dans l\'application de vote', -16, '', 'secrétaire général'],
  ['v-papier', 'Imprimer et poster les convocations des adhérents sans email', -12, '10', 'secrétaire général', '', -10],
  ['v-rappels', 'Programmer les rappels par email', -9, '', 'secrétaire général']
];
const LIES = ['v-adherents', 'v-papier', 'v-rappels', 'envoi', 'vote', 'emarge'];
/* Points que l'ordre du jour doit contenir d'après les statuts, et l'étape qui prépare chacun */
const POINTS = [[/rapport moral/, 'Rapport moral', 'moral'], [/rapport d.?activite/, 'Rapport d\'activité', 'activite'], [/rapport financier/, 'Rapport financier', 'financier'], [/budget previsionnel/, 'Budget prévisionnel', 'budget'], [/verificateur/, 'Élection des vérificateurs aux comptes', ''], [/election .*conseil/, 'Élection du conseil d\'administration', 'candidats', 1]];
const ETATS = { gris: ['Pas commencé', 'gry', '#98A2B3'], vert: ['Comme prévu', 'grn', '#067647'], orange: ['À surveiller', 'org', '#B54708'], rouge: ['À décider', 'red', '#B42318'] };
const VAG = () => ({ version: 1, date: '', heure: '', lieu: '', statuts: '2024', etapes: [], passees: [], historique: [] });
const VCAP = () => ({ version: 1, vote: '', chantiers: [], historique: [] });

window.PILOTAGE = function (c) {
const { S, K, ic, tag, dit, erreur, garde, fais, rend, va, fenetre, champ, val, err, fin2, demandeOui } = c, G = window.GUARD;
const Z = { assemblee: { vide: VAG, nom: 'de l\'assemblée' }, cap: { vide: VCAP, nom: 'CAP 2031' } };
const init = () => { for (const k in Z) { S['d_' + k] = null; S['t_' + k] = null; S['e_' + k] = ''; } S.vo = null; S.etatV = ''; }; init();
const gere = () => c.admin(), peut = k => gere() || !!(S.pers && S.pers[k]);
const AG = () => S.d_assemblee, CAP = () => S.d_cap;
const date = d => d ? new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ') : '';
const ecart = d => Math.round((new Date(d + 'T12:00') - new Date(today() + 'T12:00')) / 864e5);
const sain = (...l) => { for (const t of l) { const g = G.checkString(t); if (g) throw { msg: 'Texte refusé par la sécurité : ' + g + '.' }; } };

/* ---------- Lecture et enregistrement ---------- */
async function litUn(k) {
  if (!peut(k)) { S['d_' + k] = null; return; }
  try { const r = await K.lisPilotage(k); S['d_' + k] = Object.assign(Z[k].vide(), r.data); S['t_' + k] = r.etag; S['e_' + k] = 'ok'; }
  catch (e) { S['d_' + k] = null; S['e_' + k] = e.code === 403 ? 'Le fichier n\'est pas encore partagé avec vous. Demandez à un administrateur de l\'Espace de fermer puis rouvrir votre accès à cet écran.' : erreur(e); }
  rend();
}
const lit = async () => { await Promise.all(Object.keys(Z).map(litUn)); await litVote(); };
/* Application de vote : la date, le lieu et l'ordre du jour y sont déjà réglés, on les reprend au lieu de les ressaisir */
const MOISL = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'];
const dateFr = t => { const m = /(\d{1,2})(?:er)?\s+([a-z]+)\s+(\d{4})/.exec(plat(t || '')), i = m ? MOISL.indexOf(m[2]) : -1; return i < 0 ? '' : m[3] + '-' + String(i + 1).padStart(2, '0') + '-' + m[1].padStart(2, '0'); };
async function litVote() {
  if (!peut('assemblee')) { S.vo = null; return; }
  try {
    const k = AG() && /^[0-9a-f]{48}$/.test(AG().cleVote || '') ? AG().cleVote : '', v = await K.lisVote(k); S.voCle = v ? v._cle || 'ok' : ''; if (!v || !v.date_ag || isNaN(new Date(v.date_ag))) { S.vo = null; S.etatV = v === null ? '' : 'vide'; return; }
    const p = new Date(v.date_ag).toLocaleString('sv-SE', { timeZone: 'Europe/Paris' }), T = x => String(x == null ? '' : x).slice(0, 300);
    S.vo = { titre: T(v.titre), date: p.slice(0, 10), heure: p.slice(11, 16), accueil: T(v.accueil), lieu: T(v.lieu), adresse: T(v.adresse), odj: (Array.isArray(v.odj) ? v.odj : []).slice(0, 40).map(T), cand: T(v.candidatures), diner: T(v.diner_limite), prix: T(v.diner_prix) }; S.etatV = 'ok';
  } catch (e) { S.vo = null; S.etatV = 'panne'; }
  rend();
}
const voteBon = () => S.vo && S.vo.date >= today() ? S.vo : null, lieuV = v => [v.lieu, v.adresse].filter(Boolean).join(', ').slice(0, 200);
// Étapes de l'application de vote qui manquent à la liste
function neuvesV(ag) {
  const v = voteBon(); if (!v || v.date !== ag.date) return []; const deja = new Set(ag.etapes.map(e => e.k)), sauf = new Set(ag.sansVote || []), l = MODELE_VOTE.slice(), f = dateFr(v.diner), n = f ? Math.round((new Date(f + 'T12:00') - new Date(ag.date + 'T12:00')) / 864e5) : 1;
  if (n < 0) l.push(['v-diner', 'Clore les inscriptions au dîner', n, '', 'secrétaire général']); return poseE(l.filter(x => !deja.has(x[0]) && !sauf.has(x[0])));
}
async function change(k, fn, action) {
  if (!S['d_' + k]) throw { msg: 'Les données ' + Z[k].nom + ' ne sont pas ouvertes.' };
  for (let i = 0; i < 4; i++) {
    const d = clone(S['d_' + k]); fn(d); d.historique = [{ q: new Date().toISOString(), par: S.moi.nom, action }, ...(d.historique || [])].slice(0, 300); garde(S['d_' + k], d);
    try { S['t_' + k] = await K.ecrisPilotage(k, d, S['t_' + k]); S['d_' + k] = d; return; }
    catch (e) { if (e.code !== 412) throw e; const r = await K.lisPilotage(k); S['d_' + k] = Object.assign(Z[k].vide(), r.data); S['t_' + k] = r.etag; }
  }
  throw { msg: 'Le fichier est très sollicité. Réessayez dans un instant.' };
}
// Le fichier doit exister avant d'être partagé
async function assure(k) { if (!S['t_' + k]) S['t_' + k] = await K.ecrisPilotage(k, Object.assign(Z[k].vide(), S['d_' + k]), null); }

/* ---------- Personnes ---------- */
const avecAcces = k => S.acces.personnes.filter(p => p.acces === 'admin' || p[k]).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
const nomR = x => x.resp ? c.nomDe(x.resp) : x.respN || '';
const aMoi = x => !!x.resp && x.resp === S.moi.email;
// Une personne qui a accès à l'écran, ou un simple nom écrit à la main
function champsResp(k, x) {
  const l = avecAcces(k), h = x.resp && !l.some(p => p.email === x.resp) ? [[x.resp, c.nomDe(x.resp) + ' (écran fermé)']] : [];
  return champ('pr', 'Responsable', x.resp || (x.respN ? '-' : ''), { o: [['', 'À désigner'], ...l.map(p => [p.email, p.nom]), ...h, ['-', 'Une personne qui n\'utilise pas cet écran']] }) + `<div id="prn" hidden>${champ('pn', 'Son nom', x.respN || '', { max: 120 })}</div><div id="pra" hidden>${c.caseAvis('pa')}</div>`;
}
function brancheResp(d, x) { const s = d.querySelector('#pr'), m = () => { d.querySelector('#prn').hidden = s.value !== '-'; d.querySelector('#pra').hidden = !s.value || s.value === '-' || s.value === S.moi.email || s.value === x.resp; }; s.onchange = m; m(); }
const litResp = d => { const v = val(d, 'pr'); return v === '-' ? { resp: '', respN: val(d, 'pn') } : { resp: v, respN: '' }; };
const doitAvis = (d, r, av) => r.resp && r.resp !== av.resp && r.resp !== S.moi.email && c.veutAvis(d, 'pa');

/* ========== Assemblée générale ========== */
const calc = (e, ag = AG()) => addDays(ag.date, e.j), quand = (e, ag = AG()) => { const x = e.d || calc(e, ag), m = e.max == null ? '' : addDays(ag.date, e.max); return m && x > m ? m : x; };
const tri = () => AG().etapes.slice().sort((a, b) => quand(a) < quand(b) ? -1 : quand(a) > quand(b) ? 1 : a.j - b.j);
const restantes = () => AG() && AG().date ? tri().filter(e => !e.fait) : [];
const etape = id => AG() && AG().etapes.find(e => e.id === id);
const surEtape = (id, fn, action) => change('assemblee', d => { const e = d.etapes.find(x => x.id === id); if (!e) throw { msg: 'Cette étape n\'existe plus.' }; fn(e, d); }, action);
const vieux = () => AG().statuts === '2024', artA = e => e.art && vieux() ? 'article ' + e.art : '';
const etatE = e => { const n = ecart(quand(e)); return e.fait ? tag('Fait', 'grn') : n < 0 ? tag('En retard', 'red') : n === 0 ? tag('Aujourd\'hui', 'red') : n <= 7 ? tag(n === 1 ? 'Demain' : 'Dans ' + n + ' jours', 'org') : tag(n <= 30 ? 'Dans ' + n + ' jours' : court(quand(e)), 'gry'); };
const peutE = e => gere() || aMoi(e);
const poseE = l => l.map(([k, t, j, art, role, piece, max]) => Object.assign({ id: uid(), k, t, j, art, role, resp: '', respN: '' }, piece ? { piece } : {}, max == null ? {} : { max }));
const neuves = () => poseE(MODELE);
function ligneE(e) {
  const p = peutE(e), sous = [e.fait ? 'Fait le ' + court(e.fait) : 'Au plus tard le ' + court(quand(e)), artA(e)].filter(Boolean).join(', '), q = nomR(e) || 'À désigner' + (e.role ? ' (' + e.role + ')' : '');
  return `<div class="li agl"><button type="button" class="cocher${e.fait ? ' oui' : ''}" data-a="agFait" data-v="${e.id}" aria-pressed="${!!e.fait}" aria-label="${e.fait ? 'Rouvrir' : 'Marquer comme fait'} : ${esc(e.t)}"${p ? '' : ' disabled'}>${e.fait ? ic('coche', 16) : ''}</button><button type="button" class="dep g" data-a="agE" data-v="${e.id}"><b>${esc(e.t)}</b><span class="mut">${esc(sous)}<br>${esc(q)}</span></button>${etatE(e)}</div>`;
}
function vAssemblee() {
  const o = AG(); if (!o) return `<h1>Assemblée générale</h1><p class="mut vide">${esc(S.e_assemblee && S.e_assemblee !== 'ok' ? S.e_assemblee : 'Lecture en cours…')}</p>`;
  const v = voteBon();
  if (!o.date) return `<header class="tete"><div><h1>Assemblée générale</h1><p class="mut">Toutes les étapes, de la réservation de la salle à la déclaration en préfecture.</p></div></header><section class="card pad">${gere() ? `<p>${v ? `L'application de vote prévoit une assemblée le <b>${date(v.date)} à ${hh(v.heure)}</b>, ${esc(v.lieu)}. Les étapes et leurs dates limites seront posées à partir de cette date.` : 'Indiquez la date : les étapes et leurs dates limites sont posées d\'après les statuts.'} Vous pourrez tout modifier.</p><div class="wrap"><button type="button" class="b1" data-a="agReg">${v ? 'Préparer cette assemblée' : 'Préparer une assemblée'}</button></div>` : '<p>Aucune assemblée n\'est en préparation.</p>'}</section>${vVote()}${passees()}`;
  const l = tri(), faits = l.filter(e => e.fait), F = S.agF === 'moi' && l.some(aMoi) ? 'moi' : 'tout', r = l.filter(e => !e.fait && (F === 'tout' || aMoi(e))), proche = r.filter(e => quand(e) <= addDays(today(), 21)), apres = r.filter(e => quand(e) > addDays(today(), 21)), n = ecart(o.date), pct = l.length ? Math.round(faits.length / l.length * 100) : 0, pieces = l.filter(e => e.piece), sans = l.filter(e => !e.fait && !nomR(e)).length;
  return `<header class="tete"><div><h1>Assemblée générale</h1><p class="mut">${date(o.date)}${o.heure ? ' à ' + hh(o.heure) : ''}${o.lieu ? ', ' + esc(o.lieu) : ''}</p></div>${gere() ? `<div class="wrap"><button type="button" class="b1" data-a="agE" data-v="">${ic('plus', 18)}Étape</button><button type="button" class="b2" data-a="agReg">Modifier</button></div>` : ''}</header>
  <section class="hero agh"><div><b class="gros">${n > 0 ? n : n === 0 ? 'Jour J' : faits.length + ' sur ' + l.length}</b><span>${n > 0 ? (n > 1 ? 'jours' : 'jour') + ' avant l\'assemblée' : n === 0 ? 'l\'assemblée se tient aujourd\'hui' : 'étapes terminées. L\'assemblée a eu lieu'}</span></div><i class="barre"><i style="width:${pct}%"></i></i><p>${n >= 0 ? pluriel(faits.length, 'étape terminée', 'étapes terminées') + ' sur ' + l.length : r.length ? 'Il reste les suites à donner.' : 'Tout est terminé.'}</p></section>
  ${vieux() ? '' : '<div class="avis"><span>Les délais proposés viennent des statuts de 2024. Vérifiez-les avec les statuts en vigueur.</span></div>'}
  ${vEcart()}
  ${sans && gere() ? `<div class="avis"><span>${pluriel(sans, 'étape n\'a pas encore de responsable', 'étapes n\'ont pas encore de responsable')}.</span><button type="button" class="b2" data-a="agRep">Répartir</button></div>` : ''}
  ${l.some(aMoi) ? `<div class="wrap">${[['tout', 'Toutes les étapes'], ['moi', 'Les miennes (' + l.filter(e => aMoi(e) && !e.fait).length + ')']].map(([k, t]) => `<button type="button" class="chip${F === k ? ' on' : ''}" aria-pressed="${F === k}" data-a="agF" data-v="${k}">${t}</button>`).join('')}</div>` : ''}
  <h2 class="esp">À faire maintenant (${proche.length})</h2><section class="card">${proche.map(ligneE).join('') || '<p class="mut vide">Rien dans les trois prochaines semaines.</p>'}</section>
  ${apres.length ? `<h2 class="esp">Ensuite (${apres.length})</h2><section class="card">${apres.map(ligneE).join('')}</section>` : ''}
  ${vVote()}
  <h2 class="esp">Documents (${pieces.filter(e => e.lien).length} sur ${pieces.length})</h2><section class="card">${pieces.map(e => `<div class="li"><span class="ico ${e.lien ? 't-grn' : 't-gry'}">${ic(e.lien ? 'coche' : 'modeles', 18)}</span><span class="g"><b>${esc(e.piece)}</b><span class="mut">${e.lien ? 'Lien enregistré' : 'À ajouter'}${nomR(e) ? ', ' + esc(nomR(e)) : ''}</span></span>${e.lien ? `<a class="b2 pt" href="${esc(G.safeHref(e.lien))}" target="_blank" rel="noopener noreferrer">Ouvrir</a>` : peutE(e) ? `<button type="button" class="b2 pt" data-a="agE" data-v="${e.id}">Ajouter</button>` : ''}</div>`).join('') || '<p class="mut vide">Aucun document attendu.</p>'}</section>
  ${faits.length ? `<details class="card esp plie"><summary>Étapes terminées (${faits.length})</summary>${faits.map(ligneE).join('')}</details>` : ''}
  ${vieux() ? `<details class="card esp plie"><summary>Ce que disent les statuts</summary>${REGLES.map(x => `<div class="li"><span class="g"><b>${x[0]}</b><span class="mut">${x[1]} Article ${x[2]}.</span></span></div>`).join('')}<p class="mut vide">Résumé des statuts du 27 janvier 2024. Le texte des statuts fait foi.</p></details>` : ''}
  ${passees()}${gere() && n < 0 ? '<div class="wrap esp"><button type="button" class="b2" data-a="agNeuve">Préparer l\'assemblée suivante</button></div>' : ''}`;
}
const passees = () => { const l = (AG() && AG().passees) || []; return l.length ? `<h2 class="esp">Assemblées passées</h2><section class="card">${l.map(p => `<div class="li"><span class="g"><b>${date(p.date)}</b><span class="mut">${p.faits} étapes terminées sur ${p.total}${p.lieu ? ', ' + esc(p.lieu) : ''}</span></span></div>`).join('')}</section>` : ''; };
const hh = h => h.replace(':00', ' h').replace(':', ' h ');
// Ce qui diffère entre les deux applications, avec un seul geste pour corriger
function vEcart() {
  const o = AG(), v = voteBon(); if (!v || !gere()) return ''; const d = [v.date !== o.date && 'la date (' + date(v.date) + ')', v.heure !== o.heure && 'l\'heure (' + hh(v.heure) + ')', lieuV(v) !== o.lieu && 'le lieu (' + v.lieu + ')'].filter(Boolean), n = d.length ? [] : neuvesV(o);
  if (d.length) return `<div class="avis"><span>L'application de vote indique autre chose pour ${esc(d.join(', '))}.</span><button type="button" class="b2" data-a="agVote">Reprendre</button></div>`;
  return n.length ? `<div class="avis"><span>${pluriel(n.length, 'étape liée', 'étapes liées')} à l'application de vote ${n.length > 1 ? 'manquent' : 'manque'} à votre liste : ${esc(n.map(e => e.t.charAt(0).toLowerCase() + e.t.slice(1)).join(' ; '))}.</span><span class="wrap"><button type="button" class="b2" data-a="agAjoute">Ajouter</button><button type="button" class="b2" data-a="agSans">Pas besoin</button></span></div>` : '';
}
function vVote() {
  const v = voteBon(), o = AG(); if (!v) return S.etatV === 'panne' ? '<p class="mut esp">L\'application de vote n\'a pas pu être lue. Le reste fonctionne normalement.</p>' : '';
  const lu = v.odj.map(plat), manque = POINTS.filter(x => !lu.some(t => x[0].test(t))), oblig = manque.filter(x => !x[3]), f = dateFr(v.cand), lim = addDays(v.date, -10), u = c.CFG.voteUrl || '', lien = (h, t, k) => `<a class="${k}" href="${esc(G.safeHref(h))}" target="_blank" rel="noopener noreferrer">${t}</a>`;
  return `<h2 class="esp">Dans l'application de vote</h2><section class="card"><div class="ch"><b>${esc(v.titre || 'Assemblée générale')}</b><span class="mut">${date(v.date)} à ${hh(v.heure)}${v.accueil ? ', accueil à partir de ' + esc(v.accueil) : ''}<br>${esc(lieuV(v))}</span></div>
  ${!v.odj.length && S.voCle !== 'ok' ? `<div class="ch"><p>${tag(S.voCle === 'refusee' ? 'Clé à renouveler' : 'Ordre du jour', S.voCle === 'refusee' ? 'red' : 'gry')} ${S.voCle === 'refusee' ? 'La clé de l\'application de vote n\'est plus valable.' : 'L\'ordre du jour n\'est plus sur la page publique du vote.'} ${gere() ? 'Dans l\'administration du vote, onglet Réglages, copiez la « Clé de l\'Espace ASSDCA » et collez-la ici.' : 'Un administrateur de l\'Espace doit y coller la clé de l\'application de vote.'}</p>${gere() ? '<div class="wrap"><button type="button" class="b2" data-a="agCle">Coller la clé</button></div>' : ''}</div>` : ''}
  ${v.odj.length ? `<h3 class="gt">Ordre du jour</h3>${v.odj.map((t, i) => { const p = POINTS.find(x => x[0].test(plat(t))), e = p && p[2] && o && o.date === v.date ? o.etapes.find(y => y.k === p[2]) : null; return `<div class="li"><b class="num">${i + 1}</b><span class="g">${esc(t)}</span>${e ? (e.fait ? tag('Prêt', 'grn') : `<button type="button" class="b2 pt" data-a="agE" data-v="${e.id}">À préparer</button>`) : ''}</div>`; }).join('')}` : ''}
  <div class="ch">${v.odj.length && vieux() ? `<p>${oblig.length ? tag('À compléter', 'red') + ' ' + esc('Il manque : ' + oblig.map(x => x[1].charAt(0).toLowerCase() + x[1].slice(1)).join(', ') + '.') : tag('Complet', 'grn') + ' Les points demandés par les statuts y sont.'} <span class="mut">Articles 11 et 19.</span></p>` : ''}${v.cand ? `<p>${f && f > lim ? tag('À corriger', 'red') : tag('Candidatures', 'gry')} Jusqu'au ${esc(v.cand)}.${f && f > lim ? ' Les statuts demandent le ' + date(lim) + ' au plus tard, article 13.' : ''}</p>` : ''}${v.diner ? `<p>${tag('Dîner', 'gry')} Inscriptions jusqu'au ${esc(v.diner)}${v.prix ? ', ' + esc(v.prix) + ' par personne' : ''}.</p>` : ''}
  ${u ? `<div class="wrap">${gere() ? lien(u + 'admin.html', 'Ouvrir l\'application de vote', 'b1') : ''}${lien(u, 'Page des adhérents', 'b2')}</div>` : ''}<p class="mut">Ces informations se modifient dans l'application de vote. La liste des adhérents, l'émargement et les votes y restent.</p></div></section>`;
}
async function repriseV() {
  const v = voteBon(), o = AG(); if (!v) return;
  if (v.date !== o.date && !await demandeOui('Reprendre la date de l\'application de vote ?', 'L\'assemblée passe au ' + date(v.date) + '. Les dates limites suivent.', 'Reprendre')) return;
  return fais(async () => { await change('assemblee', y => Object.assign(y, { date: v.date, heure: v.heure, lieu: lieuV(v) }), 'a repris la date et le lieu de l\'application de vote'); if (S.co && S.co.assemblee !== v.date) await c.dateConseil(v.date).catch(() => dit('Pensez à changer aussi la date dans Conseil, « Réglages du conseil ».', { mal: 1 })); }, 'Date et lieu repris.');
}
function formReg(neuve) {
  const o = AG(), v = voteBon(), rep = v && v.date !== o.date, av = neuve ? Object.assign({}, o, { date: '' }, rep ? { heure: v.heure, lieu: lieuV(v) } : {}) : !o.date && v ? Object.assign({}, o, { heure: v.heure, lieu: lieuV(v) }) : o, dep = av.date || (rep ? v.date : '') || (S.co && S.co.assemblee > today() ? S.co.assemblee : '');
  const d = fenetre(`<h2>${av.date ? 'Date et lieu' : 'Préparer une assemblée'}</h2>${champ('ag1', 'Date de l\'assemblée', dep, { t: 'date' })}${champ('ag2', 'Heure', av.heure || '14:00', { t: 'time' })}${champ('ag3', 'Lieu', av.lieu || '', { max: 200 })}<p class="mut">${neuve ? 'La liste est reprise, avec ses responsables. Tout est remis à faire, et les liens vers les documents sont retirés.' : av.date ? 'Si la date change, les dates limites suivent. Celles que vous avez choisies vous-même restent, dans la limite des statuts.' : (v ? 'Date, heure et lieu repris de l\'application de vote. ' : '') + 'Les étapes seront proposées. Vous pourrez en ajouter, en retirer et changer les dates.'}</p>${fin2(av.date ? 'Enregistrer' : 'Continuer', av.date ? '<button type="button" class="b3" id="agx">Effacer la préparation</button>' : '')}`, { ok: async () => {
    const x = { date: val(d, 'ag1'), heure: val(d, 'ag2'), lieu: val(d, 'ag3') }; if (!x.date) return err(d, 'Indiquez la date.'); if (!av.date && x.date <= today()) return err(d, 'Choisissez une date à venir.'); sain(x.lieu);
    const tard = addDays(x.date, -10) < today() && x.date > today() && x.date !== av.date; if (tard && !await demandeOui('Date trop proche ?', 'Les convocations et les candidatures demandent 10 jours. Avec cette date, la limite est déjà passée.', 'Continuer')) return false;
    await change('assemblee', y => {
      if (neuve) { y.passees = [{ date: y.date, lieu: y.lieu, faits: y.etapes.filter(e => e.fait).length, total: y.etapes.length }, ...(y.passees || [])].slice(0, 20); y.etapes.forEach(e => { delete e.fait; delete e.par; delete e.lien; delete e.d; delete e.note; }); }
      if (!y.date || neuve) y.statuts = (S.co && S.co.statuts) || y.statuts || '2024'; const vierge = !y.etapes.length; if (vierge) y.etapes = neuves(); Object.assign(y, x); if (vierge) y.etapes.push(...neuvesV(y));
    }, neuve ? 'a préparé une nouvelle assemblée' : av.date ? 'a modifié la date ou le lieu' : 'a commencé la préparation de l\'assemblée');
    dit(av.date ? 'Assemblée enregistrée.' : 'Étapes posées. Cochez celles qui sont déjà faites.');
    // La page du conseil calcule la date limite des candidatures à partir de la même date
    if (S.co && S.co.assemblee !== x.date) await c.dateConseil(x.date).catch(() => dit('Pensez à changer aussi la date dans Conseil, « Réglages du conseil ».', { mal: 1 }));
  } });
  const b = d.querySelector('#agx'); if (b) b.onclick = async () => { if (await demandeOui('Effacer la préparation ?', 'Les étapes, les responsables et les liens de cette assemblée seront effacés pour tout le monde. Une copie de sécurité est faite avant.', 'Effacer')) fais(async () => { await c.sauve('-avant-effacement'); const p = AG().passees; await K.lisPilotage('assemblee').then(r => { S.t_assemblee = r.etag; }); const n = Object.assign(VAG(), { passees: p, historique: [{ q: new Date().toISOString(), par: S.moi.nom, action: 'a effacé la préparation' }, ...(AG().historique || [])].slice(0, 300) }); S.t_assemblee = await K.ecrisPilotage('assemblee', n, S.t_assemblee); S.d_assemblee = n; d.close(); }, 'Préparation effacée.'); };
}
// Un responsable par fonction, posé d'un coup sur les étapes qui n'en ont pas encore
function formCle() {
  if (!gere()) return;
  const d = fenetre(`<h2>Clé de l'application de vote</h2><p class="mut">Administration du vote, onglet Réglages, « Clé de l'Espace ASSDCA ». Elle est rangée dans le fichier de l'assemblée, que seules les personnes autorisées à cet écran peuvent lire.</p>${champ('cv', 'Clé', '')}${fin2('Enregistrer')}`, { ok: async () => {
    const k = (val(d, 'cv') || '').trim().toLowerCase(); if (!/^[0-9a-f]{48}$/.test(k)) return err(d, 'La clé compte 48 caractères, chiffres et lettres de a à f.');
    await change('assemblee', y => { y.cleVote = k; }, 'a enregistré la clé de l\'application de vote'); await litVote(); dit(S.voCle === 'ok' ? 'Clé enregistrée : l\'ordre du jour est repris.' : 'Clé enregistrée, mais l\'application de vote la refuse. Vérifiez-la.');
  } });
}
function formRep() {
  const L = restantes().filter(e => !nomR(e)), R = [...new Set(L.map(e => e.role || ''))], o = [['', 'Plus tard'], ...avecAcces('assemblee').map(p => [p.email, p.nom])]; if (!L.length || !gere()) return;
  const d = fenetre(`<h2>Répartir les étapes</h2><p class="mut">Seules les personnes qui ont accès à cet écran sont proposées. Vous pourrez changer chaque étape ensuite.</p>${R.map((r, i) => { const n = L.filter(e => (e.role || '') === r); return champ('rp' + i, (r ? r.charAt(0).toUpperCase() + r.slice(1) : 'Autres étapes') + ' (' + pluriel(n.length, 'étape', 'étapes') + ')', '', { o }); }).join('')}${fin2('Répartir')}`, { ok: async () => {
    const m = {}; R.forEach((r, i) => { const v = val(d, 'rp' + i); if (v) m[r] = v; }); if (!Object.keys(m).length) return err(d, 'Choisissez au moins une personne.'); let n = 0;
    await change('assemblee', y => { n = 0; y.etapes.forEach(e => { if (!e.fait && !e.resp && !e.respN && m[e.role || '']) { e.resp = m[e.role || '']; n++; } }); }, 'a réparti les étapes'); dit(pluriel(n, 'étape répartie', 'étapes réparties') + '.');
  } });
}
function formE(id) {
  const e = etape(id) || { t: '', j: -30, resp: '', respN: '' }, p = peutE(e), tout = gere(), lim = e.max == null ? '' : addDays(AG().date, e.max);
  if (id && !etape(id)) return; if (!id && !tout) return;
  if (!p) { fenetre(`<h2>${esc(e.t)}</h2><dl class="fic"><dt>Responsable</dt><dd>${esc(nomR(e) || 'À désigner')}</dd><dt>Au plus tard le</dt><dd>${date(quand(e))}</dd>${e.piece ? `<dt>Document attendu</dt><dd>${esc(e.piece)}</dd>` : ''}${artA(e) ? `<dt>Statuts</dt><dd>${artA(e)}</dd>` : ''}</dl>${e.note ? `<div class="note pre">${esc(e.note)}</div>` : ''}<div class="wrap fin">${e.lien ? `<a class="b1" href="${esc(G.safeHref(e.lien))}" target="_blank" rel="noopener noreferrer">Ouvrir le document</a>` : ''}<button type="button" class="b2" data-x>Fermer</button></div>`); return; }
  const cand = e.k === 'candidats' && S.co && S.co.membres ? S.co.membres.filter(m => m.etat === 'candidat').length : -1;
  const d = fenetre(`<h2>${id ? (tout ? 'Étape' : esc(e.t)) : 'Nouvelle étape'}</h2>${tout ? champ('ae1', 'Étape', e.t, { max: 200 }) + champsResp('assemblee', e) + champ('ae2', 'Au plus tard le', id ? quand(e) : '', { t: 'date' }) + (lim ? `<p class="mut">Date limite : ${date(lim)}${artA(e) ? ', ' + artA(e) : ''}.</p>` : '') + champ('ae3', 'Document attendu (facultatif)', e.piece || '', { max: 120 }) : `<p class="mut">Au plus tard le ${date(quand(e))}${artA(e) ? ', ' + artA(e) : ''}</p>`}${cand >= 0 ? `<p class="mut">${pluriel(cand, 'candidature enregistrée', 'candidatures enregistrées')} dans la page Conseil.</p>` : ''}${tout || e.piece ? champ('ae4', 'Lien vers le document', e.lien || '', { max: 900, ph: 'Lien SharePoint, https://' }) : ''}${champ('ae5', 'Note', e.note || '', { t: 'texte', n: 3, max: 1500 })}<label class="case"><input type="checkbox" id="ae6"${e.fait ? ' checked' : ''}>C'est fait</label>${LIES.includes(e.k) && c.CFG.voteUrl && gere() ? `<p><a class="b2" href="${esc(G.safeHref(c.CFG.voteUrl + 'admin.html'))}" target="_blank" rel="noopener noreferrer">Ouvrir l'application de vote</a></p>` : ''}${fin2('Enregistrer', id && tout ? '<button type="button" class="b3" id="aex">Supprimer</button>' : '')}`, { ok: async () => {
    const lien = d.querySelector('#ae4') ? val(d, 'ae4') : e.lien || '', note = val(d, 'ae5'), fait = d.querySelector('#ae6').checked, x = { note, lien }; if (lien) { const g = /^https:\/\//i.test(lien) ? G.checkUrl(lien, true) : 'il doit commencer par https://'; if (g) return err(d, 'Lien refusé : ' + g + '.'); } sain(note);
    let r = null; if (tout) { x.t = val(d, 'ae1'); x.piece = val(d, 'ae3'); const q = val(d, 'ae2'); r = litResp(d); if (!x.t || !q) return err(d, 'Indiquez l\'étape et sa date.'); if (lim && q > lim) return err(d, 'Au plus tard le ' + date(lim) + (artA(e) ? ', ' + artA(e) : '') + '.'); sain(x.t, x.piece, r.respN); Object.assign(x, r); if (!id) x.j = Math.round((new Date(q + 'T12:00') - new Date(AG().date + 'T12:00')) / 864e5); else x.d = q === calc(e) ? '' : q; }
    const pose = y => { Object.assign(y, x); if (fait && !y.fait) { y.fait = today(); y.par = S.moi.nom; } if (!fait) { delete y.fait; delete y.par; } }, avis = r && doitAvis(d, r, e);
    if (id) await surEtape(id, pose, 'a modifié l\'étape « ' + (x.t || e.t) + ' »'); else await change('assemblee', y => { const z = { id: uid() }; pose(z); y.etapes.push(z); }, 'a ajouté l\'étape « ' + x.t + ' »');
    dit('Étape enregistrée.'); if (avis) await c.avise(r.resp, 'Assemblée générale : ' + x.t, ['Vous êtes responsable de cette étape de l\'assemblée générale du ' + date(AG().date) + ' : ' + x.t + '.', 'À faire au plus tard le ' + date(val(d, 'ae2')) + '.', note]);
  } });
  if (tout) brancheResp(d, e);
  const b = d.querySelector('#aex'); if (b) b.onclick = async () => { if (await demandeOui('Supprimer cette étape ?', (e.max != null ? 'Cette étape est demandée par les statuts. ' : '') + '« ' + e.t + ' » sera retirée de la liste.', 'Supprimer')) fais(async () => { await change('assemblee', y => { y.etapes = y.etapes.filter(z => z.id !== id); if (String(e.k || '').startsWith('v-')) y.sansVote = [...new Set([...(y.sansVote || []), e.k])]; }, 'a supprimé l\'étape « ' + e.t + ' »'); d.close(); }, 'Étape supprimée.'); };
}

/* ========== CAP 2031 ========== */
const chantier = id => CAP() && CAP().chantiers.find(x => x.id === id);
const surC = (id, fn, action) => change('cap', d => { const x = d.chantiers.find(y => y.id === id); if (!x) throw { msg: 'Ce chantier n\'existe plus.' }; fn(x, d); }, action);
const avance = x => x.etapes.length ? Math.round(x.etapes.filter(e => e.fait).length / x.etapes.length * 100) : 0;
const retard = x => x.etapes.filter(e => !e.fait && e.d && e.d < today()).length;
const point = x => !!CAP().vote && x.etat !== 'gris' && avance(x) < 100 && (!x.maj || x.maj < addDays(today(), -92)); // un point est demandé chaque trimestre
const peutC = x => gere() || aMoi(x);
const barreC = x => `<i class="barre"><i style="width:${avance(x)}%;background:${ETATS[x.etat][2]}"></i></i>`;
const suivante = x => x.etapes.filter(e => !e.fait).sort((a, b) => (a.d || '9') < (b.d || '9') ? -1 : 1)[0];
const ordreC = { rouge: 0, orange: 1, vert: 2, gris: 3 };
const decisions = () => CAP() ? CAP().chantiers.filter(x => x.decision) : [];
function vCap() {
  const o = CAP(); if (!o) return `<h1>CAP 2031</h1><p class="mut vide">${esc(S.e_cap && S.e_cap !== 'ok' ? S.e_cap : 'Lecture en cours…')}</p>`;
  if (S.arg.startsWith('c-')) return vChantier(S.arg.slice(2));
  const l = o.chantiers.slice().sort((a, b) => ordreC[a.etat] - ordreC[b.etat] || a.nom.localeCompare(b.nom, 'fr')), D = decisions();
  return `<header class="tete"><div><h1>CAP 2031</h1><p class="mut">${o.vote ? 'Plan d\'action voté le ' + date(o.vote) : 'Projet de plan d\'action'}. Document interne à l'association.</p></div><div class="wrap">${l.length ? `<button type="button" class="b1" data-a="capPres">${ic('bilan', 18)}Présenter</button>` : ''}${gere() ? `<button type="button" class="b2" data-a="capC" data-v="">${ic('plus', 18)}Chantier</button>` : ''}</div></header>
  ${o.vote ? '' : `<div class="avis"><span><b>Le plan d'action n'est pas encore voté.</b><br>Ce tableau est un projet : préparez les chantiers, l'assemblée générale décide.</span>${gere() ? '<button type="button" class="b1" data-a="capVote">Le plan d\'action est voté</button>' : ''}</div>`}
  ${l.length ? `<section class="card pad chs"><div class="chiffres quatre">${Object.entries(ETATS).map(([k, e]) => { const n = l.filter(x => x.etat === k).length; return `<div><b style="color:${k === 'gris' ? '#475467' : e[2]}">${n}</b><span class="mut">${e[0].toLowerCase()}</span></div>`; }).join('')}</div></section>` : `<section class="card pad"><p><b>Aucun chantier pour l'instant.</b></p>${gere() ? '<p class="mut">Écrivez-les tous d\'un coup, un par ligne. Vous choisirez ensuite le responsable et les étapes de chacun.</p><div class="wrap"><button type="button" class="b1" data-a="capListe">Écrire les chantiers</button></div>' : ''}</section>`}
  ${D.length ? `<h2 class="esp">Décisions attendues (${D.length})</h2><section class="card">${D.map(x => `<button type="button" class="li" data-a="capO" data-v="${x.id}"><span class="g"><b>${esc(x.decision.q)}</b><span class="mut">${esc(x.nom)}${x.decision.le ? ', pour le ' + date(x.decision.le) : ''}</span></span>${tag('À décider', 'red')}</button>`).join('')}</section>` : ''}
  ${l.length ? `<h2 class="esp">Chantiers (${l.length})</h2><div class="grille">${l.map(x => { const s = suivante(x); return `<button type="button" class="card pc" data-a="capO" data-v="${x.id}"><span class="entre"><span class="tt">${esc(x.nom)}</span>${tag(ETATS[x.etat][0], ETATS[x.etat][1])}</span><span class="entre"><span class="mut">${esc(nomR(x) || 'Responsable à désigner')}</span><b>${avance(x)} %</b></span>${barreC(x)}<span class="mut">${x.diff ? esc(x.diff.length > 110 ? x.diff.slice(0, 110) + '…' : x.diff) : s ? 'Prochaine étape : ' + esc(s.t) + (s.d ? ', ' + court(s.d) : '') : x.etapes.length ? 'Toutes les étapes sont terminées.' : 'Étapes à écrire.'}</span>${retard(x) || point(x) ? `<span class="wrap">${retard(x) ? tag(pluriel(retard(x), 'étape en retard', 'étapes en retard'), 'org') : ''}${point(x) ? tag('Point à faire', 'gry') : ''}</span>` : ''}</button>`; }).join('')}</div>` : ''}${o.vote && gere() ? '<div class="wrap esp"><button type="button" class="b2" data-a="capVote">Corriger la date du vote</button></div>' : ''}`;
}
function vChantier(id) {
  const x = chantier(id), r = '<div class="wrap"><button type="button" class="b2" data-a="va" data-v="cap">Retour aux chantiers</button></div>'; if (!x) return r + '<p class="mut vide">Ce chantier n\'existe plus.</p>';
  const p = peutC(x), pj = x.projet && (S.proj || []).find(y => y.key === x.projet), L = x.etapes.slice().sort((a, b) => !!a.fait - !!b.fait || ((a.d || '9') < (b.d || '9') ? -1 : 1));
  return `${r}<header class="tete esp"><div><h1>${esc(x.nom)}</h1><p class="mut">${esc(nomR(x) || 'Responsable à désigner')}${x.maj ? ', point fait le ' + date(x.maj) : ''}</p></div>${tag(ETATS[x.etat][0], ETATS[x.etat][1])}</header>
  ${p && point(x) ? '<div class="avis"><span>Un point est attendu chaque trimestre : état du chantier, difficulté, décision à demander.</span></div>' : ''}
  <section class="card pad">${x.but ? `<p class="pre">${esc(x.but)}</p>` : ''}<div class="entre"><b>${x.etapes.filter(e => e.fait).length} sur ${pluriel(x.etapes.length, 'étape', 'étapes')}</b><b>${avance(x)} %</b></div>${barreC(x)}${x.diff ? `<div class="note pre"><b>Difficulté du moment</b><br>${esc(x.diff)}</div>` : ''}${p || pj ? `<div class="wrap">${p ? `<button type="button" class="b1" data-a="capPoint" data-v="${x.id}">Faire le point</button>` : ''}${gere() ? `<button type="button" class="b2" data-a="capC" data-v="${x.id}">Modifier</button>` : ''}${pj ? `<button type="button" class="b2" data-a="projet" data-v="${esc(x.projet)}">Ouvrir le projet</button>` : ''}</div>` : ''}</section>
  ${x.decision ? `<h2 class="esp">Décision attendue du conseil</h2><section class="card pad"><p><b>${esc(x.decision.q)}</b></p>${x.decision.le ? `<p class="mut">Pour le ${date(x.decision.le)}</p>` : ''}${gere() ? `<div class="wrap"><button type="button" class="b1" data-a="capDec" data-v="${x.id}">Noter la décision prise</button></div>` : ''}</section>` : ''}
  <h2 class="esp">Étapes</h2><section class="card">${L.map(e => `<div class="li agl"><button type="button" class="cocher${e.fait ? ' oui' : ''}" data-a="capFait" data-v="${x.id}/${e.id}" aria-pressed="${!!e.fait}" aria-label="${e.fait ? 'Rouvrir' : 'Marquer comme fait'} : ${esc(e.t)}"${p ? '' : ' disabled'}>${e.fait ? ic('coche', 16) : ''}</button><${p ? `button type="button" data-a="capE" data-v="${x.id}/${e.id}"` : 'span'} class="dep g"><b>${esc(e.t)}</b><span class="mut">${e.fait ? 'Terminée le ' + court(e.fait) : e.d ? 'Pour le ' + date(e.d) : 'Sans date'}</span></${p ? 'button' : 'span'}>${!e.fait && e.d && e.d < today() ? tag('En retard', 'red') : e.fait ? tag('Fait', 'grn') : ''}</div>`).join('') || '<p class="mut vide">Aucune étape.</p>'}${p ? `<div class="ch"><div class="wrap"><button type="button" class="b2" data-a="capE" data-v="${x.id}/">${ic('plus', 18)}Ajouter une étape</button></div></div>` : ''}</section>
  ${(x.decisions || []).length ? `<h2 class="esp">Décisions prises</h2><section class="card">${x.decisions.map(y => `<div class="li"><span class="g"><b>${esc(y.t)}</b><span class="mut">${date(y.le)}${y.q ? ', en réponse à : ' + esc(y.q) : ''}</span></span></div>`).join('')}</section>` : ''}`;
}
function formVote() {
  const o = CAP(), ag = AG() && AG().date, d = fenetre(`<h2>${o.vote ? 'Vote du plan d\'action' : 'Le plan d\'action est voté'}</h2><p>${o.vote ? 'Corrigez la date, ou effacez-la pour revenir à un projet. Les chantiers restent.' : 'À faire seulement après le vote de l\'assemblée générale. Les chantiers préparés restent tels quels, et un point sera demandé chaque trimestre à leurs responsables.'}</p>${champ('cv1', 'Voté le', o.vote || (ag && ag <= today() ? ag : ''), { t: 'date' })}${fin2('Enregistrer')}`, { ok: async () => {
    const v = val(d, 'cv1'); if (!v && !o.vote) return err(d, 'Indiquez la date du vote.'); if (v > today()) return err(d, 'Cette date n\'est pas encore passée. Le vote se note après l\'assemblée.');
    await change('cap', y => { y.vote = v; }, v ? 'a noté le vote du plan d\'action' : 'a annulé le vote noté'); dit(v ? 'Vote du plan d\'action noté.' : 'Le plan est de nouveau un projet.');
  } });
}
function formListe() {
  const d = fenetre(`<h2>Écrire les chantiers</h2>${champ('cv2', 'Un chantier par ligne', '', { t: 'texte', n: 7, max: 2000 })}${fin2('Ajouter')}`, { ok: async () => {
    const l = [...new Set(val(d, 'cv2').split('\n').map(x => x.trim()).filter(Boolean))]; if (!l.length) return err(d, 'Écrivez au moins un chantier.'); if (l.length > 20) return err(d, 'Vingt chantiers au maximum.'); if (l.some(x => x.length > 120)) return err(d, 'Un nom de chantier est trop long.'); sain(...l);
    await change('cap', y => { l.filter(n => !y.chantiers.some(x => plat(x.nom) === plat(n))).forEach(nom => y.chantiers.push({ id: uid(), nom, but: '', etat: 'gris', resp: '', respN: '', etapes: [], diff: '', decision: null, decisions: [] })); }, 'a ajouté des chantiers'); dit('Chantiers ajoutés.');
  } });
}
function formC(id) {
  const x = chantier(id) || { nom: '', but: '', resp: '', respN: '', projet: '' }, P = S.proj || [], h = x.projet && !P.some(p => p.key === x.projet) ? [[x.projet, 'Projet lié, non ouvert pour vous']] : [];
  const d = fenetre(`<h2>${id ? 'Modifier le chantier' : 'Nouveau chantier'}</h2>${champ('cc1', 'Nom', x.nom, { max: 120 })}${champ('cc2', 'But, en une ou deux phrases', x.but || '', { t: 'texte', n: 3, max: 800 })}${champsResp('cap', x)}${P.length || h.length ? champ('cc3', 'Projet lié (facultatif)', x.projet || '', { o: [['', 'Aucun'], ...P.map(p => [p.key, p.data.nom]), ...h] }) : ''}${fin2('Enregistrer', id ? '<button type="button" class="b3" id="ccx">Supprimer</button>' : '')}`, { ok: async () => {
    const r = litResp(d), y = Object.assign({ nom: val(d, 'cc1'), but: val(d, 'cc2') }, r); if (d.querySelector('#cc3')) y.projet = val(d, 'cc3'); if (!y.nom) return err(d, 'Indiquez un nom.'); sain(y.nom, y.but, r.respN); const avis = doitAvis(d, r, x);
    if (id) await surC(id, z => Object.assign(z, y), 'a modifié le chantier « ' + y.nom + ' »'); else await change('cap', z => { z.chantiers.push(Object.assign({ id: uid(), etat: 'gris', etapes: [], diff: '', decision: null, decisions: [] }, y)); }, 'a ajouté le chantier « ' + y.nom + ' »');
    dit('Chantier enregistré.'); if (avis) await c.avise(r.resp, 'Chantier : ' + y.nom, ['Vous êtes responsable du chantier « ' + y.nom + ' ».', 'Vous pouvez y écrire les étapes, cocher ce qui est fait et signaler une difficulté. Un point est demandé chaque trimestre.']);
  } });
  brancheResp(d, x); const b = d.querySelector('#ccx'); if (b) b.onclick = async () => { if (await demandeOui('Supprimer ce chantier ?', '« ' + x.nom + ' », ses étapes et ses décisions seront effacés.', 'Supprimer')) fais(async () => { await change('cap', y => { y.chantiers = y.chantiers.filter(z => z.id !== id); }, 'a supprimé le chantier « ' + x.nom + ' »'); d.close(); va('cap'); }, 'Chantier supprimé.'); };
}
function formPoint(id) {
  const x = chantier(id); if (!x || !peutC(x)) return; const q = x.decision || {};
  const d = fenetre(`<h2>Faire le point</h2><p class="mut">${esc(x.nom)}</p>${champ('cp1', 'Où en est le chantier', x.etat, { o: Object.entries(ETATS).map(([k, e]) => [k, e[0]]) })}${champ('cp2', 'Difficulté du moment (facultatif)', x.diff || '', { t: 'texte', n: 3, max: 800 })}${champ('cp3', 'Décision attendue du conseil (facultatif)', q.q || '', { t: 'texte', n: 2, max: 400 })}${champ('cp4', 'Pour le (facultatif)', q.le || '', { t: 'date' })}${fin2('Enregistrer')}`, { ok: async () => {
    const etat = val(d, 'cp1'), diff = val(d, 'cp2'), t = val(d, 'cp3'), le = val(d, 'cp4'); if (etat === 'rouge' && !t) return err(d, '« À décider » : écrivez la décision attendue du conseil.'); if (etat === 'orange' && !diff) return err(d, '« À surveiller » : décrivez la difficulté.'); if (t && etat !== 'rouge') return err(d, 'Une décision est attendue : choisissez « À décider », ou effacez-la.'); sain(diff, t);
    await surC(id, y => { Object.assign(y, { etat, diff, decision: t ? { q: t, le } : null, maj: today() }); }, 'a fait le point sur « ' + x.nom + ' »'); dit('Point enregistré.');
  } });
}
function formEC(v) {
  const [id, k] = v.split('/'), x = chantier(id); if (!x || !peutC(x)) return; const e = x.etapes.find(y => y.id === k) || { t: '', d: '' };
  const d = fenetre(`<h2>${k ? 'Étape' : 'Nouvelle étape'}</h2>${champ('cx1', 'Étape', e.t, { max: 200 })}${champ('cx2', 'Pour le (facultatif)', e.d || '', { t: 'date' })}${fin2('Enregistrer', k ? '<button type="button" class="b3" id="cxx">Supprimer</button>' : '')}`, { ok: async () => {
    const y = { t: val(d, 'cx1'), d: val(d, 'cx2') }; if (!y.t) return err(d, 'Décrivez l\'étape.'); sain(y.t);
    await surC(id, z => { const w = z.etapes.find(q => q.id === k); if (w) Object.assign(w, y); else z.etapes.push(Object.assign({ id: uid() }, y)); }, (k ? 'a modifié' : 'a ajouté') + ' une étape de « ' + x.nom + ' »'); dit('Étape enregistrée.');
  } });
  const b = d.querySelector('#cxx'); if (b) b.onclick = () => fais(async () => { await surC(id, z => { z.etapes = z.etapes.filter(w => w.id !== k); }, 'a supprimé une étape de « ' + x.nom + ' »'); d.close(); }, 'Étape supprimée.');
}
function formDec(id) {
  const x = chantier(id); if (!x || !x.decision || !gere()) return;
  const d = fenetre(`<h2>Décision prise</h2><div class="note">${esc(x.decision.q)}</div>${champ('cd1', 'Décision du conseil, en une phrase', '', { t: 'texte', n: 3, max: 800 })}${champ('cd2', 'Date', today(), { t: 'date' })}${champ('cd3', 'Le chantier est maintenant', 'vert', { o: [['vert', ETATS.vert[0]], ['orange', ETATS.orange[0]], ['gris', ETATS.gris[0]]] })}${S.bu ? '<label class="case"><input type="checkbox" id="cd4" checked><span>L\'inscrire aussi dans Décisions<br><span class="mut">Visible par les personnes qui ont accès aux réunions.</span></span></label>' : ''}${fin2('Enregistrer')}`, { ok: async () => {
    const t = val(d, 'cd1'), le = val(d, 'cd2'), etat = val(d, 'cd3'); if (!t || !le) return err(d, 'Indiquez la décision et sa date.'); if (le > today()) return err(d, 'La date n\'est pas encore passée.'); if (etat === 'orange' && !x.diff) return err(d, '« À surveiller » demande une difficulté. Choisissez « Comme prévu », puis faites le point.'); sain(t);
    await surC(id, y => { y.decisions = [{ t, le, q: (y.decision || {}).q || '' }, ...(y.decisions || [])].slice(0, 50); y.decision = null; y.etat = etat; y.maj = today(); }, 'a noté une décision sur « ' + x.nom + ' »');
    if ((d.querySelector('#cd4') || {}).checked) { try { await c.noteDecision(t, le, x.nom); } catch (e) { dit('Décision notée ici, mais pas dans Décisions. ' + erreur(e), { mal: 1 }); return; } } dit('Décision enregistrée.');
  } });
}
/* Présentation pour la séance : une vue d'ensemble, puis un écran par chantier commencé */
function presente() {
  const o = CAP(), l = o.chantiers.slice().sort((a, b) => ordreC[a.etat] - ordreC[b.etat] || a.nom.localeCompare(b.nom, 'fr')), D = decisions(); if (!l.length) return; let n = 0;
  const et = x => `<span class="pe${x.etat === 'gris' ? ' pg0' : ''}" style="background:${ETATS[x.etat][2]}">${ETATS[x.etat][0]}</span>`;
  const V = [`<h2>CAP 2031</h2><p>${o.vote ? 'Où en sommes-nous' : 'Projet de plan d\'action'}, le ${date(today())}</p><div class="pv">${l.map(x => `<div><span><b>${esc(x.nom)}</b>${x.etat === 'gris' ? '' : `<b>${avance(x)} %</b>`}</span>${barreC(x)}${et(x)}</div>`).join('')}</div>`,
    ...l.filter(x => x.etat !== 'gris').map(x => { const s = suivante(x), f = x.etapes.filter(e => e.fait).slice(-3); return `<div class="ph"><h2>${esc(x.nom)}</h2>${et(x)}</div><p>${esc(nomR(x))}</p><div class="pa1"><b>${avance(x)} %</b>${barreC(x)}</div>${x.decision ? `<div class="pd"><b>Décision attendue</b><br>${esc(x.decision.q)}</div>` : ''}<dl>${f.length ? `<div><dt>Fait</dt><dd>${f.map(e => esc(e.t)).join('<br>')}</dd></div>` : ''}${s ? `<div><dt>Prochaine étape</dt><dd>${esc(s.t)}${s.d ? '<br>' + date(s.d) : ''}</dd></div>` : ''}${x.diff ? `<div><dt>Difficulté</dt><dd>${esc(x.diff)}</dd></div>` : ''}</dl>`; }),
    ...(D.length > 1 ? [`<h2>Ce que le conseil doit décider</h2><ol>${D.map(x => `<li><b>${esc(x.decision.q)}</b><br>${esc(x.nom)}</li>`).join('')}</ol>`] : [])];
  const d = fenetre('<div class="pz" tabindex="-1" aria-live="polite"></div><div class="entre pb"><button type="button" class="b2" id="pp">Précédent</button><span id="pc"></span><button type="button" class="b1" id="ps1">Suivant</button><button type="button" class="b2" data-x>Quitter</button></div>'); d.classList.add('pres'); d.setAttribute('aria-label', 'Présentation');
  const m = () => { d.querySelector('.pz').innerHTML = V[n]; d.querySelector('.pz').scrollTop = 0; d.querySelector('#pc').textContent = (n + 1) + ' / ' + V.length; d.querySelector('#pp').disabled = !n; d.querySelector('#ps1').disabled = n === V.length - 1; }, p = k => { n = Math.max(0, Math.min(V.length - 1, n + k)); m(); };
  d.querySelector('#pp').onclick = () => p(-1); d.querySelector('#ps1').onclick = () => p(1); d.addEventListener('keydown', e => { if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); p(1); } if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); p(-1); } });
  d.addEventListener('close', () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }); m(); d.querySelector('.pz').focus();
  if (d.requestFullscreen) d.requestFullscreen().catch(() => { /* la présentation occupe déjà toute la fenêtre */ });
}

/* ---------- Accueil, alertes et recherche ---------- */
function pourJour() {
  const it = [], j15 = addDays(today(), 15);
  restantes().filter(e => aMoi(e) && quand(e) <= j15).forEach(e => { const n = ecart(quand(e)); it.push({ k: 'ech', i: 'assemblee', c: 'org', t: e.t, s: 'Assemblée générale du ' + court(AG().date), e: etatE(e), g: n < 0 ? 0 : n <= 3 ? 1 : 2, a: 'agE', v: e.id }); });
  if (gere() && AG()) { const s = restantes().filter(e => !nomR(e) && quand(e) <= j15).length; if (s) it.push({ k: 'ech', i: 'assemblee', c: 'org', t: pluriel(s, 'étape sans responsable', 'étapes sans responsable'), s: 'Assemblée générale du ' + court(AG().date), e: tag('À désigner', 'org'), g: 1, a: 'va', v: 'assemblee' }); }
  if (CAP()) CAP().chantiers.forEach(x => {
    if (aMoi(x)) { x.etapes.filter(e => !e.fait && e.d && e.d <= addDays(today(), 7)).forEach(e => it.push({ k: 'ech', i: 'cap', c: 'blu', t: e.t, s: x.nom, e: e.d < today() ? tag('En retard', 'red') : tag(court(e.d), 'org'), g: e.d < today() ? 0 : e.d === today() ? 1 : 2, a: 'capO', v: x.id })); if (point(x)) it.push({ k: 'ech', i: 'cap', c: 'blu', t: 'Point du trimestre à faire', s: x.nom, e: tag('À faire', 'gry'), g: 2, a: 'capO', v: x.id }); }
  });
  return it;
}
// Dates suivies par les alertes du téléphone : seulement ce dont la personne est responsable
const dates = () => [...restantes().filter(aMoi).map(e => ({ id: 'ag-' + e.id, titre: e.t, date: quand(e), h: 'assemblee' })), ...(CAP() ? CAP().chantiers.filter(aMoi).flatMap(x => x.etapes.filter(e => !e.fait && e.d).map(e => ({ id: 'cap-' + e.id, titre: x.nom + ', ' + e.t, date: e.d, h: 'cap-c-' + x.id }))) : [])];
const pret = () => Object.keys(Z).every(k => !peut(k) || S['e_' + k] === 'ok');
function cherche(q) {
  const m = plat(q).split(/\s+/).filter(Boolean), ok = (...l) => { const t = plat(l.filter(Boolean).join(' ')); return m.every(x => t.includes(x)); };
  return [...(AG() ? AG().etapes.filter(e => ok(e.t, e.piece, e.note)).slice(0, 6).map(e => ({ t: e.t, s: 'Assemblée générale', a: 'agE', v: e.id, i: 'assemblee' })) : []), ...(CAP() ? CAP().chantiers.filter(x => ok(x.nom, x.but, x.diff, ...x.etapes.map(e => e.t))).slice(0, 6).map(x => ({ t: x.nom, s: 'Chantier CAP 2031', a: 'capO', v: x.id, i: 'cap' })) : [])];
}
const actions = {
  agCle: formCle, agReg: () => formReg(false), agNeuve: () => formReg(true), agRep: formRep, agVote: repriseV, agAjoute: () => fais(() => change('assemblee', y => { y.etapes.push(...neuvesV(y)); }, 'a ajouté les étapes de l\'application de vote'), 'Étapes ajoutées.'), agSans: () => fais(() => change('assemblee', y => { y.sansVote = [...new Set([...(y.sansVote || []), ...neuvesV(y).map(e => e.k)])]; }, 'a écarté les étapes de l\'application de vote'), 'Elles ne seront plus proposées.'), agE: v => formE(v), agF: v => { S.agF = v; rend(); },
  agFait: v => { const e = etape(v); if (!e || !peutE(e)) return; const f = !!e.fait; return fais(() => surEtape(v, x => { if (f) { delete x.fait; delete x.par; } else { x.fait = today(); x.par = S.moi.nom; } }, (f ? 'a rouvert' : 'a terminé') + ' l\'étape « ' + e.t + ' »'), f ? 'Étape à refaire.' : 'Étape terminée.'); },
  capVote: () => gere() && formVote(), capListe: () => gere() && formListe(), capO: v => va('cap', 'c-' + v), capC: v => gere() && formC(v), capPoint: v => formPoint(v), capE: v => formEC(v), capDec: v => formDec(v), capPres: presente,
  capFait: v => { const [id, k] = v.split('/'), x = chantier(id); if (!x || !peutC(x)) return; const e = x.etapes.find(y => y.id === k), f = !!e.fait; return fais(() => surC(id, y => { const z = y.etapes.find(w => w.id === k); if (!z) throw { msg: 'Cette étape n\'existe plus.' }; if (f) delete z.fait; else z.fait = today(); if (!f && y.etat === 'gris') y.etat = 'vert'; }, (f ? 'a rouvert' : 'a terminé') + ' une étape de « ' + x.nom + ' »'), f ? 'Étape à refaire.' : 'Étape terminée.'); }
};
const nb = k => k === 'assemblee' ? restantes().filter(e => quand(e) < today() && (gere() || aMoi(e))).length : gere() ? decisions().length : 0;
return { peut, lit, litUn, assure, pourJour, dates, pret, cherche, vAssemblee, vCap, actions, vide: init, nb };
};
})();
