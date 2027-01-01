/* Espace ASSDCA : messages, projets, communication, modèles et accès */
(function () {
'use strict';
const { esc, today, addDays, court, long, uid, initiales, clone, taille, adresses, adresseOk, texteHtml, pluriel, nettoie, monte, lignes, commun, signe, imageOk, carte, classique, plat } = window.O;
const CFG = window.APP_CONFIG || {}, DEMO = !CFG.clientId, K = DEMO ? window.DEMO : window.MICROSOFT, VERSION = '26.2';
const $ = s => document.querySelector(s);

/* ---------- Référentiels ---------- */
const ST = { atraiter: 'À traiter', attente: 'En attente', traite: 'Traité' };
const CATS = window.CLASSEMENT.noms;
// 23.10 est plus récente que 23.9
const recente = v => { const a = String(v).split('.'), b = String(VERSION).split('.'); for (let i = 0; i < 3; i++) { const d = (+a[i] || 0) - (+b[i] || 0); if (d) return d > 0; } return false; };
/* Classement : chacun garde ses dossiers. Les huit dossiers ne servent qu'à la personne qui les a déjà dans sa boîte */
const huit = () => !!((S.suivi.moi || {}).classement || {}).huit || CATS.filter(c => (S.dossiers.moi || []).some(d => d.haut && d.court === c)).length >= 6;
const OUTIL = /^(conversation history|historique des conversations|sync issues|probl[èe]mes de synchronisation|rss feeds|rss subscriptions|flux rss)/i;
const mesDos = () => (S.dossiers.moi || []).filter(d => !OUTIL.test(d.nom));
const dests = () => huit() ? CATS : mesDos().map(d => d.nom);
const dosDe = n => (S.dossiers.moi || []).find(x => huit() ? x.haut && x.court === n : x.nom === n);
// Catégories proposées : les huit, ou celles que la personne utilise déjà
const catsDe = box => huit() ? CATS : [...new Set(boites().filter(b => !box || b.id === box).flatMap(b => Object.values(S.listes[b.id] || {}).flatMap(l => (l || []).flatMap(m => m.cats || []))))].sort((a, b) => a.localeCompare(b, 'fr'));
function majHuit() {
  if (window.CLASSEMENT.actif || !huit()) return; window.CLASSEMENT.actif = true;
  Object.values(S.listes).forEach(x => Object.values(x).forEach(l => (l || []).forEach(m => { m.cats = window.CLASSEMENT.neuf(m.cats); })));
  if (S.suivi.moi && !(S.suivi.moi.classement || {}).huit && S.etat.moi === 'ok') K.ecrisSuivi(MOI, 'classement', f => { f.huit = true; }).then(f => { S.suivi.moi.classement = f; }).catch(() => {});
}
const FILTRES = { tout: 'Boîte de réception', suivre: 'À suivre', urgent: 'Urgents', libre: 'Non attribués', tard: 'Sans réponse depuis plus de 3 jours', relance: 'À relancer', dort: 'Plus tard', confie: 'Confiés par moi', traite: 'Traités', sentitems: 'Envoyés', drafts: 'Brouillons', archive: 'Archivés', deleteditems: 'Corbeille (éléments supprimés)' };
const DOSS = ['sentitems', 'drafts', 'archive', 'deleteditems'];
const TST = { afaire: 'À faire', encours: 'En cours', attente: 'En attente', avalider: 'À valider', termine: 'Terminé' };
const PST = { idee: 'Idée', redac: 'En rédaction', revoir: 'À revoir', valid: 'À valider', prog: 'Programmée', pub: 'Publiée' };
const CANAUX = { facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', linkedin: 'LinkedIn', site: 'Site web', email: 'E-mail', presse: 'Presse', radio: 'Radio', affiche: 'Affiche' };
const SIGN = [{ id: 'assdca', nom: 'ASSDCA', texte: '{moi}\nASSDCA, Association de Sauvetage et de Secourisme Dieppe Côte d\'Albâtre\n8 rue Léon Rogé, 76200 Dieppe\nSecourir, Aider, Protéger' }, { id: 'solidaires', nom: 'Les Solidaires', texte: '{moi}\nLes Solidaires by ASSDCA\nL\'Écosse Solidaire, 8 rue Léon Rogé, Dieppe\nLes Trouvailles de Valentin, 15 rue Valentin Feldman, Dieppe' }, { id: 'cadets', nom: 'Les Cadets de l\'ASSDCA', texte: '{moi}\nLes Cadets de l\'ASSDCA\nEnsemble aujourd\'hui, s\'engager demain' }];
const MODELES = [{ nom: 'Accusé de réception', texte: 'Bonjour {nom},\n\nNous avons bien reçu votre message. Nous revenons vers vous rapidement.\n\nCordialement,' }, { nom: 'Devenir bénévole', texte: 'Bonjour {nom},\n\nMerci de votre intérêt pour l\'ASSDCA. Un responsable va vous contacter pour échanger sur vos envies et vos disponibilités.\n\nCordialement,' }, { nom: 'Demande de DPS', texte: 'Bonjour {nom},\n\nPour étudier votre demande de poste de secours, pouvez-vous nous préciser le lieu, les horaires et le nombre de personnes attendues ?\n\nCordialement,' }, { nom: 'Don d\'objets', texte: 'Bonjour {nom},\n\nMerci pour votre proposition de don. Pouvez-vous nous envoyer une photo et votre commune, afin d\'organiser la suite ?\n\nBien à vous,' }];
const REGLES = {
  'Gouvernance': 'conseil d\'administration, membre du ca, ca du, assemblée générale, cap 2031, commission éthique, comex, convocation, statuts, jep',
  'Sécurité civile': 'dps, poste de secours, postes de secours, dispositif prévisionnel, secouriste, préfecture, sdis, siracedpc, orsec, ars, vpsp, vpsp01d, vpsp02d, contrôle technique, main courante, sainte-barbe, ste barbe, sécurité civile, trail, cdsc76',
  'Solidarité - ESS': 'boutique, meuble, vêtement, ressourcerie, écosse solidaire, trouvailles de valentin, les solidaires, solidarité',
  'École et formation': 'cadet, école de secourisme, formation, sst, fosst, pse, psc, supports pédagogiques, secours canin',
  'Administration - RH': 'bénévole, bénévolat, jeveuxaider, candidature, adhésion, démission, cotisation, congé, absence, salaire, urssaf, asp, activité partielle, service civique, tig, spip, ressources humaines',
  'Finances et contrats': 'facture, devis, loyer, assurance, sinistre, banque, virement, attestation, contrat, subvention, receipt, invoice, note de frais',
  'Partenaires et communication': 'mairie, ville de, petit-caux, département, agglomération, partenaire, presse, journaliste, interview, reportage, invitation, canva, réseaux sociaux, communication',
  'Numérique': 'microsoft, github, helpdesk, solidatech, mot de passe, password, verification code, sécurité applications, informatique, meta'
};
const DOCS = ['Conventions', 'Réunions', 'Livrables', 'Divers'];
const IC = { contrib: 'M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h5', oeil: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', assemblee: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M9 15.5l2 2 4-4', cap: 'M6 21V4h12l-2.5 4 2.5 4H6', conseil: 'M12 3l8 4v2H4V7zM6 9v8M10 9v8M14 9v8M18 9v8M4 20h16', repondre: 'M10 7L4 12l6 5M4 12h9a7 7 0 0 1 7 7', alertes: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4', annuaire: 'M9 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M18 15c3 .6 4 3 4 6', horloge: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 3', ecartes: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M6 6l12 12', actions: 'M4 5h16v14H4zM8 12l3 3 5-6', corbeille: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6', coche: 'M5 12l5 5L20 7', fermer: 'M6 6l12 12M18 6L6 18', ranger: 'M3 6h7l2 3h9v11H3zM12 12v5M9.5 14.5L12 17l2.5-2.5', dossiers: 'M3 6h7l2 3h9v11H3z', asso: 'M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18', reglages: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', bas: 'M6 9l6 6 6-6', jour: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', messages: 'M3 5h18v14H3zM3 7l9 6 9-6', projets: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', com: 'M3 10v4h4l9 5V5l-9 5zM19 9a4 4 0 0 1 0 6', modeles: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7', acces: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', tache: 'M4 5h16v14H4zM8 12l3 3 5-6', plus: 'M12 5v14M5 12h14', pj: 'M21 11l-9 9a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8', agenda: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4', bilan: 'M5 20V10M12 20V4M19 20v-7', chercher: 'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M15.5 15.5L21 21', gens: 'M9 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M18 15c3 .6 4 3 4 6', attentes: 'M4 8h13l-3-3M20 16H7l3 3', reunions: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5', tout: 'M4 6h16M4 12h16M4 18h16', note: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', sortie: 'M9 21H4V3h5M16 17l5-5-5-5M21 12H9', maj: 'M20 11a8 8 0 1 0-2 6M20 4v7h-7' };
const ic = (n, t = 20) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;

/* ---------- État ---------- */
const S = { filO: new Set(), moi: null, pers: null, acces: null, accesT: null, vue: 'jour', arg: '', onglet: 'tout', box: 'toutes', filtre: 'tout', dossiers: {}, cherche: '', trouve: null, sel: null, op: false, liens: false, listes: {}, suites: {}, suivi: {}, etat: {}, corps: {}, conv: {}, neufs: {}, neufVu: {}, modeles: null, modelesT: null, proj: null, ann: null, com: null, comT: null, marque: '', sem: 0, demandes: [], charge: true };
const boot = () => !DEMO && (CFG.admins || []).some(a => a.toLowerCase() === S.moi.email);
const admin = () => !!S.pers && S.pers.acces === 'admin';
const MOI = { id: 'moi', nom: 'Ma boîte', signature: 'assdca' };
const boites = () => [MOI, ...S.acces.boites.filter(b => admin() || (S.pers.boites || []).includes(b.id))];
const boite = id => boites().find(b => b.id === id);
const nomDe = email => { const p = S.acces.personnes.find(x => x.email === email); return p ? p.nom : email; };
const signatures = () => (S.acces.signatures && S.acces.signatures.length ? S.acces.signatures : SIGN);
// Signature personnelle : rangée dans la boîte de la personne, jamais dans SharePoint ni dans le code
const maSig = () => { const s = (S.suivi.moi || {}).signature; return s && (s.nom || s.avant || s.img || s.apres || s.lienT) ? s : null; };
// Le logo est réduit une fois, puis joint à chaque email signé
async function litLogo() { try { const i = new Image(); i.src = 'logo.png'; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 176; c.getContext('2d').drawImage(i, 0, 0, 176, 176); S.logo = c.toDataURL('image/png'); } catch (e) { S.logo = ''; } }
const rendSig = (s, src) => s.modele === 'classique' ? classique(s, src || S.logo) : signe(s, src);
const imgSig = s => s.modele === 'classique' ? S.logo : s.img;
const rendAsso = (s, src) => { const l = s.texte.replace(/\{moi\}/g, nomJoli()).split('\n').map(x => x.trim()).filter(Boolean); return carte('', l[0] || '', l.slice(1).map(esc), src || S.logo); };
const nomJoli = () => S.moi.nom.replace(/\p{Lu}{2,}/gu, x => x[0] + x.slice(1).toLowerCase());
const sigDe = box => box === 'moi' ? (maSig() ? 'moi' : 'assdca') : (boite(box) || {}).signature || 'assdca';
async function chercheSig() {
  const vues = [];
  for (const m of tous('sentitems').filter(x => x.box === 'moi').slice(0, 30)) {
    let l; try { const c = await K.ouvre(MOI, m.id); l = lignes(c.html, c.images); } catch (e) { continue; }
    if (!l.some(x => x.i && imageOk(x.i))) continue;
    for (const v of vues) { const s = commun(l, v); if (s) return s; }
    vues.push(l);
  }
  return null;
}
const gardeSig = s => K.ecrisSuivi(MOI, 'signature', f => { Object.assign(f, { modele: '', formule: '', nom: '', fonction: '', tels: '', email: '', avant: '', img: '', w: 0, apres: '', lienT: '', lienU: '' }, s, { cherche: today() }); }).then(f => { S.suivi.moi = S.suivi.moi || {}; S.suivi.moi.signature = f; });
// Au premier lancement, la signature Outlook est reprise toute seule
async function sigAuto() {
  if (S.etat.moi !== 'ok' || S.sigEnCours || (S.suivi.moi || {}).signature || !tous('sentitems').some(m => m.box === 'moi')) return;
  S.sigEnCours = true;
  try { const s = await chercheSig(); await gardeSig(s || {}); if (s) dit('Votre signature Outlook a été reprise.', { fait: () => A.maSig(), nom: 'La moderniser' }); } catch (e) { /* on réessaiera au prochain lancement */ }
  S.sigEnCours = false; rend();
}
const modeles = () => (S.modeles && S.modeles.liste) || MODELES;
const erreur = e => { if (e && e.code !== 'autorisation') console.warn(e && (e.code || e.message), e && e.detail || ''); return (e && e.msg) || 'Une erreur est survenue. Réessayez.'; };

let minuteur;
function dit(msg, o = {}) {
  const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${o.fait ? `<button type="button" class="b2">${esc(o.nom || 'Annuler')}</button>` : ''}`; t.className = 'on' + (o.mal ? ' mal' : '');
  if (o.fait) t.querySelector('button').onclick = () => { t.className = ''; o.fait(); };
  clearTimeout(minuteur); minuteur = setTimeout(() => { t.className = ''; }, o.fait || o.mal ? 7000 : 3200);
}
async function fais(fn, ok) { try { const r = await fn(); if (ok) dit(ok); return r === undefined ? true : r; } catch (e) { dit(erreur(e), { mal: 1 }); return false; } finally { rend(); } }

/* ---------- Données de l'Espace ---------- */
const garde = (avant, apres, o) => { const g = window.GUARD.checkSave(avant, apres, o); if (g) throw { code: 'garde', msg: g }; };
async function changeAcces(fn, action) {
  if (!admin() && !boot()) throw { msg: 'Seul un administrateur peut modifier les accès.' };
  for (let i = 0; i < 4; i++) {
    const d = clone(S.acces); fn(d);
    d.historique = [{ le: new Date().toISOString(), par: S.moi.nom, action }, ...(d.historique || [])].slice(0, 300);
    if (!d.personnes.some(p => p.acces === 'admin')) throw { msg: 'Il doit rester au moins un administrateur.' };
    garde(S.acces, d);
    try { S.accesT = await K.ecrisAcces(d, S.accesT); S.acces = d; return; }
    catch (e) { if (e.code !== 412) throw e; const r = await K.lisAcces(); S.acces = r.data; S.accesT = r.etag; }
  }
  throw { msg: 'Le fichier des accès est très sollicité. Réessayez dans un instant.' };
}
async function changeModeles(liste) { const d = { liste }; garde(S.modeles || {}, d); try { S.modelesT = await K.ecrisModeles(d, S.modelesT); S.modeles = d; } catch (e) { if (e.code === 412) { await litModeles(); throw { msg: 'Quelqu\'un vient de modifier les modèles. Reprenez votre changement.' }; } throw e; } }
async function litModeles() { const r = await K.lisModeles(); S.modeles = r.data; S.modelesT = r.etag; }

/* Raccourcis de l'icône : l'action demandée attend la fin de la connexion */
try { const q = new URLSearchParams(location.search).get('faire'); if (['email', 'note', 'tache'].includes(q)) { sessionStorage.setItem('faire', q); history.replaceState(null, '', location.pathname + location.hash); } } catch (e) { /* sans mémoire */ }
function lanceFaire() { let q = null; try { q = sessionStorage.getItem('faire'); sessionStorage.removeItem('faire'); } catch (e) { /* sans mémoire */ } if (!q || fen) return; if (q === 'email') A.ecrire(); else if (q === 'note') A.noter(); else if ((S.proj || []).length) A.tache(''); else dit('Aucun projet ne vous est ouvert pour créer une tâche.', { mal: 1 }); }
async function demarre() {
  try {
    if (!DEMO && window.MICROSOFT.app === null) S.moi = await K.init(); else S.moi = await K.init();
    if (!S.moi) return ecran('Espace ASSDCA', 'Messages, projets et communication de l\'association, au même endroit.', '<button type="button" class="b1" data-a="login">Se connecter avec Microsoft 365</button>');
    let r = null;
    try { r = await K.lisAcces(); } catch (e) { if (e.code !== 403 && e.code !== 404) throw e; }
    if ((!r || !r.data) && boot()) {
      const d = { version: 1, creeLe: today(), personnes: [{ id: uid(), nom: S.moi.nom, email: S.moi.email, acces: 'admin', boites: [], projets: true, com: true }], boites: [], signatures: SIGN, historique: [{ le: new Date().toISOString(), par: S.moi.nom, action: 'a créé l\'Espace' }] };
      const t = await K.ecrisAcces(d, null); await K.ecrisModeles({ liste: MODELES }, null).catch(() => {}); r = { data: d, etag: t };
    }
    if (!r || !r.data) return attente();
    S.acces = Object.assign({ personnes: [], boites: [], historique: [] }, r.data); S.accesT = r.etag;
    S.pers = S.acces.personnes.find(p => p.email === S.moi.email) || null;
    if (boot() && (!S.pers || S.pers.acces !== 'admin')) { await changeAcces(d => { const p = d.personnes.find(x => x.email === S.moi.email); if (p) p.acces = 'admin'; else d.personnes.push({ id: uid(), nom: S.moi.nom, email: S.moi.email, acces: 'admin', boites: [], projets: true, com: true }); }, 'administrateur de secours'); S.pers = S.acces.personnes.find(p => p.email === S.moi.email); }
    if (!S.pers || !['admin', 'membre'].includes(S.pers.acces)) { S.acces = null; return attente(); }
    if (S.logo == null) await litLogo();
    route(); rend();
    await Promise.all([litTout().then(() => BU.arrive()), litModeles().catch(() => {}), admin() ? litDemandes() : 0]);
    lanceFaire(); if (admin()) copieAuto(); controleProg(); BU.controleRel(); verifieNeufs();
  } catch (e) { ecran('Ouverture impossible', erreur(e), '<button type="button" class="b1" data-a="recharge">Réessayer</button><button type="button" class="b2" data-a="logout">Changer de compte</button>'); }
}
async function attente() {
  const ok = await K.demande(S.moi).catch(() => false);
  const ad = (CFG.admins || [])[0] || '';
  ecran(ok ? 'Demande envoyée' : 'Accès sur approbation', `Bonjour ${S.moi.nom}. ${ok ? 'Un administrateur doit approuver votre accès. Vous ne voyez rien d\'ici là.' : 'Votre compte n\'a pas encore accès à cet espace. Écrivez à ' + ad + ' pour le demander.'}`, '<button type="button" class="b1" data-a="recharge">Vérifier à nouveau</button><button type="button" class="b2" data-a="logout">Changer de compte</button>');
}
function ecran(titre, texte, boutons) { peints = {}; $('#app').innerHTML = `${barreDemo()}<main class="seul"><div class="card"><img src="logo.png" alt="Logo de l'ASSDCA" width="120" height="120"><h1>${esc(titre)}</h1><p>${esc(texte)}</p><div class="wrap">${boutons}</div></div></main>`; }
const barreDemo = () => DEMO ? `<div class="demo"><b>Démonstration, contenus fictifs.</b><span>Vue de :</span>${K.personnes.map(([id, n]) => `<button type="button" class="chip${K.qui === id ? ' on' : ''}" aria-pressed="${K.qui === id}" data-a="qui" data-v="${id}">${esc(n)}</button>`).join('')}<button type="button" class="chip" data-a="logout">Tout remettre à zéro</button></div>` : '';
async function litDemandes() { try { S.demandes = await K.demandes(); } catch (e) { S.demandes = []; } rend(); }

/* ---------- Messages ---------- */
async function litAgenda() { try { S.essaiA = !!sessionStorage.getItem('essaiA'); S.essaiT = !!sessionStorage.getItem('essaiT'); } catch (e) { S.essaiA = false; } try { S.rdv = await K.agenda(today(), addDays(today(), 8)); S.etatA = 'ok'; } catch (e) { S.rdv = []; S.detA = [K.refus, e.code, e.detail].filter(x => x && x !== 'autorisation').join(', ').slice(0, 160); S.etatA = e.code === 'autorisation' || e.code === 403 || e.code === 401 ? 'autoriser' : 'panne'; } rend(); }
const heure = r => r.jour ? 'Journée' : r.de.slice(11, 16).replace(':', ' h ');
async function litTout() {
  S.charge = true;
  await Promise.all(seulCt() ? [] : [...boites().map(b => litBoite(b)), S.pers.projets ? litProjets() : 0, S.pers.com ? litCom() : 0, litAgenda(), BU.lit(), CO.lit(), PI.lit()]);
  S.charge = false; S.maj = new Date(); rend(); sigAuto(); visiteAuto();
}
const litDossiers = b => K.dossiers(b).then(l => { S.dossiers[b.id] = l; if (b.id === 'moi') { S.dosLu = true; majHuit(); } rend(); }).catch(() => {});
async function litBoite(b) {
  try {
    const [r, s, f] = await Promise.all([K.liste(b, 'inbox'), K.liste(b, 'sentitems'), K.lisSuivi(b)]);
    // Une relecture ajoute les nouveaux messages sans perdre les plus anciens déjà chargés
    const av = S.listes[b.id] || {}, sv = S.suites[b.id] || {}, joins = (n, d) => { const l = n.items, fin = l.length ? l[l.length - 1].date : ''; const plus = n.suite && fin ? (av[d] || []).filter(x => x.date < fin) : []; return [l.concat(plus), plus.length ? sv[d] : n.suite]; };
    const [i1, i2] = joins(r, 'inbox'), [s1, s2] = joins(s, 'sentitems');
    S.listes[b.id] = Object.assign({}, av, { inbox: i1, sentitems: s1 }); S.suites[b.id] = Object.assign({}, sv, { inbox: i2, sentitems: s2 });
    if (!S.dossiers[b.id]) { S.dossiers[b.id] = []; litDossiers(b); } S.suivi[b.id] = f; S.etat[b.id] = 'ok'; if (b.id === 'moi') { majHuit(); await ecarte(); } classe(b);
  } catch (e) { S.etat[b.id] = e.code === 'autorisation' ? 'autoriser' : e.code === 403 || e.code === 404 ? 'droit' : 'panne'; S.etatMsg = erreur(e); }
  rend();
}
// Jamais dans une boîte partagée : les catégories y sont vues par toute l'équipe
// Classement automatique : seulement les nouveaux messages sans catégorie, jamais ceux qu'une personne a classés elle-même
// Les mots ajoutés sous les anciennes catégories sont repris dans les nouvelles
const regles = () => { const p = S.acces.regles || {}, r = Object.assign({}, REGLES); for (const [k, n] of Object.entries(window.CLASSEMENT.avant)) if (p[k]) r[n] += ', ' + p[k]; for (const c of CATS) if (p[c] != null) r[c] = p[c]; return r; };
const compte = t => { const R = regles(); let mieux = '', n = 0; t = ' ' + plat(t).replace(/[^a-z0-9@.]+/g, ' ') + ' '; for (const c of CATS) { const k = R[c].split(',').map(x => plat(x).replace(/[^a-z0-9@.]+/g, ' ').trim()).filter(x => x.length > 2).filter(x => x.includes('@') || x.includes('.') ? t.includes(x) : t.includes(' ' + x + ' ') || t.includes(' ' + x + 's ')).length; if (k > n) { n = k; mieux = c; } } return mieux; };
const devine = m => compte(m.sujet + ' ' + m.de.nom + ' ' + m.de.email);
/* Dossier proposé : celui déjà choisi pour cet expéditeur s'il est extérieur, sinon la catégorie, sinon les mots de l'objet */
const externe = e => !!e && e.split('@')[1] !== S.moi.email.split('@')[1] && !S.acces.boites.some(b => b.adresse === e);
const habitudes = () => ((S.suivi.moi || {}).habitudes || {}).h || {};
let memo = new Map(), memoR = null;
function propose(m) {
  const h = externe(m.de.email) && habitudes()[m.de.email.toLowerCase()]; if (h && dosDe(h)) return h; if (!huit()) return ''; if (CATS.includes(h)) return h;
  const c = m.cats.find(x => CATS.includes(x)); if (c) return c;
  if (memoR !== S.acces.regles) { memo = new Map(); memoR = S.acces.regles; } if (!memo.has(m.cle)) memo.set(m.cle, devine(m)); return memo.get(m.cle);
}
const estFacture = m => (huit() ? propose(m) : devine(m)) === 'Finances et contrats';
const enClasse = new Set();
async function classe(b) {
  if (b.id !== 'moi' || !huit() || S.acces.sansClassement || enClasse.has(b.id)) return; enClasse.add(b.id);
  try { let fait = 0;
    for (const m of ((S.listes[b.id] || {}).inbox || []).slice()) {
      if (fait >= 20 || m.date.slice(0, 10) < (S.acces.creeLe || '')) break;
      if (m.cats.some(c => CATS.includes(c)) || ((S.suivi[b.id] || {})[m.cle] || {}).catMain) continue;
      const c = devine(m); if (!c) continue;
      await K.categories(b, m.id, [...m.cats, c]); patchLocal(m, { cats: [...m.cats, c] }); fait++;
    }
    if (fait) rend();
  } catch (e) { /* le classement reprendra à la prochaine lecture */ }
  enClasse.delete(b.id);
}
const cleBox = m => m.box + '|' + m.cle;
function decore(m) {
  const f = (S.suivi[m.box] || {})[m.cle] || {}, moi = m.box === 'moi', recu = m.dossier === 'inbox';
  // Avant l'ouverture de l'Espace, les anciens messages ne sont pas comptés comme « à traiter »
  let st = f.st || (recu && m.date.slice(0, 10) >= (S.acces.creeLe || '') ? 'atraiter' : '');
  // Une réponse envoyée depuis Outlook compte aussi
  const rep = recu && !f.st && ((S.listes[m.box] || {}).sentitems || []).some(x => x.conv === m.conv && x.date > m.date);
  if (rep) st = 'traite';
  const dort = moi && !!f.revient && f.revient > today() && f.st !== 'traite', revenu = moi && !!f.revient && f.revient <= today() && st !== 'traite'; if (dort) st = 'dort'; else if (revenu && !st) st = 'atraiter';
  const actif = f.rep && f.rep.email !== S.moi.email && Date.now() - new Date(f.rep.le) < 20 * 60000 ? f.rep.nom : '';
  const relance = !!f.rel && f.rel <= today() && !['traite', 'dort'].includes(st), tard = st === 'atraiter' && m.date.slice(0, 10) < addDays(today(), -3);
  return Object.assign({}, m, { f, st, rep, actif, relance, tard, dort, revenu, urgent: !!f.urgent && !['traite', 'dort'].includes(st), resp: moi ? S.moi.email : f.resp || '', boite: (boite(m.box) || {}).nom || '', qui: !['sentitems', 'drafts'].includes(m.dossier) ? m.de.nom || m.de.email : 'À ' + (m.a.map(x => x.nom || x.email).join(', ') || 'compléter') });
}
function tous(dossier = 'inbox') { return boites().filter(b => S.etat[b.id] === 'ok').flatMap(b => (S.listes[b.id] || {})[dossier] || []).map(decore).sort((a, b) => a.date < b.date ? 1 : -1); }
// Messages suivis mais plus anciens que la liste chargée : la fiche garde de quoi les retrouver
function anciens() { const vus = new Set([...tous(), ...tous('sentitems'), ...tous('archive')].map(cleBox)); return boites().filter(b => S.etat[b.id] === 'ok').flatMap(b => Object.entries(S.suivi[b.id] || {}).filter(([c, f]) => f.m && (f.st !== 'traite' || (f.conf && f.conf.par === S.moi.email && !f.conf.vu)) && !vus.has(b.id + '|' + c)).map(([c, f]) => decore(Object.assign({ cle: c, box: b.id, dossier: 'inbox', lu: true, a: [], cats: [], apercu: '', lien: '' }, f.m)))); }
const TEST = { dort: m => m.dort, suivre: m => !!m.st && !['traite', 'dort'].includes(m.st), urgent: m => m.urgent, libre: m => m.box !== 'moi' && !m.f.resp && !!m.st && m.st !== 'traite', tard: m => m.tard, relance: m => m.relance, confie: m => !!m.f.conf && m.f.conf.par === S.moi.email, traite: m => m.st === 'traite', tout: m => !m.dort && !(m.box === 'moi' && S.neufs[(m.de.email || '').toLowerCase()]) };
function vus() {
  if (S.trouve) return S.trouve.map(decore);
  if (S.filtre.startsWith('f:')) { const [, bx, id] = S.filtre.split(':'); return ((S.listes[bx] || {})[id] || []).map(decore).filter(m => !S.cat || m.cats.includes(S.cat)); }
  const d = DOSS.includes(S.filtre) ? S.filtre : 'inbox';
  let l = d === 'inbox' ? [...tous(), ...(S.filtre === 'relance' ? tous('sentitems') : []), ...(S.filtre !== 'tout' ? anciens() : anciens().filter(m => m.revenu))].filter(TEST[S.filtre]).sort((a, b) => (S.filtre === 'tout' ? !!b.revenu - !!a.revenu : 0)) : tous(d); if (d === 'drafts') { const p = programmes().map(x => x.id); l = l.filter(m => !p.includes(m.id)); }
  return l.filter(m => (S.box === 'toutes' || m.box === S.box) && (!S.cat || m.cats.includes(S.cat)));
}
/* Échanges : dans la liste, les emails d'une même conversation tiennent sur une ligne. Les brouillons restent à part */
const cleFil = m => m.conv && m.dossier !== 'drafts' ? m.box + '|' + m.conv : 'x|' + cleBox(m);
function fils(l) { const g = new Map(); l.forEach(m => { const k = cleFil(m); if (g.has(k)) g.get(k).push(m); else g.set(k, [m]); }); return [...g.entries()].map(([k, x]) => ({ k, l: x })); }
// Emails visés par un geste sur une ligne : tout l'échange s'il est replié, sauf les emails que l'on a envoyés
const visePar = m => { const f = fils(vus()).find(x => x.k === cleFil(m)); if (!f || f.l.length < 2 || S.filO.has(f.k)) return [m]; const t = f.l.filter(x => x.dossier !== 'sentitems'); return cleBox(f.l[0]) === cleBox(m) && t.length ? t : [m]; };
const courant = () => { if (!S.sel) return null; for (const b of boites()) for (const l of Object.values(S.listes[b.id] || {})) { const m = l.find(x => cleBox(x) === S.sel); if (m) return decore(m); } const t = (S.trouve || []).find(x => cleBox(x) === S.sel); if (t) return decore(t); const v = Object.values(S.conv).flatMap(x => x.l || []).find(x => cleBox(x) === S.sel); return anciens().find(x => cleBox(x) === S.sel) || (v ? decore(v) : null); };
function patchLocal(m, o) { for (const l of Object.values(S.listes[m.box] || {})) for (const x of l) if (x.cle === m.cle) Object.assign(x, o); (S.trouve || []).forEach(x => { if (cleBox(x) === cleBox(m)) Object.assign(x, o); }); }
async function suit(m, fn) {
  const b = boite(m.box);
  S.suivi[b.id] = S.suivi[b.id] || {};
  S.suivi[b.id][m.cle] = await K.ecrisSuivi(b, m.cle, f => { f.m = { id: m.id, de: m.de, a: m.a, sujet: m.sujet, date: m.date, conv: m.conv, dossier: m.dossier, parent: m.parent || '' }; fn(f); if (f.conf) { if (f.st === 'traite') f.conf.fait = f.conf.fait || { par: S.moi.nom, le: new Date().toISOString() }; else { delete f.conf.fait; delete f.conf.vu; } } });
}
/* Conversation : les autres emails du même échange, avec seulement ce que chacun a écrit */
const sansBandeau = t => (t || '').replace(/^\s*ATTENTION\s*:[\s\S]{0,400}?contenu soit s[uû]r\.?\s*/i, '').replace(/\n{3,}/g, '\n\n').trim();
async function litConv(m) {
  if (!m.conv) return; const k = m.box + '|' + m.conv, b = boite(m.box);
  try {
    const vus2 = new Map(); (await K.conversation(b, m.conv)).forEach(x => { const y = vus2.get(x.cle); if (!y || (y.dossier !== 'inbox' && x.dossier === 'inbox')) vus2.set(x.cle, x); });
    const l = [...vus2.values()].sort((x, y) => x.date < y.date ? -1 : 1), a = S.conv[k] || {}; S.conv[k] = { l, t: a.t || {}, max: a.max || 10 }; rend(); await litTextes(k, b);
  } catch (e) { S.conv[k] = Object.assign({ l: [], t: {}, max: 10 }, S.conv[k], { panne: 1 }); rend(); }
}
async function litTextes(k, b) {
  const v = S.conv[k], f = v.l.slice(-v.max).filter(x => v.t[x.id] == null && cleBox(x) !== S.sel), un = async () => { for (let x; (x = f.pop());) { try { v.t[x.id] = sansBandeau(await K.propre(b, x.id)) || '(sans texte)'; } catch (e) { v.t[x.id] = sansBandeau(x.apercu); } } };
  if (f.length) { await Promise.all([un(), un()]); rend(); }
}
function vConv(m) {
  const v = m.conv && S.conv[m.box + '|' + m.conv]; if (!v) return ''; if (v.panne && !v.l.length) return '<p class="mut esp">La conversation n\'a pas pu être lue.</p>'; if (v.l.length < 2) return '';
  const l = v.l.slice(-v.max), long2 = t => t.length > 900;
  return `<h2 class="esp">Conversation, ${v.l.length} emails</h2><div class="fils">${v.l.length > v.max ? '<button type="button" class="b2" data-a="convPlus">Voir les plus anciens</button>' : ''}${l.map(x => { const ici = x.cle === m.cle, moi = x.dossier === 'sentitems', t = v.t[x.id]; return `<div class="bul${moi ? ' moi' : ''}${ici ? ' ici' : ''}"><span class="mut"><b>${esc(moi ? (x.box === 'moi' ? 'Vous' : x.de.nom || x.de.email) : x.de.nom || x.de.email)}</b>, ${court(x.date)} à ${new Date(x.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}${x.pj ? ', pièce jointe' : ''}</span>${ici ? '<span>Email affiché au-dessus.</span>' : `<span>${t == null ? esc(sansBandeau(x.apercu)) + '…' : texteHtml(long2(t) && !v['o' + x.id] ? t.slice(0, 700) + '…' : t)}</span><span class="wrap">${t && long2(t) && !v['o' + x.id] ? `<button type="button" class="b2 pt" data-a="convTout" data-v="${esc(x.id)}">Tout lire</button>` : ''}<button type="button" class="b2 pt" data-a="convOuvre" data-v="${esc(cleBox(x))}">Ouvrir</button></span>`}</div>`; }).join('')}</div>`;
}
async function ouvreMessage(m) {
  if (m.dossier === 'drafts') return reprend(m);
  S.sel = cleBox(m); S.op = true; S.liens = false; S.note = ''; const autres = S.vue === 'messages' ? visePar(m).filter(x => cleBox(x) !== S.sel && !x.lu && x.dossier === 'inbox') : []; rend(); const p = $('#lecture'); if (p) p.scrollTop = 0;
  litConv(m); if (!S.corps[S.sel]) { const s = S.sel; try { S.corps[s] = await K.ouvre(boite(m.box), m.id); } catch (e) { S.corps[s] = { panne: e.code === 404 ? 'Ce message a été déplacé ou supprimé dans Outlook.' : erreur(e) }; } rend(); }
  if (m.f.conf && m.f.conf.fait && m.f.conf.par === S.moi.email && !m.f.conf.vu) suit(m, f => { if (f.conf) f.conf.vu = true; }).then(rend).catch(() => {});
  for (const x of autres) K.lu(boite(x.box), x.id, true).then(() => { patchLocal(x, { lu: true }); rend(); }).catch(() => {});
  if (!m.lu && m.dossier === 'inbox') { K.lu(boite(m.box), m.id, true).then(() => { patchLocal(m, { lu: true }); rend(); }).catch(() => {}); }
}
async function ouvreCle(box, cle) {
  const trouve = [...tous(), ...tous('sentitems'), ...tous('archive'), ...anciens()].find(m => m.box === box && m.cle === cle);
  if (!trouve) { const f = (S.suivi[box] || {})[cle]; if (!f || !f.m) return dit('Ce message n\'est pas accessible avec vos droits.', { mal: 1 }); S.trouve = [Object.assign({ cle, box, dossier: 'inbox', lu: true, cats: [], apercu: '', lien: '' }, f.m)]; }
  else { S.trouve = null; S.box = 'toutes'; S.cat = ''; S.filtre = DOSS.includes(trouve.dossier) ? trouve.dossier : trouve.st && trouve.st !== 'traite' ? 'suivre' : 'tout'; }
  ferme(); if (S.vue !== 'messages') va('messages'); ouvreMessage(trouve || decore(S.trouve[0]));
}

/* ---------- Projets (mêmes règles que « Suivi des projets ») ---------- */
async function litProjets() {
  try {
    const r = await K.lisProjets(); S.ann = r.annuaire;
    const p = (S.ann.personnes || []).find(x => (x.email || '').toLowerCase() === S.moi.email); S.projMoi = p ? p.id : '';
    const tout = p && p.acces === 'admin';
    S.proj = p && p.acces ? r.projets.filter(x => (x.data.statut || 'actif') === 'actif' && (tout || x.data.piloteId === p.id || (x.data.equipe || []).some(e => e.personId === p.id))).sort((a, b) => a.data.nom.localeCompare(b.data.nom, 'fr')) : []; S.etatP = 'ok';
  } catch (e) { S.proj = []; S.etatP = erreur(e); }
  rend();
}
const projet = k => (S.proj || []).find(p => p.key === k);
const nomProj = id => { const p = ((S.ann || {}).personnes || []).find(x => x.id === id); return p ? p.nom : 'Non attribuée'; };
const fin = t => t.debut && +t.duree > 0 ? addDays(t.debut, t.duree - 1) : t.echeance || '';
const avance = p => { const t = p.data.taches || [], n = t.filter(x => x.statut === 'termine').length; return { n, tot: t.length, pct: t.length ? Math.round(n * 100 / t.length) : 0 }; };
async function changeProjet(k, fn, action) {
  for (let i = 0; i < 4; i++) {
    let p = projet(k);
    if (i) { const x = await K.lisProjet(k); Object.assign(p, x); }
    const v = p.data.verrou;
    if (v && v.email !== S.moi.email && new Date(v.jusqua) > new Date()) throw { msg: `${v.nom} modifie ce projet dans Suivi des projets. Réessayez dans quelques minutes.` };
    const d = clone(p.data); d.taches = d.taches || []; fn(d);
    d.historique = [{ q: new Date().toISOString(), par: S.moi.nom, action }, ...(d.historique || [])].slice(0, 200); d.majLe = new Date().toISOString(); d.majPar = S.moi.nom;
    garde(p.data, d);
    try { p.etag = await K.ecrisProjet(k, d, p.etag); p.data = d; return; } catch (e) { if (e.code !== 412) throw e; }
  }
  throw { msg: 'Le projet vient d\'être modifié par quelqu\'un d\'autre. Réessayez.' };
}
function poseStatut(k, id, st) {
  const p = projet(k), t0 = p.data.taches.find(t => t.id === id);
  // Une tâche terminée par quelqu'un d'autre que le pilote passe d'abord « À valider »
  if (st === 'termine' && t0.statut !== 'avalider' && p.data.piloteId && p.data.piloteId !== S.projMoi && t0.respId !== p.data.piloteId) st = 'avalider';
  return changeProjet(k, d => { const t = d.taches.find(x => x.id === id); t.statut = st; t.termineLe = st === 'termine' ? today() : ''; if (st === 'avalider') t.rendu = { par: S.projMoi, le: today() }; if (st === 'termine' && t0.statut === 'avalider') t.validePar = S.projMoi; }, st === 'avalider' ? `a rendu la tâche « ${t0.titre} » pour validation` : `a passé la tâche « ${t0.titre} » en « ${TST[st]} »`);
}

/* ---------- Communication (mêmes règles que l'application Communication) ---------- */
async function litCom() {
  try { const r = await K.lisCom(); S.com = r.data; S.comT = r.etag; S.comMoi = S.com && (S.com.personnes || []).find(p => (p.email || '').toLowerCase() === S.moi.email) || null; if (!S.comMoi) S.com = null; S.etatC = 'ok'; }
  catch (e) { S.com = null; S.etatC = erreur(e); }
  rend();
}
const redige = () => !!S.comMoi && ['admin', 'com'].includes(S.comMoi.role);
const marque = id => (S.com.reglages.marques || []).find(m => m.id === id) || { nom: id || 'Sans marque', couleur: '#475467', fond: '#F2F4F7' };
const approbs = p => (marque(p.marque).approbateurs || []).filter(id => S.com.personnes.some(x => x.id === id));
const dejaA = p => (p.approbations || []).map(a => a.par);
const peutApprouver = p => { const a = approbs(p); return p.statut === 'valid' && !!S.comMoi && !dejaA(p).includes(S.comMoi.id) && (a.length ? a.includes(S.comMoi.id) : redige()); };
const texteDe = p => (p.canaux || []).map(k => (p.textes || {})[k]).find(t => (t || '').trim()) || '';
async function changeCom(fn, action) {
  for (let i = 0; i < 4; i++) {
    const d = clone(S.com); fn(d); d.historique = [{ q: new Date().toISOString(), par: S.moi.nom, action }, ...(d.historique || [])].slice(0, 300);
    garde(S.com, d, { roles: { list: x => x && x.personnes, key: 'role', canChange: false } });
    try { S.comT = await K.ecrisCom(d, S.comT); S.com = d; return; } catch (e) { if (e.code !== 412) throw e; const r = await K.lisCom(); S.com = r.data; S.comT = r.etag; }
  }
  throw { msg: 'Le fichier de communication est très sollicité. Réessayez dans un instant.' };
}
const changePub = (id, fn, action) => changeCom(d => { const p = d.publications.find(x => x.id === id); if (!p) throw { msg: 'Cette publication n\'existe plus.' }; fn(p); }, action);

/* ---------- Affichage ---------- */
let peints = {};
function peins(id, html) { if (peints[id] === html) return false; const n = document.getElementById(id); if (!n) return false; const a = document.activeElement, f = a && n.contains(a) && a.id ? a.id : null, pos = f && a.selectionStart; n.innerHTML = html; peints[id] = html; if (f) { const x = document.getElementById(f); if (x) { x.focus({ preventScroll: true }); try { x.setSelectionRange(pos, pos); } catch (e) { /* champ sans curseur */ } } } return true; }
/* Menus : [identifiant, nom, icône, pages], chaque page : [adresse, nom, nombre à voir] */
// Responsable qui ne tient qu'une fiche de l'assemblée : il ne voit que sa fiche, sans messagerie ni agenda
const seulCt = () => !!S.pers && S.pers.acces !== 'admin' && (S.pers.contrib || []).length > 0 && !S.pers.projets && !S.pers.com && !S.pers.bureau && !S.pers.conseil && !S.pers.assemblee && !S.pers.cap && !(S.pers.boites || []).length;
const GROUPES = () => seulCt() ? [['asso', 'Ma fiche AG', 'contrib', [['contrib', 'Ma fiche AG', CT.nb(), 'Assemblée', 'Contenus pour l\'assemblée']]]] : [
  ['accueil', 'Accueil', 'jour', [['jour', 'Accueil']]],
  ['echanges', 'Échanges', 'messages', [['messages', 'Messages', tous().filter(m => m.st === 'atraiter').length], ['gens', 'Personnes et Teams'], ['modeles', 'Modèles de réponse']]],
  ['actions', 'Actions', 'actions', [S.pers.projets && ['projets', 'Projets'], S.pers.com && ['com', 'Communication', S.com ? S.com.publications.filter(peutApprouver).length : 0], ['attentes', 'Qui attend quoi', BU.nDois()]].filter(Boolean)],
  (BU.peut() || CO.peut() || PI.peut('assemblee') || PI.peut('cap') || CT.peut()) && ['asso', 'Association', 'asso', [...(BU.peut() ? [['reunions', 'Réunions', 0, 'Suivi', 'Ordres du jour et comptes rendus'], ['reunions-decisions', 'Décisions', 0, 'Suivi', 'Ce qui reste à appliquer'], ['reunions-echeances', 'Échéances', BU.alertes().length, 'Suivi', 'Conventions et agréments'], ['reunions-subventions', 'Subventions', 0, 'Suivi', 'Dossiers déposés et réponses']] : []), CO.peut() && ['conseil', 'Conseil', CO.nb(), 'Gouvernance', 'Administrateurs et mandats'], PI.peut('assemblee') && ['assemblee', 'Assemblée', PI.nb('assemblee'), 'Gouvernance', 'Préparation, étape par étape'], PI.peut('cap') && ['cap', 'CAP 2031', PI.nb('cap'), 'Gouvernance', 'Chantiers du projet associatif'], CT.peut() && ['contrib', admin() ? 'Contributions AG' : 'Ma fiche AG', CT.nb(), 'Gouvernance', admin() ? 'Fiches des responsables' : 'Contenus pour l\'assemblée']].filter(Boolean).sort((a, b) => (a[3] === 'Suivi') - (b[3] === 'Suivi'))],
  ['reglages', 'Réglages', 'reglages', [['dossiers', huit() ? 'Dossiers Outlook' : 'Mes dossiers', 0, 'Messagerie', 'Rangement de votre boîte'], ['reglages', huit() ? 'Signature et classement' : 'Signature', 0, 'Messagerie', huit() ? 'Bas des emails et tri' : 'Bas de vos emails'], ['ecartes', 'Expéditeurs écartés', 0, 'Messagerie', 'Ceux que vous ne voulez plus voir'], ['bilan', 'Bilan des boîtes', 0, 'Messagerie', 'Délais et volumes'], ['alertes', 'Alertes', 0, 'Mon téléphone', 'Heure, vacances et week-ends'], admin() && ['annuaire', 'Annuaire', 0, 'Administration', 'Personnes de l\'association'], admin() && ['acces', 'Accès', S.demandes.length, 'Administration', 'Qui voit quoi']].filter(Boolean)]
].filter(Boolean);
const adresse = () => S.vue === 'reunions' && ['decisions', 'echeances', 'subventions'].includes(S.arg) ? 'reunions-' + S.arg : S.vue;
// Au-delà de quatre pages, une rubrique s'ouvre sur un sommaire rangé par groupes au lieu d'une rangée de bulles
const charge0 = g => g[3].length > 4;
const parts = l => [...new Set(l.map(p => p[3]))].map(t => [t, l.filter(p => p[3] === t)]);
const vMenu = () => { const g = GROUPES().find(x => x[0] === S.arg); return `<h1 class="som-mh">${g[1]}</h1>${parts(g[3]).map(([t, l]) => `<h2 class="som-mt">${t}</h2><div class="som-mc">${l.map(p => `<a class="som-ml" href="#${p[0]}"><span class="som-mi">${ic({ 'reunions-decisions': 'coche', 'reunions-echeances': 'horloge', 'reunions-subventions': 'bilan', reglages: 'note' }[p[0]] || p[0], 22)}</span><span class="g"><b>${p[1]}</b><span>${p[4]}</span></span>${p[2] ? `<span class="som-mn">${p[2]}</span>` : ''}<span class="som-mf">${ic('bas', 18)}</span></a>`).join('')}</div>`).join('')}`; };
const etroit = () => window.innerWidth <= 1100;
function rend() {
  if (!S.pers || !S.acces) return; prevoitAlertes();
  if (!$('#nav')) {
    peints = {}; S.pop = ''; S.ouvert = null;
    $('#app').innerHTML = `${barreDemo()}<div class="corps"><nav class="sb" id="nav" aria-label="Menu principal"></nav><div class="col0"><header class="haut"><form data-bf="gq" role="search"><label for="gq">${ic('chercher')}<span class="sr">Chercher partout</span></label><input id="gq" type="search" autocomplete="off" data-bi="gq" placeholder="Chercher partout"></form><div id="outils"></div></header><nav id="onglets" aria-label="Pages de ce menu"></nav><div class="zone" id="zone"></div></div></div><nav class="bot" id="bot" aria-label="Menu du téléphone"></nav><div id="pop"></div>`;
  }
  const gs = GROUPES(); if (S.vue === 'menu') { const m = gs.find(g => g[0] === S.arg); if (!m || !charge0(m)) { const [v, a] = (m ? m[3][0][0] : 'jour').split('-'); S.vue = v; S.arg = a || ''; } }
  if (!['chercher', 'menu'].includes(S.vue) && !gs.some(g => g[3].some(p => p[0].split('-')[0] === S.vue))) S.vue = seulCt() ? 'contrib' : 'jour';
  document.body.classList.toggle('seul-ct', seulCt());
  const ad = adresse(), cour = gs.find(g => S.vue === 'menu' ? g[0] === S.arg : g[3].some(p => p[0] === ad)), nb = g => g[3].reduce((n, p) => n + (p[2] || 0), 0), num = n => n ? `<span class="n">${n}</span>` : '';
  const ouv = S.ouvert != null ? S.ouvert : cour && cour[0] !== 'accueil' ? cour[0] : 'echanges';
  const lien = (p, c) => `<a href="#${p[0]}" class="${c}${p[0] === ad ? ' on' : ''}"${p[0] === ad ? ' aria-current="page"' : ''}><span>${p[1]}</span>${num(p[2])}</a>`;
  peins('nav', `<div class="marque"><img src="logo.png" alt="Logo de l'ASSDCA" width="52" height="52"><b>Espace<br>ASSDCA</b></div>${gs.map(g => { const on = g === cour, o = ouv === g[0]; return g[3].length < 2 ? `<a href="#${g[3][0][0]}" class="gr${on ? ' on' : ''}"${on ? ' aria-current="page"' : ''}>${ic(g[2], 22)}<span>${g[1]}</span></a>` : `<button type="button" class="gr${on ? ' on' : ''}" data-a="groupe" data-v="${g[0]}" aria-expanded="${o}">${ic(g[2], 22)}<span>${g[1]}</span>${o ? `<span class="pastille">${num(nb(g))}</span>` : num(nb(g))}<span class="fl0${o ? ' haut0' : ''}">${ic('bas', 16)}</span></button><div class="sous"${o ? '' : ' hidden'}>${charge0(g) ? parts(g[3]).map(([t, l]) => `<span class="som-mt0">${t}</span>` + l.map(p => lien(p, 'pa')).join('')).join('') : g[3].map(p => lien(p, 'pa')).join('')}</div>`; }).join('')}`);
  peins('onglets', S.vue === 'menu' ? '' : cour && charge0(cour) ? `<a class="som-rv" href="#menu-${cour[0]}">${ic('bas', 20)}${cour[1]}</a>` : cour && cour[3].length > 1 ? `<div class="sx">${cour[3].map(p => lien(p, 'chip')).join('')}</div>` : ''); const oa = $('#onglets .on'); if (oa && oa.dataset.vu !== '1') { oa.dataset.vu = '1'; oa.parentNode.scrollLeft = oa.offsetLeft - oa.parentNode.offsetLeft - 40; }
  peins('outils', `<button type="button" class="ro" data-a="actualise" aria-label="${S.charge ? 'Lecture en cours' : 'Actualiser'}" title="Actualiser"${S.charge ? ' disabled' : ''}>${ic('maj')}</button><button type="button" class="b1 creer" data-a="pop" data-v="creer" aria-expanded="${S.pop === 'creer'}">${ic('plus', 18)}Créer</button><button type="button" class="ro moi" data-a="pop" data-v="compte" aria-label="${esc(initiales(S.moi.nom))}, mon compte et réglages" aria-expanded="${S.pop === 'compte'}">${esc(initiales(S.moi.nom))}</button>`);
  const tel = [...gs.slice(0, 2), 0, ...gs.slice(2, 4)];
  peins('bot', tel.map(g => g ? `<a href="#${charge0(g) ? 'menu-' + g[0] : g[3][0][0]}" class="${g === cour ? 'on' : ''}"${g === cour ? ' aria-current="true"' : ''}><span class="pi">${ic(g[2], 22)}${num(nb(g))}</span>${g[1]}</a>` : `<button type="button" class="plus" data-a="pop" data-v="creer" aria-label="Créer" aria-expanded="${S.pop === 'creer'}">${ic('plus', 24)}</button>`).join(''));
  rendPop(gs); const q = $('#gq'), v = S.vue === 'chercher' ? S.gq : ''; if (q.value !== v) q.value = v;
  document.title = (S.vue === 'menu' ? cour[1] : cour ? cour[3].find(p => p[0] === ad)[1] : 'Chercher') + ' · Espace ASSDCA';
  if (S.vue === 'messages') return rendMessages(); if (['acces', 'annuaire'].includes(S.vue) && !admin()) { S.vue = 'jour'; S.arg = ''; }
  const html = { menu: vMenu, jour: vJour, projets: vProjets, com: vCom, chercher: BU.vChercher, gens: BU.vGens, attentes: BU.vAttentes, reunions: BU.vReunions, conseil: CO.vConseil, assemblee: () => PI.peut('assemblee') ? PI.vAssemblee() : vJour(), cap: () => PI.peut('cap') ? PI.vCap() : vJour(), contrib: () => CT.peut() ? CT.vue() : vJour(), bilan: vBilan, modeles: vModeles, reglages: vReglages, dossiers: vDossiers, ecartes: vEcartes, acces: vAcces, annuaire: vAnnuaire, alertes: vAlertes }[S.vue]();
  const z = $('#zone .pg'), y = z && z.dataset.v === S.vue + S.arg ? z.scrollTop : 0;
  if (peins('zone', `<main class="pg" data-v="${esc(S.vue + S.arg)}">${avis()}${html}</main>`)) $('#zone .pg').scrollTop = y;
}
function rendPop(gs) {
  const l = (i, t, a, v = '') => `<button type="button" class="gr" data-a="${a}" data-v="${v}">${ic(i)}<span>${t}</span></button>`, r = gs.find(g => g[0] === 'reglages');
  $('#pop').className = S.pop;
  peins('pop', S.pop === 'creer' ? `<div class="pan" role="group" aria-label="Créer"><b class="tt">Créer</b>${[l('messages', 'Email', 'ecrire'), (S.proj || []).length && l('tache', 'Tâche', 'tache'), S.etatA === 'ok' && l('agenda', 'Rendez-vous', 'rdv'), l('note', 'Note', 'noter'), S.com && redige() && l('com', 'Publication', 'pubNew'), l('attentes', 'Attente', 'eng'), BU.peut() && S.bu && l('reunions', 'Réunion', 'reunionNew'), BU.peut() && S.bu && l('agenda', 'Échéance', 'ech')].filter(Boolean).join('')}</div>`
    : S.pop === 'compte' ? `<div class="pan" role="group" aria-label="Mon compte et réglages"><b class="tt">${esc(S.moi.nom)}</b>${(charge0(r) ? [['menu-reglages', 'Réglages', r[3].reduce((n, p) => n + (p[2] || 0), 0)]] : r[3]).map(p => `<a class="gr" href="#${p[0]}">${ic(p[0].replace('menu-', ''))}<span>${p[1]}</span>${p[2] ? `<span class="n">${p[2]}</span>` : ''}</a>`).join('')}${l('tout', 'Zeus et autres outils', 'va', 'chercher')}${l('jour', 'Revoir la visite guidée', 'visite')}${l('sortie', 'Se déconnecter', 'logout')}<p class="mut">Version ${VERSION}</p></div>` : '');
}
const popFerme = retour => { if (!S.pop) return; const v = S.pop; S.pop = ''; rend(); if (retour) { const b = [...document.querySelectorAll(`[data-a=pop][data-v=${v}]`)].find(x => x.offsetParent); if (b) b.focus(); } };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.pop) popFerme(true); else if (e.key === 'Escape' && VIS.n >= 0 && !fen) visFin(); });
function avis() {
  const inst = huit() && admin() && S.dosLu && S.etat.moi === 'ok' && ['jour', 'messages'].includes(S.vue) && !CATS.every(c => (S.dossiers.moi || []).some(d => d.haut && d.court === c));
  const a = boites().filter(b => S.etat[b.id] === 'autoriser'), d = boites().filter(b => S.etat[b.id] === 'droit'), p = boites().filter(b => S.etat[b.id] === 'panne');
  return (inst ? '<div class="avis">Vos huit dossiers sont prêts à être installés.<a class="b1" href="#dossiers">Voir le plan</a></div>' : '') + (a.length ? `<div class="avis">Autorisez l'Espace à lire et envoyer vos emails.<button type="button" class="b1" data-a="autoriser" data-v="${a[0].id === 'moi' ? '' : 'p'}">Autoriser</button></div>` : '')
    + (d.length ? `<div class="avis">Droit Microsoft 365 manquant sur : ${esc(d.map(b => b.nom).join(', '))}. La boîte reste fermée jusqu'à ce qu'un administrateur l'accorde dans Microsoft 365.</div>` : '')
    + (p.length ? `<div class="avis">${esc(p.map(b => b.nom).join(', '))} : lecture impossible. ${esc(S.etatMsg || '')}<button type="button" class="b2" data-a="actualise">Réessayer</button></div>` : '');
}
const chips = (l, val, a) => l.map(([v, n]) => `<button type="button" class="chip${v === val ? ' on' : ''}" aria-pressed="${v === val}" data-a="${a}" data-v="${esc(v)}">${esc(n)}</button>`).join('');
const tag = (t, c) => t ? `<span class="tag t-${c}">${esc(t)}</span>` : '';
const etiq = m => m.dossier === 'drafts' ? (v => v ? tag(v.etat === 'revoir' ? 'À corriger' : 'À valider par ' + v.aNom, 'org') : tag('Brouillon', 'gry'))(valids().find(v => v.id === m.id && v.etat !== 'envoye')) : m.dort ? tag('Revient le ' + court(m.f.revient), 'gry') : m.revenu ? tag('Revenu', 'org') : m.relance ? tag('À relancer', 'org') : m.dossier === 'sentitems' ? tag('Envoyé', 'blu') : m.urgent ? tag('Urgent', 'red') : m.f.transmis ? tag('Transmise', 'grn') : m.rep ? tag('Répondu', 'grn') : m.st === 'traite' ? tag('Traité', 'grn') : m.tard ? tag('Plus de 3 jours', 'org') : m.st === 'attente' ? tag('En attente', 'gry') : '';

function vJour() {
  const it = [];
  const l = [...tous(), ...anciens(), ...tous('sentitems').filter(m => m.relance)];
  const pourMoi = m => m.f.conf && m.f.conf.a === S.moi.email && m.st !== 'traite', fini = m => m.f.conf && m.f.conf.par === S.moi.email && m.f.conf.fait && !m.f.conf.vu;
  l.filter(pourMoi).forEach(m => { const a = m.f.conf.avant; it.push({ k: 'messages', i: 'messages', c: 'blu', t: m.sujet, s: 'Confié par ' + m.f.conf.nom + ', ' + m.boite, e: a && a < today() ? tag('En retard', 'red') : tag(a ? 'Avant le ' + court(a) : 'Confié', 'org'), g: a && a < today() ? 0 : 1, a: 'msg', v: cleBox(m) }); });
  l.filter(fini).forEach(m => it.push({ k: 'messages', i: 'messages', c: 'grn', t: m.sujet, s: 'Traité par ' + m.f.conf.fait.par + ', ' + m.boite, e: tag('Terminé', 'grn'), g: 1, a: 'msg', v: cleBox(m) }));
  l.filter(m => !pourMoi(m) && !fini(m) && (m.urgent || m.relance || m.tard || m.revenu) && (!m.resp || m.resp === S.moi.email)).forEach(m => it.push({ k: 'messages', i: 'messages', c: 'blu', t: m.sujet, s: m.qui + ', ' + m.boite, e: etiq(m), g: m.urgent ? 0 : 1, a: 'msg', v: cleBox(m) }));
  (S.proj || []).forEach(p => (p.data.taches || []).forEach(t => {
    const e = fin(t);
    if (t.statut === 'avalider' && (!p.data.piloteId || p.data.piloteId === S.projMoi)) it.push({ k: 'taches', i: 'tache', c: 'grn', t: t.titre, s: 'Tâche rendue, ' + p.data.nom, e: tag('À valider', 'blu'), g: 1, a: 'projet', v: p.key });
    else if (t.respId === S.projMoi && !['termine', 'avalider'].includes(t.statut) && e && e <= addDays(today(), 7)) it.push({ k: 'taches', i: 'tache', c: 'grn', t: t.titre, s: 'Tâche, ' + p.data.nom, e: e < today() ? tag('En retard', 'red') : e === today() ? tag('Aujourd\'hui', 'org') : tag(court(e), 'gry'), g: e < today() ? 0 : e === today() ? 1 : 2, a: 'projet', v: p.key });
  }));
  (S.com ? S.com.publications : []).forEach(p => { const ap = peutApprouver(p), rv = p.statut === 'revoir' && p.redacteur === S.comMoi.id; if (ap || rv) it.push({ k: 'pubs', i: 'com', c: 'org', t: p.titre, s: 'Publication, ' + marque(p.marque).nom, e: tag(ap ? 'À approuver' : 'À revoir', 'blu'), g: p.date && p.date <= today() ? 1 : 2, a: 'pub', v: p.id }); });
  valids().forEach(v => { const x = v.etat === 'demande' && v.a === S.moi.email ? ['Email à valider, préparé par ' + v.parNom, tag('À valider', 'blu')] : v.par === S.moi.email && v.etat === 'revoir' ? ['Renvoyé par ' + v.aNom + (v.retour ? ' : ' + v.retour : ''), tag('À corriger', 'org')] : v.par === S.moi.email && v.etat === 'envoye' ? ['Validé et envoyé par ' + v.aNom, tag('Envoyé', 'grn')] : null; if (x) it.push({ k: 'messages', i: 'messages', c: 'blu', t: v.sujet, s: x[0], e: x[1], g: 1, a: 'valid', v: v.k }); });
  it.push(...BU.pourJour(), ...CO.pourJour(), ...PI.pourJour());
  const n = k => it.filter(x => k === 'tout' || x.k === k).length, u = it.filter(x => x.g === 0).length;
  const v = it.filter(x => S.onglet === 'tout' || x.k === S.onglet);
  const gr = ['À voir en premier', 'Aujourd\'hui', 'Dans les prochains jours'].map((t, g) => [t, v.filter(x => x.g === g)]).filter(g => g[1].length);
  const pubs = S.com ? S.com.publications.filter(p => p.date >= today() && p.statut !== 'pub').sort((a, b) => a.date < b.date ? -1 : 1).slice(0, 4) : [];
  const d = long(new Date());
  const dans7 = addDays(today(), 7), taches = (S.proj || []).flatMap(p => p.data.taches || []).filter(t => t.respId === S.projMoi && !['termine', 'avalider'].includes(t.statut) && fin(t) && fin(t) <= dans7).length;
  const kp = [[tous().filter(m => m.st === 'atraiter').length, 'email à traiter', 'emails à traiter', 'messages'], S.com && [S.com.publications.filter(peutApprouver).length, 'publication à approuver', 'publications à approuver', 'com'], S.bu && BU.peut() && [S.bu.reunions.filter(r => r.statut !== 'close' && r.date >= today() && r.date <= dans7).length, 'réunion dans les 7 jours', 'réunions dans les 7 jours', 'reunions'], S.bu && BU.peut() && [BU.alertes().length, 'échéance à surveiller', 'échéances à surveiller', 'reunions-echeances'], S.proj && [taches, 'tâche dans les 7 jours', 'tâches dans les 7 jours', 'projets'], [BU.nDois(), 'réponse en retard', 'réponses en retard', 'attentes']].filter(Boolean).slice(0, 4);
  return `<header class="hero"><div><h1>Bonjour ${esc(S.moi.nom.split(' ')[0])}</h1><p>${d[0].toUpperCase() + d.slice(1)}. ${S.charge ? 'Lecture en cours…' : u ? pluriel(u, 'point demande', 'points demandent') + ' votre attention en premier.' : 'Aucune urgence.'}</p></div><div class="kpi">${kp.map(k => `<a href="#${k[3]}"><b>${k[0]}</b><span>${k[0] > 1 ? k[2] : k[1]}</span></a>`).join('')}</div></header>
  <div class="deux"><section class="card"><div class="ch"><h2>Ce qui vous attend</h2><div class="sx">${chips([['tout', `Tout (${n('tout')})`], ['messages', `Messages (${n('messages')})`], S.pers.projets && ['taches', `Tâches (${n('taches')})`], S.pers.com && ['pubs', `Publications (${n('pubs')})`], n('ech') && ['ech', `Échéances (${n('ech')})`]].filter(Boolean), S.onglet, 'onglet')}</div></div>
  ${gr.map(([t, xs]) => `<h3 class="gt">${t}</h3>${xs.slice(0, 25).map(x => `<button type="button" class="li" data-a="${x.a}" data-v="${esc(x.v)}"><span class="ico t-${x.c}">${ic(x.i)}</span><span class="g"><b>${esc(x.t)}</b><span class="mut">${esc(x.s)}</span></span>${x.e}</button>`).join('')}${xs.length > 25 ? `<p class="mut vide">Et ${xs.length - 25} de plus dans Messages.</p>` : ''}`).join('') || `<p class="mut vide">${S.charge ? 'Lecture de vos messages…' : 'Rien ne vous attend ici.'}</p>`}</section>
  <div class="pile"><section class="card pad"><div class="entre"><h2>Rendez-vous</h2>${S.etatA === 'ok' ? '<button type="button" class="b2" data-a="rdv">Ajouter</button>' : ''}</div>${S.etatA === 'autoriser' ? '<p class="mut">Affichez votre agenda Outlook ici.</p><button type="button" class="b1" data-a="autoriser" data-v="a">Autoriser l\'agenda</button>' + (S.essaiA ? `<p class="mut">Microsoft n'a pas encore donné l'accès à votre agenda.${S.detA ? ' Motif : ' + esc(S.detA) + '.' : ''}</p>` : '') : S.etatA === 'panne' ? '<p class="mut">Agenda indisponible pour le moment.</p>' : (S.rdv || []).slice(0, 6).map(r => { const u = window.GUARD.safeHref(r.lien), c = `<b>${r.de.slice(0, 10) <= today() ? '' : court(r.de) + '<br>'}${heure(r)}</b><span><b>${esc(r.titre)}</b><span class="mut">${esc(r.lieu || 'Sans lieu')}</span></span>`; return r.lien ? `<a class="np" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${c}</a>` : `<div class="np">${c}</div>`; }).join('') || '<p class="mut">Aucun rendez-vous dans les 7 prochains jours.</p>'}</section>${BU.vNotes()}${(S.proj || []).length ? `<section class="card pad"><h2>Projets</h2>${S.proj.map(p => { const a = avance(p); return `<button type="button" class="pj" data-a="projet" data-v="${p.key}"><span><b>${esc(p.data.nom)}</b><b>${a.pct} %</b></span><i><i style="width:${a.pct}%"></i></i></button>`; }).join('')}</section>` : ''}
  ${pubs.length ? `<section class="card pad"><h2>Prochaines publications</h2>${pubs.map(p => `<button type="button" class="np" data-a="pub" data-v="${p.id}"><b>${court(p.date)}</b><span><b>${esc(p.titre)}</b><span class="mut">${esc(marque(p.marque).nom)}, ${PST[p.statut].toLowerCase()}</span></span></button>`).join('')}</section>` : ''}<p class="mut">Version ${VERSION}</p></div></div>`;
}

const cible = () => { if (S.filtre.startsWith('f:')) { const [, b, id] = S.filtre.split(':'); return [b, id]; } return ['', DOSS.includes(S.filtre) ? S.filtre : 'inbox']; };
function rendMessages() {
  if (!$('#liste')) { delete peints.zone; $('#zone').innerHTML = '<main class="mail" id="mail"><section class="ls" aria-label="Liste des messages"><div id="filtres"></div><div id="neufs"></div><div id="choix"></div><div id="liste"></div></section><section class="rd" id="lecture" aria-label="Message ouvert"><div id="entete"></div><div id="corps"></div><div id="actions"></div><div id="conv"></div><div id="barre"></div></section><aside class="lk" id="cote" aria-label="Suivi et liens"></aside></main>'; ['barre', 'conv', 'neufs', 'filtres', 'choix', 'liste', 'entete', 'actions', 'cote', 'corps'].forEach(k => delete peints[k]); }
  $('#mail').className = 'mail' + (S.op ? ' op' : '') + (S.liens ? ' lkon' : '');
  // Un mot en cours de frappe dans la recherche n'est pas perdu quand la liste se met à jour
  const q0 = $('#q'), tape = q0 && q0.value !== S.cherche && document.activeElement === q0 ? [q0.value, q0.selectionStart] : null;
  peins('filtres', `${avis()}<div class="fl"><div class="entre"><h1>Messages</h1><button type="button" class="b1" data-a="ecrire">${ic('plus', 18)}Nouvel email</button></div><form data-f="cherche"><input id="q" type="search" aria-label="Rechercher un message" placeholder="Rechercher, puis Entrée" value="${esc(S.cherche)}"></form><div class="sx">${chips([['toutes', 'Toutes'], ...boites().map(b => [b.id, b.nom])], S.box, 'box')}</div><div class="deuxs"><select id="filtre" aria-label="Filtrer les messages" data-c="filtre">${Object.entries(FILTRES).map(([k, n]) => `<option value="${k}"${S.filtre === k ? ' selected' : ''}>${n}</option>`).join('')}${boites().filter(b => (S.dossiers[b.id] || []).length && (S.box === 'toutes' || S.box === b.id)).map(b => `<optgroup label="Dossiers, ${esc(b.nom)}">${[...S.dossiers[b.id].filter(f => f.haut && CATS.includes(f.nom)), ...S.dossiers[b.id].filter(f => (f.n || (b.id === 'moi' && !huit())) && !(f.haut && CATS.includes(f.nom)))].map(f => { const v = 'f:' + b.id + ':' + f.id; return `<option value="${esc(v)}"${S.filtre === v ? ' selected' : ''}>${esc(f.nom)}</option>`; }).join('')}</optgroup>`).join('')}</select><select id="cat" aria-label="Catégorie" data-c="cat"><option value="">Toutes catégories</option>${catsDe('').map(c => `<option${S.cat === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></div>${S.trouve ? `<div class="entre"><span class="mut">${pluriel(S.trouve.length, 'résultat', 'résultats')} pour « ${esc(S.cherche)} »</span><button type="button" class="b2" data-a="effaceq">Effacer</button></div>` : ''}</div>`);
  if (tape && $('#q') !== q0) { const q = $('#q'); q.value = tape[0]; q.focus({ preventScroll: true }); q.setSelectionRange(tape[1], tape[1]); }
  peins('neufs', vNeufs());
  const l = vus(), [bf, d] = cible(), plus = !S.trouve && boites().some(b => (bf ? b.id === bf : S.box === 'toutes' || S.box === b.id) && (S.suites[b.id] || {})[d]);
  const poub = S.filtre === 'deleteditems' && !S.trouve, ch = S.multi && l.filter(m => S.multi.has(cleBox(m)));
  peins('choix', ch ? `<b>${ch.length ? pluriel(ch.length, 'choisi', 'choisis') : 'Touchez les emails'}</b><span class="wrap"><button type="button" class="b2 pt" data-a="multiTout">${ch.length && ch.length === l.length ? 'Aucun' : 'Tous'}</button>${poub ? `<button type="button" class="b1 pt" data-a="multiRemet"${ch.length ? '' : ' disabled'}>Remettre</button>` : `<button type="button" class="b1 pt" data-a="multiClasse"${ch.length && ch.every(m => m.box === 'moi' && m.dossier !== 'drafts') ? '' : ' disabled'}>Classer</button><button type="button" class="b3 pt" data-a="multiSuppr" aria-label="Supprimer" title="Supprimer"${ch.length ? '' : ' disabled'}>${ic('corbeille', 18)}</button>`}<button type="button" class="b2 pt" data-a="multi" aria-label="Terminer la sélection" title="Terminer la sélection">${ic('fermer', 18)}</button></span>` : `<span class="wrap"><button type="button" class="b2 pt" data-a="poubelle">${poub ? 'Quitter la corbeille' : ic('corbeille', 18) + 'Corbeille'}</button>${l.length ? '<button type="button" class="b2 pt" data-a="multi">Sélectionner</button>' : ''}</span>${programmes().length ? `<button type="button" class="b2 pt" data-a="progVoir" aria-label="${pluriel(programmes().length, 'envoi programmé', 'envois programmés')}" title="Envois programmés">${ic('horloge', 18)}${programmes().length}</button>` : ''}`);
  $('#choix').className = ch ? 'actif' : '';
  const ligne = (m, f, sous) => { const k = cleBox(m), n = f && !sous ? f.l.length : 1, ouv = n > 1 && S.filO.has(f.k), tas = n > 1 && !ouv ? f.l : [m], c = ch && tas.filter(x => tas.length < 2 || x.dossier !== 'sentitems').every(x => S.multi.has(cleBox(x))), lu = tas.every(x => x.lu), qui = [...new Set(tas.map(x => x.dossier === 'sentitems' ? 'Vous' : x.qui))].slice(0, 3).join(', '), et = [...new Set(tas.flatMap(x => etiq(x).match(/<span class="tag[^>]*>[^<]*<\/span>/g) || []))].slice(0, 3).join('');
    return `<div class="ln${sous ? ' sl' : ''}${n > 1 ? ' fi' : ''}"><span class="fond" aria-hidden="true"><span class="fc">${ic('ranger', 22)}${m.box === 'moi' ? esc(propose(m) || 'Classer') : 'Archiver'}</span><span class="fs">${ic('corbeille', 22)}Supprimer</span></span><button type="button" class="mi${tas.some(x => cleBox(x) === S.sel) && !ch || c ? ' on' : ''}${lu ? '' : ' nl'}" data-a="msg" data-v="${esc(k)}"${ch ? ` aria-pressed="${!!c}"` : ''}><span class="av${c ? ' pris' : ch ? ' libre' : ''}">${ch ? (c ? ic('coche', 18) : '') : esc(initiales(m.qui.replace(/^À /, '')))}</span><span class="g"><span class="entre"><b>${esc(n > 1 && !ouv ? qui : m.qui)}</b><span class="mut">${tas.some(x => x.pj || ((S.corps[cleBox(x)] || {}).pjs || []).length) ? `<span class="tro">${ic('pj', 15)}<span class="sr">Pièce jointe. </span></span>` : ''}${court(m.date)}</span></span><span class="su">${lu ? '' : '<span class="sr">Non lu. </span>'}${esc(m.sujet)}</span><span class="mut">${esc(m.boite)}${m.box !== 'moi' && m.dossier === 'inbox' ? ' · ' + esc(m.resp ? nomDe(m.resp) : 'Non attribué') : ''}</span><span class="wrap ta">${et}${m.cats.filter(c => CATS.includes(c)).map(c => tag(c, 'gry')).join('')}</span></span></button>${n > 1 ? `<button type="button" class="nbf" data-a="filOuvre" data-v="${esc(f.k)}" aria-expanded="${ouv}" aria-label="${ouv ? 'Replier' : 'Déplier'} l'échange, ${n} emails">${n}<span class="fl0${ouv ? ' haut0' : ''}">${ic('bas', 16)}</span></button>` : ''}</div>`; };
  peins('liste', fils(l).map(f => ligne(f.l[0], f) + (f.l.length > 1 && S.filO.has(f.k) ? f.l.slice(1).map(m => ligne(m, f, true)).join('') : '')).join('') + (l.length ? '' : `<p class="mut vide">${S.charge || S.lectP ? 'Lecture des messages…' : poub ? 'La corbeille est vide.' : 'Aucun message ici.'}</p>`) + (plus ? '<div class="vide"><button type="button" class="b2" data-a="plus">Charger des messages plus anciens</button></div>' : ''));
  const m = courant();
  if (!m) { peins('entete', '<p class="mut vide">Choisissez un message dans la liste.</p>'); peins('conv', ''); peins('actions', ''); peins('barre', ''); peins('cote', ''); peins('corps', ''); return; }
  const c = S.corps[S.sel];
  peins('entete', `<div class="wrap retour"><button type="button" class="b2 back" data-a="retour">Retour</button><button type="button" class="b2 tolk" data-a="cote">Suivi et liens</button></div><h1>${esc(m.sujet)}</h1><div class="exp"><span class="av grand">${esc(initiales(m.qui.replace(/^À /, '')))}</span><span class="g"><b>${esc(m.dossier === 'sentitems' ? m.qui : m.de.nom || m.de.email)}</b><span class="mut">${m.dossier === 'sentitems' ? '' : esc(m.de.email) + '<br>'}${m.dossier === 'sentitems' ? 'Envoyé' : 'Reçu'} le ${court(m.date)} à ${new Date(m.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}, ${esc(m.boite)}${c && c.cc && c.cc.length ? '<br>Copie : ' + esc(c.cc.map(x => x.email).join(', ')) : ''}</span></span></div>${m.actif ? `<div class="avis" role="status">${esc(m.actif)} rédige déjà une réponse.</div>` : ''}`);
  // Les boutons utiles restent en bas de l'écran, quelle que soit la longueur de l'email, même pendant son ouverture
  const bt = (a, i, t, off) => `<button type="button" data-a="${a}"${off ? ' disabled' : ''}>${ic(i, 20)}<span>${t}</span></button>`, cor = m.dossier === 'deleteditems', rec = m.dossier === 'inbox' || m.dossier === 'autre', pasPret = !c || !!c.panne;
  peins('barre', `<div class="ba" role="group" aria-label="Actions sur cet email">${cor ? bt('remet', 'ranger', 'Remettre') : ''}${bt('repondre', 'repondre', 'Répondre', pasPret)}${m.box === 'moi' && (rec || m.dossier === 'archive') ? bt('classeAutre', 'ranger', 'Classer') : m.dossier === 'inbox' ? bt('archiver', 'ranger', 'Archiver') : ''}${rec ? bt('nonlu', 'messages', 'Non lu') : ''}${cor ? '' : bt('supprimer', 'corbeille', 'Supprimer')}${bt('toutAct', 'plus', 'Plus', pasPret)}</div>`);
  const ref = S.sel + (c ? 1 : 0);
  if (peins('corps', c ? (c.panne ? `<div class="avis">${esc(c.panne)}</div>` : `<div data-r="${esc(ref)}">${vPjs(c, m)}<div id="alertes"></div><div class="card feuille" id="feuille"></div></div>`) : '<p class="mut vide">Ouverture du message…</p>') && c && !c.panne) {
    const r = nettoie(c.html, c.images); monte($('#feuille'), r.html);
    $('#alertes').innerHTML = (r.trompeurs.length ? `<div class="avis mal"><span><b>Lien trompeur.</b> Un lien affiche « ${esc(r.trompeurs[0][0])} » mais mène à « ${esc(r.trompeurs[0][1])} ». Ne cliquez pas si vous ne connaissez pas l'expéditeur.</span></div>` : '') + (r.bloquees ? `<p class="mut">${pluriel(r.bloquees, 'image distante bloquée', 'images distantes bloquées')} pour protéger votre vie privée.${m.lien ? ` <a href="${esc(window.GUARD.safeHref(m.lien))}" target="_blank" rel="noopener noreferrer">Voir dans Outlook</a>` : ''}</p>` : '');
  }
  peins('conv', c && !c.panne ? vConv(m) : '');
  const fil = visePar(m);
  peins('actions', c && !c.panne ? `<div class="wrap">${fil.length > 1 && m.dossier !== 'deleteditems' ? `<button type="button" class="b2" data-a="filTout">Tout l\'échange (${fil.length})</button>` : ''}${m.dossier === 'deleteditems' ? '<button type="button" class="b1" data-a="remet">Remettre en place</button>' : ''}<button type="button" class="${m.dossier === 'deleteditems' ? 'b2' : 'b1'}" data-a="repondre">Répondre</button>${c.a.length + c.cc.length > 1 ? '<button type="button" class="b2" data-a="repondreTous">Répondre à tous</button>' : ''}<button type="button" class="b2" data-a="transferer">Transférer</button>${m.dossier !== 'deleteditems' && m.dossier !== 'sentitems' && estFacture(m) ? `<button type="button" class="b2" data-a="facture">${ic('messages', 18)}Transmettre la facture</button>` : ''}${m.box === 'moi' && ['inbox', 'autre', 'archive'].includes(m.dossier) ? (m.dossier === 'inbox' && propose(m) ? `<button type="button" class="b2" data-a="classeIci">${ic('ranger', 18)}Classer : ${esc(propose(m))}</button>` : '') + `<button type="button" class="b2" data-a="classeAutre">${m.dossier !== 'inbox' ? 'Changer de dossier' : propose(m) ? 'Autre dossier' : 'Traité et classer'}</button>` : ''}${m.dossier === 'inbox' || m.dossier === 'autre' ? `${m.dossier === 'autre' ? '<button type="button" class="b2" data-a="enReception">Remettre en réception</button>' : m.box !== 'moi' ? '<button type="button" class="b2" data-a="archiver">Archiver</button>' : ''}${m.box === 'moi' ? `<button type="button" class="b2" data-a="tard">${ic('horloge', 18)}${m.dort ? 'Changer la date' : 'Plus tard'}</button>` : ''}<button type="button" class="b2" data-a="nonlu">Marquer non lu</button>` : m.dossier === 'archive' ? '<button type="button" class="b2" data-a="desarchiver">Remettre en réception</button>' : ''}${m.dossier === 'deleteditems' ? '' : '<button type="button" class="b3" data-a="supprimer">Supprimer</button>' + (m.box === 'moi' && m.dossier !== 'sentitems' && externe(m.de.email) && !estEcarte(m.de.email) ? '<button type="button" class="b3" data-a="ecarter">Toujours à la corbeille</button>' : '')}</div>` : '');
  const tl = (S.proj || []).flatMap(p => (p.data.taches || []).filter(t => t.mail && t.mail.box === m.box && t.mail.cle === m.cle).map(t => [p.key, t]));
  const pl = S.com ? S.com.publications.filter(p => p.mail && p.mail.box === m.box && p.mail.cle === m.cle) : [];
  const ayants = S.acces.personnes.filter(p => p.acces === 'admin' || (p.boites || []).includes(m.box));
  peins('cote', `<div class="ct"><button type="button" class="b2 tolk" data-a="cote">Revenir au message</button>
  ${m.dossier !== 'deleteditems' ? `<section><h2>En faire quelque chose</h2>${(S.proj || []).length ? `<button type="button" class="b1 g0" data-a="tacheMsg">${ic('tache', 18)}Créer une tâche</button>` : ''}${redige() ? `<button type="button" class="b2 g0" data-a="pubMsg">${ic('com', 18)}Préparer une publication</button>` : ''}${S.etatA === 'ok' ? `<button type="button" class="b2 g0" data-a="rdvMsg">${ic('agenda', 18)}Créer un rendez-vous</button>` : ''}${m.dossier !== 'sentitems' ? `<button type="button" class="b2 g0" data-a="facture">${ic('messages', 18)}Transmettre comme facture</button>` : ''}${m.box !== 'moi' && ayants.length > 1 ? `<button type="button" class="b2 g0" data-a="confie">${ic('messages', 18)}Confier à un collègue</button>` : ''}</section>` : ''}
  ${tl.length + pl.length ? `<section><h2>Créé depuis ce message</h2>${tl.map(([k, t]) => `<button type="button" class="b2 g0" data-a="projet" data-v="${k}">Tâche : ${esc(t.titre)}</button>`).join('')}${pl.map(p => `<button type="button" class="b2 g0" data-a="pub" data-v="${p.id}">Publication : ${esc(p.titre)}</button>`).join('')}</section>` : ''}
  ${m.f.conf ? `<section class="note"><b>${esc(m.f.conf.nom)} a confié cet email à ${esc(nomDe(m.f.conf.a))}</b>${m.f.conf.c ? `<span>${texteHtml(m.f.conf.c)}</span>` : ''}<span class="mut">${m.f.conf.fait ? 'Traité par ' + esc(m.f.conf.fait.par) + ' le ' + court(m.f.conf.fait.le) : m.f.conf.avant ? 'À faire avant le ' + court(m.f.conf.avant) : ''}</span></section>` : ''}
  <section><h2>Suivi</h2><div class="wrap">${chips(Object.entries(ST), m.st, 'st')}<button type="button" class="chip rouge${m.f.urgent ? ' on' : ''}" aria-pressed="${!!m.f.urgent}" data-a="urgent">Urgent</button></div>
  ${m.box !== 'moi' ? `<label for="resp" class="mut">Responsable</label><select id="resp" data-c="resp"><option value="">Non attribué</option>${ayants.map(p => `<option value="${esc(p.email)}"${m.f.resp === p.email ? ' selected' : ''}>${esc(p.nom)}</option>`).join('')}</select>` : ''}
  <label for="rel" class="mut">Me le rappeler le</label><input id="rel" type="date" data-c="rel" value="${esc(m.f.rel || '')}">
  ${(S.proj || []).length ? `<label for="lp" class="mut">Projet</label><select id="lp" data-c="lp"><option value="">Aucun</option>${S.proj.map(p => `<option value="${p.key}"${m.f.proj === p.key ? ' selected' : ''}>${esc(p.data.nom)}</option>`).join('')}</select>` : ''}
  ${(O => O.length ? `<label for="lc" class="mut">Catégorie, visible aussi dans Outlook</label><select id="lc" data-c="lc"><option value="">Aucune</option>${O.map(x => `<option${m.cats.find(y => O.includes(y)) === x ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>` : '')(catsDe(m.box))}</section>
  <section><h2>${m.box === 'moi' ? 'Mes notes' : 'Notes de l\'équipe'}</h2><p class="mut">${m.box === 'moi' ? 'Visibles par vous seul.' : 'Visibles par les personnes qui ont accès à cette boîte. Jamais envoyées.'}</p>${(m.f.notes || []).map(n => `<p class="note"><b>${esc(n.par)}</b>, ${court(n.le)}<br>${texteHtml(n.t)}</p>`).join('')}<form data-f="note"><label class="sr" for="note">Nouvelle note</label><textarea id="note" rows="2" maxlength="2000" placeholder="Ajouter une note"></textarea><button type="submit" class="b2">Ajouter la note</button></form></section></div>`);
}

const typePj = p => { const x = (/\.([a-z0-9]+)$/i.exec(p.nom) || ['', ''])[1].toLowerCase(), t = (p.type || '').toLowerCase(); return x === 'pdf' || t === 'application/pdf' ? 'pdf' : /^(png|jpe?g|gif|webp)$/.test(x) || /^image\/(png|jpe?g|gif|webp)$/.test(t) ? 'image' : /^(txt|csv|log)$/.test(x) || t === 'text/plain' && !x ? 'texte' : ''; };
function vPjs(c, m) {
  if (!c.pjs.length) return '';
  return `<section class="card pjs" aria-label="Pièces jointes"><b class="tt">${ic('pj', 18)}${pluriel(c.pjs.length, 'pièce jointe', 'pièces jointes')}</b>${c.pjs.map(p => { const v = typePj(p), q = p.lien ? 'Fichier partagé par un lien' : [taille(p.taille), v ? '' : 's\'ouvre avec une autre application'].filter(Boolean).join(', '); return `<div class="pjl"><span class="g"><b>${esc(p.nom)}</b><span class="mut">${esc(q)}</span></span><span class="wrap">${p.lien ? (m.lien ? `<a class="b2" href="${esc(window.GUARD.safeHref(m.lien))}" target="_blank" rel="noopener noreferrer">Voir dans Outlook</a>` : '') : `${v ? `<button type="button" class="b1" data-a="pj" data-v="${esc(p.id)}">Lire</button>` : ''}<button type="button" class="${v ? 'b2' : 'b1'}" data-a="pjGarde" data-v="${esc(p.id)}">Télécharger</button>${(S.proj || []).length ? `<button type="button" class="b2" data-a="pjRange" data-v="${esc(p.id)}">Ranger dans un projet</button>` : ''}`}</span></div>`; }).join('')}</section>`;
}
async function lisPj(p, lit, garde) {
  const t = typePj(p); let zoom = 1, url = '', doc = null;
  const d = fenetre(`<div class="entre"><h2>${esc(p.nom)}</h2><button type="button" class="b1" data-x>Fermer</button></div><div class="wrap">${t === 'pdf' ? '<button type="button" class="b2" id="zm" aria-label="Réduire">−</button><button type="button" class="b2" id="zp" aria-label="Agrandir">+</button>' : ''}<button type="button" class="b2" id="pg">Télécharger</button></div><div class="lec" id="lec" tabindex="0"><p class="mut vide">Ouverture de la pièce jointe…</p></div>`);
  d.classList.add('lecteur'); const z = d.querySelector('#lec'); d.querySelector('#pg').onclick = garde;
  d.addEventListener('close', () => { if (url) URL.revokeObjectURL(url); if (doc) doc.ferme(); });
  try {
    const b = await lit(); if (!d.open) return;
    if (t === 'image') { url = URL.createObjectURL(b); z.innerHTML = '<img alt="">'; const im = z.firstChild; im.alt = p.nom; im.onerror = () => { z.innerHTML = '<p class="avis">Cette image ne peut pas être affichée ici. Téléchargez-la.</p>'; }; im.src = url; }
    else if (t === 'texte') { const o = new Uint8Array(await b.arrayBuffer()); let x; try { x = new TextDecoder('utf-8', { fatal: true }).decode(o); } catch (e) { x = new TextDecoder('windows-1252').decode(o); } z.innerHTML = '<pre></pre>'; z.firstChild.textContent = x.slice(0, 200000); }
    else { doc = await window.LECTEUR.pdf(b, z); if (!d.open) return doc.ferme(); const f = k => { zoom = Math.min(4, Math.max(1, zoom * k)); doc.zoom(zoom); }; d.querySelector('#zp').onclick = () => f(1.4); d.querySelector('#zm').onclick = () => f(1 / 1.4); }
  } catch (e) { z.innerHTML = `<p class="avis">${e && e.name === 'PasswordException' ? 'Ce PDF est protégé par un mot de passe. Téléchargez-le pour l\'ouvrir.' : 'Cette pièce jointe ne peut pas être lue ici. Téléchargez-la.'}</p>`; }
}

function vProjets() {
  if (S.etatP && S.etatP !== 'ok') return `<h1>Projets</h1><div class="avis">Les projets ne sont pas accessibles. ${esc(S.etatP)}</div>`;
  if (!S.proj) return '<h1>Projets</h1><p class="mut vide">Lecture des projets…</p>';
  const p = projet(S.arg);
  if (!p) return `<header class="tete"><h1>Projets</h1><a class="b2" href="${esc(CFG.suiviUrl)}" target="_blank" rel="noopener">Ouvrir Suivi des projets</a></header>${S.proj.length ? `<div class="grille">${S.proj.map(p => { const a = avance(p); return `<button type="button" class="card pc" data-a="projet" data-v="${p.key}"><b class="tt">${esc(p.data.nom)}</b><span class="mut">${p.data.cible ? 'Échéance : ' + court(p.data.cible) : 'Échéance à fixer'}</span><span class="pct"><b>${a.pct} %</b><span class="mut">${a.n} sur ${pluriel(a.tot, 'tâche', 'tâches')}</span></span><i class="barre"><i style="width:${a.pct}%"></i></i></button>`; }).join('')}</div>` : '<p class="mut vide">Aucun projet ne vous est ouvert. Les équipes se règlent dans Suivi des projets.</p>'}`;
  const a = avance(p), ts = (p.data.taches || []).slice().sort((x, y) => (fin(x) || '9') < (fin(y) || '9') ? -1 : 1), pil = !p.data.piloteId || p.data.piloteId === S.projMoi;
  const cols = [['À faire', ['afaire']], ['En cours', ['encours', 'attente']], ['À valider', ['avalider']], ['Terminé', ['termine']]];
  const suite = t => t.statut === 'afaire' ? [['encours', 'Commencer']] : t.statut === 'attente' ? [['encours', 'Reprendre']] : t.statut === 'encours' ? [['termine', 'Terminer'], ['attente', 'Mettre en attente']] : t.statut === 'avalider' ? (pil ? [['termine', 'Valider'], ['encours', 'Renvoyer']] : []) : [['encours', 'Rouvrir']];
  const ms = [...tous(), ...tous('sentitems'), ...tous('archive'), ...anciens()].filter(m => m.f.proj === p.key), ps = S.com ? S.com.publications.filter(x => x.projet === p.key) : [];
  return `<header class="tete"><div><button type="button" class="b2" data-a="va" data-v="projets">Tous les projets</button><h1>${esc(p.data.nom)}</h1><p class="mut">${p.data.cible ? 'Échéance : ' + court(p.data.cible) : 'Échéance à fixer'}. ${a.n} sur ${pluriel(a.tot, 'tâche', 'tâches')}, ${a.pct} %. Pilote : ${esc(p.data.piloteId ? nomProj(p.data.piloteId) : 'à désigner')}.</p></div><div class="wrap"><a class="b2" href="${esc(CFG.suiviUrl)}#/projet/${encodeURIComponent(p.key)}" target="_blank" rel="noopener">Ouvrir dans Suivi des projets</a><button type="button" class="b1" data-a="tache" data-v="${p.key}">${ic('plus', 18)}Nouvelle tâche</button></div></header>
  <div class="kan">${cols.map(([n, s]) => { const x = ts.filter(t => s.includes(t.statut || 'afaire')); return `<section class="col"><h3>${n} (${x.length})</h3>${x.map(t => `<div class="card kc"><b>${esc(t.titre)}</b><span class="mut">${esc(nomProj(t.respId))}${fin(t) ? ' · ' + court(fin(t)) : ''}</span>${t.statut !== 'termine' && fin(t) && fin(t) < today() ? tag('En retard', 'red') : ''}${t.statut === 'attente' ? tag('En attente', 'gry') : ''}${t.mail && boite(t.mail.box) && ((S.suivi[t.mail.box] || {})[t.mail.cle] || tous().some(m => m.box === t.mail.box && m.cle === t.mail.cle)) ? `<button type="button" class="b2 g0" data-a="cle" data-b="${esc(t.mail.box)}" data-v="${esc(t.mail.cle)}">${ic('messages', 16)}Voir l'email d'origine</button>` : ''}<span class="wrap">${suite(t).map(([st, l]) => `<button type="button" class="b2 pt" data-a="tst" data-k="${p.key}" data-t="${esc(t.id)}" data-v="${st}">${l}</button>`).join('')}</span></div>`).join('')}</section>`; }).join('')}</div>
  <div class="grille haut"><section class="card"><h2 class="ch">Messages reliés</h2>${ms.map(m => `<button type="button" class="li" data-a="msg" data-v="${esc(cleBox(m))}"><span class="g"><b>${esc(m.sujet)}</b><span class="mut">${esc(m.qui)}, ${esc(m.boite)}</span></span>${etiq(m)}</button>`).join('') || '<p class="mut vide">Aucun parmi les boîtes auxquelles vous avez accès.</p>'}</section>${S.com ? `<section class="card"><h2 class="ch">Publications reliées</h2>${ps.map(x => `<button type="button" class="li" data-a="pub" data-v="${x.id}"><span class="g"><b>${esc(x.titre)}</b><span class="mut">${court(x.date)}, ${PST[x.statut]}</span></span></button>`).join('') || '<p class="mut vide">Aucune pour l\'instant.</p>'}</section>` : ''}</div>`;
}

function vCom() {
  if (S.etatC && S.etatC !== 'ok') return `<h1>Communication</h1><div class="avis">La communication n'est pas accessible. ${esc(S.etatC)}</div>`;
  if (!S.com) return `<h1>Communication</h1><p class="mut vide">${S.etatC ? 'Votre accès doit aussi être approuvé dans l\'application Communication.' : 'Lecture en cours…'}</p>`;
  const ps = S.com.publications.filter(p => !S.marque || p.marque === S.marque), n0 = window.O.parseD(today()), lundi = addDays(today(), -((n0.getDay() + 6) % 7) + S.sem * 7);
  const js = Array.from({ length: 28 }, (_, i) => addDays(lundi, i)), coul = p => { const m = marque(p.marque); return `background:${window.GUARD.safeColor(m.fond, '#F2F4F7')};color:${window.GUARD.safeColor(m.couleur, '#1C1C68')}`; };
  const cols = [['En rédaction', ['idee', 'redac', 'revoir']], ['À valider', ['valid']], ['Programmée', ['prog']], ['Publiée depuis 30 jours', ['pub']]];
  return `<header class="tete"><h1>Communication</h1><div class="wrap"><a class="b2" href="${esc(CFG.comUrl)}" target="_blank" rel="noopener">Ouvrir Communication</a>${redige() ? `<button type="button" class="b1" data-a="pubNew">${ic('plus', 18)}Nouvelle publication</button>` : ''}</div></header>
  <div class="sx esp">${chips([['', 'Toutes les marques'], ...S.com.reglages.marques.map(m => [m.id, m.nom])], S.marque, 'marque')}</div>
  <section class="card cal"><div class="entre ch"><h2>Du ${court(js[0])} au ${court(js[27])}</h2><span class="wrap"><button type="button" class="b2" data-a="sem" data-v="-4">Avant</button><button type="button" class="b2" data-a="sem" data-v="0">Aujourd'hui</button><button type="button" class="b2" data-a="sem" data-v="4">Après</button></span></div><div class="cg">${['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'].map(d => `<b class="cj">${d}</b>`).join('')}${js.map(d => `<div class="day${d === today() ? ' auj' : ''}"><span>${d === today() ? 'Aujourd\'hui' : court(d)}</span>${ps.filter(p => p.date === d).map(p => `<button type="button" class="pub" style="${coul(p)}" data-a="pub" data-v="${p.id}">${esc(p.titre)}</button>`).join('')}</div>`).join('')}</div></section>
  <div class="kan">${cols.map(([n, s]) => { const x = ps.filter(p => s.includes(p.statut) && (p.statut !== 'pub' || p.date >= addDays(today(), -30))).sort((a, b) => (a.date || '9') < (b.date || '9') ? -1 : 1); return `<section class="col"><h3>${n} (${x.length})</h3>${x.map(p => `<button type="button" class="card kc" data-a="pub" data-v="${p.id}"><span class="tag" style="${coul(p)}">${esc(marque(p.marque).nom)}</span><b>${esc(p.titre)}</b><span class="mut">${court(p.date)} · ${esc((p.canaux || []).map(k => CANAUX[k] || k).join(', '))}</span>${p.statut === 'revoir' ? tag('À revoir', 'red') : peutApprouver(p) ? tag('À vous d\'approuver', 'org') : ''}</button>`).join('')}</section>`; }).join('')}</div>`;
}

/* Bilan des boîtes : calculé à la demande, rien n'est enregistré */
async function litBilan() {
  S.bilanJ = S.bilanJ || 30; S.bilanL = true; S.bilan = null; rend(); const depuis = addDays(today(), -S.bilanJ + 1), out = [];
  for (const b of boites().filter(x => S.etat[x.id] === 'ok')) {
    try {
      const { l, tronque } = await K.releve(b, depuis), rec = l.filter(x => !x.envoye), env = l.filter(x => x.envoye), par = {};
      env.forEach(x => (par[x.conv] = par[x.conv] || []).push(x.date));
      const del = rec.map(x => (par[x.conv] || []).filter(d => d > x.date).sort()[0]).map((d, i) => d ? (new Date(d) - new Date(rec[i].date)) / 36e5 : null), ok = del.filter(x => x != null).sort((a, c) => a - c);
      const cats = (huit() ? CATS : [...new Set(rec.flatMap(x => x.cats))]).map(c => [c, rec.filter(x => x.cats.includes(c)).length]).filter(x => x[1]).sort((a, c) => c[1] - a[1]);
      const f = Object.values(S.suivi[b.id] || {}), att = tous().filter(m => m.box === b.id);
      out.push({ nom: b.nom, rec: rec.length, env: env.length, rep: ok.length, med: ok.length ? ok[Math.floor((ok.length - 1) / 2)] : null, tard: att.filter(m => m.tard).length, suivre: att.filter(TEST.suivre).length, cats, conf: f.filter(x => x.conf).length, confF: f.filter(x => x.conf && x.conf.fait).length, tronque });
    } catch (e) { out.push({ nom: b.nom, panne: erreur(e) }); }
  }
  S.bilan = out; S.bilanL = false; rend();
}
const duree = h => h == null ? 'sans réponse' : h < 1 ? 'moins d\'1 h' : h < 48 ? Math.round(h) + ' h' : Math.round(h / 24) + ' jours';
const texteBilan = () => `Bilan des boîtes, ${S.bilanJ} derniers jours, au ${new Date().toLocaleDateString('fr-FR')}\n` + S.bilan.filter(b => !b.panne).map(b => `\n${b.nom}\n- Emails reçus : ${b.rec}\n- Emails envoyés : ${b.env}\n- Emails reçus ayant eu une réponse : ${b.rep}\n- Délai de réponse médian : ${duree(b.med)}\n- Encore à suivre : ${b.suivre}, dont ${b.tard} depuis plus de 3 jours`).join('\n');
function vBilan() {
  if (!S.bilan && !S.bilanL && !S.charge) setTimeout(litBilan, 0);
  const max = Math.max(1, ...(S.bilan || []).flatMap(b => (b.cats || []).map(c => c[1])));
  return `<header class="tete"><div><h1>Bilan des boîtes</h1><p class="mut">Calculé à la demande, à partir des dates seulement.</p></div><div class="wrap">${chips([['30', '30 jours'], ['90', '90 jours']], String(S.bilanJ || 30), 'bilanP')}${S.bilan ? '<button type="button" class="b1" data-a="copieBilan">Copier le bilan</button>' : ''}</div></header>
  ${!S.bilan ? '<p class="mut vide">Calcul en cours…</p>' : `<div class="pile">${S.bilan.map(b => `<section class="card pad"><h2>${esc(b.nom)}</h2>${b.panne ? `<p class="mut">${esc(b.panne)}</p>` : `<div class="chiffres">${[[b.rec, 'reçus'], [b.rep, 'ont eu une réponse'], [duree(b.med), 'délai de réponse médian'], [b.suivre, 'encore à suivre'], [b.tard, 'depuis plus de 3 jours']].map(([v, l]) => `<div><b>${v}</b><span class="mut">${l}</span></div>`).join('')}</div>${b.cats.length ? `<div class="bars">${b.cats.map(([c, n]) => `<div><span>${c}</span><i><i style="width:${n * 100 / max}%"></i></i><b>${n}</b></div>`).join('')}</div>` : ''}${b.conf ? `<p class="mut">${pluriel(b.conf, 'email confié', 'emails confiés')}, ${b.confF} ${b.confF > 1 ? 'traités' : 'traité'}.</p>` : ''}${b.tronque ? '<p class="mut">Boîte très active : seuls les 4 000 derniers emails sont comptés.</p>' : ''}`}</section>`).join('')}</div><p class="mut esp">Beaucoup d'emails (lettres d'information, notifications) n'appellent pas de réponse. Une réponse envoyée depuis Outlook au nom d'une boîte partagée n'est comptée que si Outlook en garde une copie dans cette boîte.</p>`}`;
}

function vModeles() {
  return `<header class="tete"><div><h1>Modèles de réponse</h1><p class="mut">{nom} devient le nom du destinataire. {moi} devient votre nom.</p></div><button type="button" class="b1" data-a="modele" data-v="-1">${ic('plus', 18)}Nouveau modèle</button></header><div class="grille">${modeles().map((m, i) => `<button type="button" class="card pc" data-a="modele" data-v="${i}"><b class="tt">${esc(m.nom)}</b><span class="mut pre">${esc(m.texte)}</span></button>`).join('')}</div>`;
}
function vReglages() {
  return `<header class="tete"><div><h1>${huit() ? 'Signature et classement' : 'Signature'}</h1><p class="mut">${huit() ? 'Ce que l\'Espace ajoute ou classe tout seul.' : 'Ce que l\'Espace ajoute à vos emails.'}</p></div></header>
  <h2 class="esp">Ma signature</h2><section class="card pad">${maSig() ? `<div class="apercu">${rendSig(maSig())}</div><p class="mut">Ajoutée à tous les emails envoyés depuis votre boîte. Vous seul y avez accès.</p>` : `<p class="mut">${S.sigEnCours ? 'Recherche de votre signature dans vos emails envoyés…' : 'Aucune signature personnelle. La signature « ASSDCA » est utilisée.'}</p>`}<div class="wrap"><button type="button" class="b1" data-a="maSig">${!maSig() ? 'Créer' : maSig().modele ? 'Modifier' : 'Passer à la signature classique'}</button><button type="button" class="b2" data-a="sigOutlook">Reprendre celle d'Outlook</button></div></section>
  ${huit() ? `<h2 class="esp">Classement automatique</h2><section class="card"><div class="ch entre"><span class="mut g">${S.acces.sansClassement ? 'Arrêté : aucun email n\'est classé tout seul.' : 'Actif dans votre boîte personnelle : les nouveaux emails reçoivent leur catégorie, visible aussi dans Outlook. Un email que vous classez vous-même n\'est plus modifié.'}</span>${admin() ? `<button type="button" class="b2" data-a="autoClasse">${S.acces.sansClassement ? 'Activer' : 'Arrêter'}</button>` : ''}</div>${CATS.map(c => `<div class="li"><span class="g"><b>${c}</b><span class="mut">${esc(regles()[c] || 'Aucun mot')}</span></span>${admin() ? `<button type="button" class="b2" data-a="regle" data-v="${c}">Modifier</button>` : ''}</div>`).join('')}</section>` : ''}
  <h2 class="esp">Signatures de l'association</h2><div class="grille">${signatures().map(s => `<${admin() ? `button type="button" data-a="signature" data-v="${esc(s.id)}"` : 'div'} class="card pc"><b class="tt">${esc(s.nom)}</b><span class="apercu">${rendAsso(s)}</span></${admin() ? 'button' : 'div'}>`).join('')}</div>`;
}

function vAcces() {
  const fiche = p => { const moi = p.email === S.moi.email; return `<section class="card pad"><div class="entre"><span class="exp"><span class="av grand">${esc(initiales(p.nom))}</span><span class="g"><b>${esc(p.nom)}</b><span class="mut">${esc(p.email)}</span></span></span>${moi ? tag('Vous', 'blu') : `<span class="wrap"><button type="button" class="b2" data-a="role" data-v="${esc(p.email)}">${p.acces === 'admin' ? 'Retirer l\'administration' : 'Nommer administrateur'}</button><button type="button" class="b3" data-a="retire" data-v="${esc(p.email)}">Retirer l'accès</button></span>`}</div>
  ${p.acces === 'admin' ? '<p class="mut">Administrateur : toutes les boîtes partagées, les accès et les réglages.</p>' : `<div><span class="mut">Boîtes partagées</span><div class="wrap">${S.acces.boites.map(b => `<button type="button" class="chip${(p.boites || []).includes(b.id) ? ' on' : ''}" aria-pressed="${(p.boites || []).includes(b.id)}" data-a="obox" data-e="${esc(p.email)}" data-v="${esc(b.id)}">${esc(b.nom)}</button>`).join('') || '<span class="mut">Aucune boîte partagée pour l\'instant.</span>'}</div></div>`}
  <div class="wrap">${[['projets', 'Projets'], ['com', 'Communication'], p.acces !== 'admin' && ['bureau', 'Réunions et échéances'], p.acces !== 'admin' && ['conseil', 'Conseil d\'administration'], p.acces !== 'admin' && ['assemblee', 'Assemblée générale'], p.acces !== 'admin' && ['cap', 'CAP 2031']].filter(Boolean).map(([k, n]) => `<button type="button" class="chip${p[k] ? ' on' : ''}" aria-pressed="${!!p[k]}" data-a="omod" data-e="${esc(p.email)}" data-v="${k}">${n} : ${p[k] ? 'ouvert' : 'fermé'}</button>`).join('')}</div></section>`; };
  return `<header class="tete"><div><h1>Accès</h1><p class="mut">Une personne non approuvée ne voit rien. La boîte personnelle de chacun reste à lui seul.</p></div><button type="button" class="b1" data-a="va" data-v="annuaire">${ic('plus', 18)}Choisir dans l'annuaire</button></header>
  ${S.demandes.length ? `<h2 class="esp">Demandes en attente</h2><div class="pile">${S.demandes.map(d => `<section class="card pad dem"><div class="entre"><span><b>${esc(d.nom)}</b><br><span class="mut">${esc(d.email)}, le ${court(d.le)}</span></span><span class="wrap"><button type="button" class="b1" data-a="approuve" data-v="${esc(d.id)}">Approuver</button><button type="button" class="b3" data-a="refuse" data-v="${esc(d.id)}">Refuser</button></span></div></section>`).join('')}</div>` : ''}
  <h2 class="esp">Personnes approuvées</h2><div class="pile">${S.acces.personnes.map(fiche).join('')}</div>
  <h2 class="esp">Boîtes partagées</h2><section class="card">${S.acces.boites.map(b => `<div class="li"><span class="g"><b>${esc(b.nom)}</b><span class="mut">${esc(b.adresse)}</span></span>${S.etat[b.id] === 'ok' ? tag('Ouverte', 'grn') : S.etat[b.id] === 'droit' ? tag('Droit Microsoft 365 manquant', 'org') : ''}<button type="button" class="b2" data-a="boite" data-v="${esc(b.id)}">Modifier</button></div>`).join('') || '<p class="mut vide">Ajoutez la première boîte partagée.</p>'}<div class="ch"><button type="button" class="b1" data-a="boite" data-v="">${ic('plus', 18)}Ajouter une boîte partagée</button></div></section>
  <p class="mut esp">Ces réglages ouvrent les écrans de l'Espace. Pour lire une boîte partagée, la personne doit aussi en avoir le droit dans Microsoft 365. Les équipes de projet et les rôles de communication se règlent toujours dans leurs applications.</p>
  <h2 class="esp">Sécurité et sauvegarde</h2><section class="card"><div class="li"><span class="g"><b>Partages SharePoint</b><span class="mut">Compare les droits réels à la liste des personnes approuvées.</span></span><button type="button" class="b2" data-a="partages">Contrôler</button></div>
  <div class="li"><span class="g"><b>Copies de sécurité</b><span class="mut">${S.copieKo ? 'La dernière copie n\'a pas pu être faite. ' + esc(S.copieKo) : 'Une par semaine, à l\'ouverture de l\'Espace.'}</span></span><button type="button" class="b2" data-a="copie">Copier</button></div>
  ${(S.copies || []).slice(0, S.copTout ? 200 : 4).map(c => `<div class="li"><span class="g"><b>${esc(dateH(c.le))}</b>${/avant-retour/.test(c.nom) ? '<span class="mut">Faite avant un retour à une copie</span>' : ''}</span><button type="button" class="b2" data-a="copieR" data-v="${esc(c.id)}">Revenir à cette copie</button></div>`).join('')}${(S.copies || []).length > 4 && !S.copTout ? '<div class="ch"><button type="button" class="b2" data-a="copTout">Voir toutes les copies</button></div>' : ''}</section><p class="mut">Une copie contient les accès, modèles, réunions, échéances et subventions. Vos emails, notes et signature restent dans Outlook et n'y sont pas.</p>
  ${S.acces.personnes.filter(p => p.acces === 'admin').length < 2 ? '<div class="avis esp"><span>Vous êtes le seul administrateur. Nommez-en un deuxième pour que l\'Espace reste gérable en votre absence.</span></div>' : ''}
  <h2 class="esp">Derniers changements</h2><section class="card">${(S.acces.historique || []).slice(0, 12).map(h => `<div class="li"><span class="g"><b>${esc(h.par)} ${esc(h.action)}</b><span class="mut">${court(h.le)}</span></span></div>`).join('')}</section>`;
}

/* ---------- Alertes : rappels posés dans l'agenda Outlook, qui font sonner le téléphone même si l'Espace est fermé ---------- */
const TYPA = { ech: ['Échéances, assemblée et chantiers', 'Au premier rappel, puis 7 jours avant et la veille.'], reu: ['Réunions à préparer', 'La veille.'], tac: ['Mes tâches de projet', 'La veille de l\'échéance.'], plus: ['Emails « Plus tard »', 'Le jour choisi.'], att: ['Relances et engagements', 'Le jour prévu.'] };
const regA = () => (S.suivi.moi || {}).alertes || {}, ouiA = k => (regA().types || {})[k] !== false, heureA = () => regA().heure || '10:00';
// Jours sans alerte : vacances et, si on le souhaite, week-ends
const congeA = () => { const c = regA().conge; return c && c.de && c.a && c.a >= today() ? c : null; };
const reposA = j => { const c = congeA(); return !!(c && j >= c.de && j <= c.a) || (!!regA().we && [0, 6].includes(new Date(j + 'T12:00').getDay())); };
// L'alerte attend le premier jour travaillé. Si c'était trop tard pour l'échéance, elle passe au dernier jour avant le repos
function jourA(j, limite) {
  if (!reposA(j)) return j; const va3 = pas => { let x = j; for (let i = 0; i < 400 && reposA(x); i++) x = addDays(x, pas); return x; }, apres = va3(1); if (!limite || apres <= limite) return apres;
  const avant = va3(-1); return avant + 'T' + heureA() > paris() ? avant : apres;
}
const dansA = (j, date) => { const n = Math.round((new Date(date + 'T12:00') - new Date(j + 'T12:00')) / 864e5); return n < 0 ? 'Date passée' : n === 0 ? 'Aujourd\'hui' : n === 1 ? 'Demain' : 'Dans ' + n + ' jours'; };
const paris = (d = new Date()) => d.toLocaleString('sv-SE', { timeZone: 'Europe/Paris' }).replace(' ', 'T').slice(0, 16);
const changeA = async fn => { S.suivi.moi = S.suivi.moi || {}; S.suivi.moi.alertes = await K.ecrisSuivi(MOI, 'alertes', fn); };
// Une source qui n'a pas pu être lue ne fait jamais supprimer ses alertes
const pretA = () => ({ ech: (!BU.peut() || S.etatB === 'ok') && PI.pret(), reu: !BU.peut() || S.etatB === 'ok', tac: !S.pers.projets || S.etatP === 'ok', plus: S.etat.moi === 'ok', att: S.etat.moi === 'ok' });
function vouluA() {
  const l = [], mnt = paris(), fin3 = addDays(today(), 120), u = location.origin + location.pathname.replace(/index\.html$/, ''), pose = (k, id, n, j0, t0, h = '', limite = '') => { const j = jourA(j0, limite), q = j + 'T' + heureA(), t = limite ? dansA(j, limite) + ' : ' + t0 : t0; if (ouiA(k) && j <= fin3 && q > mnt) l.push({ k: [k, id, n].join(':'), q, t: t.slice(0, 200), b: 'Alerte de l\'Espace ASSDCA.\n' + u + (h ? '#' + h : '') }); };
  if (S.bu && BU.peut()) {
    BU.dates().filter(e => !e.resp || e.resp === S.moi.email).forEach(e => { const vus3 = new Set(); [[+(e.rappel || 60), 'r'], [7, 's'], [1, 'v']].forEach(([n, c]) => { const j0 = addDays(e.date, -n), j = jourA(j0, e.date); if (vus3.has(j)) return; vus3.add(j); pose('ech', e.id, c, j0, e.titre, e.type === 'Subvention' && String(e.id).startsWith('s-') ? 'reunions-subventions' : 'reunions-echeances', e.date); }); });
    S.bu.reunions.filter(x => x.statut !== 'close' && x.date).forEach(x => pose('reu', x.id, 'v', addDays(x.date, -1), 'réunion, ' + x.titre, 'reunions', x.date));
  }
  PI.dates().forEach(e => { const vus4 = new Set(); [[30, 'r'], [7, 's'], [1, 'v']].forEach(([n, c]) => { const j0 = addDays(e.date, -n), j = jourA(j0, e.date); if (vus4.has(j)) return; vus4.add(j); pose('ech', e.id, c, j0, e.titre, e.h, e.date); }); });
  (S.proj || []).forEach(p => (p.data.taches || []).forEach(t => { const f = t.statut !== 'termine' && t.respId === S.projMoi && S.projMoi && fin(t); if (f) pose('tac', t.id, 'v', addDays(f, -1), 'à finir, ' + t.titre, 'projets', f); }));
  Object.entries(S.suivi.moi || {}).forEach(([c, f]) => { if (f && f.revient && f.m && f.st !== 'traite') pose('plus', c.slice(0, 120), '', f.revient, 'Email à reprendre : ' + f.m.sujet, 'messages'); });
  (((S.suivi.moi || {}).engagements || {}).l || []).filter(e => !e.fait && e.avant).forEach(e => pose('att', e.id, '', e.avant, (e.sens === 'dois' ? 'Promis à ' : 'À relancer, ') + e.qui + ' : ' + e.quoi, 'attentes'));
  return l.sort((a, b) => a.q < b.q ? -1 : 1).slice(0, 200);
}
let tempoA = null, enA = false;
function prevoitAlertes() { if (tempoA || !regA().on || S.charge) return; tempoA = setTimeout(() => { tempoA = null; synchroA().catch(() => {}); }, 2500); }
async function synchroA(force) {
  if (enA || !regA().on || S.etat.moi !== 'ok' || S.etatA !== 'ok') return; const v = vouluA(), pret = pretA(), sig = JSON.stringify([v, pret]); if (!force && sig === S.sigA) return; enA = true;
  try {
    const la = await K.alertesLis(), par = new Map(), mnt = paris(), hier = paris(new Date(Date.now() - 864e5)), poses = new Set(regA().poses || []), neufs = []; let n = 0;
    for (const x of la) { if (par.has(x.k)) await K.alerteOte(x.id); else par.set(x.k, x); }
    const cles = new Set(v.map(x => x.k));
    for (const x of par.values()) if (!cles.has(x.k) && ((x.q > mnt && pret[x.k.split(':')[0]]) || x.q < hier)) await K.alerteOte(x.id);
    for (const x of v) {
      const y = par.get(x.k), s2 = x.k + '@' + x.q; if (y) { if (y.q !== x.q || y.t !== x.t) await K.alerteMaj(y.id, x); if (!poses.has(s2)) neufs.push(s2); continue; }
      if (poses.has(s2)) continue; // retirée à la main dans Outlook : elle n'est pas reposée
      if (n++ >= 60) break; await K.alertePose(x); neufs.push(s2);
    }
    if (neufs.length) await changeA(f => { f.poses = [...new Set([...neufs, ...(f.poses || [])])].filter(z => z.slice(z.lastIndexOf('@') + 1) >= hier).slice(0, 500); });
    S.sigA = n > 60 ? null : sig; S.koA = '';
  } catch (e) { S.koA = erreur(e); S.sigA = sig; if (S.vue === 'alertes') rend(); if (force) throw e; } finally { enA = false; }
}
function vAlertes() {
  const on = !!regA().on, l = on ? vouluA() : [], tete = `<header class="tete"><div><h1>Alertes</h1><p class="mut">Des rappels posés dans votre agenda Outlook. Votre téléphone sonne même si l'Espace est fermé.</p></div></header>`;
  if (S.etatA === 'autoriser') return `${tete}<section class="card pad"><p>L'Espace a besoin de votre accord pour écrire dans votre agenda.</p><div class="wrap"><button type="button" class="b1" data-a="autoriser" data-v="a">Autoriser l'agenda</button></div></section>`;
  return `${tete}${S.koA ? `<div class="avis mal"><span>Les alertes n'ont pas pu être mises à jour. ${esc(S.koA)}</span></div>` : ''}
  <section class="card"><div class="ch entre"><span class="g"><b>${on ? 'Alertes actives' : 'Alertes arrêtées'}</b><span class="mut">${on ? 'Elles se mettent à jour quand l\'Espace est ouvert.' : 'Rien n\'est ajouté à votre agenda pour l\'instant.'}</span></span><button type="button" class="${on ? 'b2' : 'b1'}" data-a="alOn">${on ? 'Arrêter' : 'Activer'}</button></div></section>
  <h2 class="esp">Vérifier sur votre téléphone</h2><section class="card pad"><ol class="etapes"><li>Installez Outlook sur le téléphone, avec votre compte de l'association.</li><li>Dans Outlook, autorisez les notifications du calendrier.</li><li>Touchez le bouton ci-dessous, puis verrouillez le téléphone.</li></ol><div class="wrap"><button type="button" class="b1" data-a="alTest">Me faire sonner dans 10 minutes</button></div></section>
  ${on ? `<h2 class="esp">Ce qui vous alerte</h2><section class="card pad"><div class="pile1">${Object.entries(TYPA).filter(([k]) => (k === 'ech' ? BU.peut() || PI.peut('assemblee') || PI.peut('cap') : k === 'reu' ? BU.peut() : k === 'tac' ? S.pers.projets : true)).map(([k, [t, a]]) => `<label class="case"><input type="checkbox" data-c="alT" data-v="${k}"${ouiA(k) ? ' checked' : ''}><span>${t}<br><span class="mut">${a}</span></span></label>`).join('')}</div><label for="alh">Heure des alertes</label><input type="time" id="alh" data-c="alH" value="${heureA()}"></section>
  <h2 class="esp">Vacances et repos</h2><section class="card pad">${congeA() ? `<p><b>Aucune alerte du ${court(congeA().de)} au ${court(congeA().a)}</b></p><div class="wrap"><button type="button" class="b2" data-a="alCongeX">Reprendre les alertes</button></div>` : `<div class="deuxs"><div>${champ('acd', 'Aucune alerte du', '', { t: 'date' })}</div><div>${champ('aca', 'Jusqu\'au (inclus)', '', { t: 'date' })}</div></div><div class="wrap"><button type="button" class="b1" data-a="alConge">Couper les alertes</button></div>`}
  <label class="case"><input type="checkbox" data-c="alW"${regA().we ? ' checked' : ''}><span>Aucune alerte le week-end</span></label>
  <p class="mut">Les alertes de ces jours-là attendent votre retour. Si une date tombe pendant votre absence, vous êtes prévenu juste avant de partir.</p></section>
  <h2 class="esp">Prochaines alertes</h2><section class="card">${l.slice(0, 8).map(x => `<div class="li"><span class="g"><b>${esc(x.t)}</b><span class="mut">${court(x.q)} à ${x.q.slice(11).replace(':', ' h ')}</span></span></div>`).join('') || '<p class="mut vide">Aucune alerte dans les quatre prochains mois.</p>'}${l.length > 8 ? `<p class="mut vide">Et ${l.length - 8} de plus dans les quatre prochains mois.</p>` : ''}</section>` : ''}
  <p class="mut esp">Pour les nouveaux emails, c'est Outlook qui sonne : réglez-le dans ses notifications. Quand un collègue vous confie un email ou vous demande une validation, vous recevez aussi un email.</p>`;
}

/* ---------- Annuaire : comptes Microsoft 365, accès donnés par les administrateurs ---------- */
async function litAnnuaire() {
  S.etatU = 'lit'; try { S.essaiU = !!sessionStorage.getItem('essaiU'); } catch (e) { S.essaiU = false; }
  try { S.annu = await K.annuaire(); S.etatU = 'ok'; } catch (e) { S.annu = null; S.detU = [K.refus, e.code, e.detail].filter(x => x && x !== 'autorisation').join(', ').slice(0, 160); S.etatU = e.code === 'autorisation' || e.code === 403 || e.code === 401 ? 'autoriser' : 'panne'; } rend();
}
const masques = () => S.acces.masques || [];
function vAnnuaire() {
  const tete = `<header class="tete"><div><h1>Annuaire</h1><p class="mut">Tous les comptes Microsoft 365 de l'association. Une personne sans accès ne voit rien dans l'Espace.</p></div></header>`;
  if (!S.etatU) { setTimeout(litAnnuaire, 0); S.etatU = 'lit'; } if (S.etatU === 'lit') return tete + '<p class="mut vide">Lecture de l\'annuaire…</p>';
  if (S.etatU === 'autoriser') return `${tete}<section class="card pad"><p>L'Espace a besoin de votre accord pour lire la liste des comptes. Il lit seulement les noms et les adresses.</p>${S.essaiU ? `<p class="mut">Microsoft n'a pas accordé l'autorisation${S.detU ? ' (' + esc(S.detU) + ')' : ''}. Si un message parle d'approbation, l'administrateur Microsoft 365 de l'association doit l'accepter.</p>` : ''}<div class="wrap"><button type="button" class="b1" data-a="autoriser" data-v="u">Autoriser l'annuaire</button><button type="button" class="b2" data-a="ajoute">Ajouter avec son adresse</button></div></section>`;
  if (S.etatU === 'panne') return `${tete}<section class="card pad"><p>L'annuaire n'a pas pu être lu${S.detU ? ' (' + esc(S.detU) + ')' : ''}.</p><div class="wrap"><button type="button" class="b1" data-a="annuL">Réessayer</button><button type="button" class="b2" data-a="ajoute">Ajouter avec son adresse</button></div></section>`;
  const pers = new Map(S.acces.personnes.map(p => [p.email, p])), bx = new Set(S.acces.boites.map(b => b.adresse)), mq = new Set(masques()), cache = x => !pers.has(x.email) && (mq.has(x.email) || bx.has(x.email)), F = S.fAnnu || 'tous';
  const tousC = S.annu.map(x => Object.assign({}, x, { p: pers.get(x.email), cache: cache(x) })), vis = tousC.filter(x => !x.cache), n = { tous: vis.length, sans: vis.filter(x => !x.p).length, avec: vis.filter(x => x.p).length, masques: tousC.length - vis.length };
  const mots = plat(S.qAnnu || '').split(/\s+/).filter(Boolean), l = (F === 'masques' ? tousC.filter(x => x.cache) : vis.filter(x => F === 'tous' || (F === 'sans' ? !x.p : x.p))).filter(x => mots.every(m => plat(x.nom + ' ' + x.email).includes(m))), max = S.maxAnnu || 60;
  const partis = S.acces.personnes.filter(p => !S.annu.some(x => x.email === p.email));
  const etat = x => x.p ? tag(x.p.acces === 'admin' ? 'Administrateur' : 'Membre', x.p.acces === 'admin' ? 'blu' : 'grn') : x.cache ? tag(bx.has(x.email) ? 'Boîte partagée' : 'Masqué', 'gry') : tag('Sans accès', 'gry');
  const detail = p => p.acces === 'admin' ? 'Tout' : [...S.acces.boites.filter(b => (p.boites || []).includes(b.id)).map(b => 'boîte ' + b.nom), p.projets && 'Projets', p.com && 'Communication', p.bureau && 'Réunions et échéances', p.conseil && 'Conseil d\'administration', p.assemblee && 'Assemblée générale', p.cap && 'CAP 2031'].filter(Boolean).join(', ') || 'Rien d\'ouvert pour l\'instant';
  return `${tete}${partis.length ? `<div class="avis mal"><span><b>${pluriel(partis.length, 'personne a', 'personnes ont')} accès sans compte dans l'annuaire :</b> ${partis.map(p => esc(p.nom)).join(', ')}. Son compte a peut-être été supprimé ou renommé.</span><button type="button" class="b2" data-a="va" data-v="acces">Voir les accès</button></div>` : ''}
  <label class="sr" for="aq">Chercher un compte</label><input id="aq" type="search" autocomplete="off" placeholder="Chercher un nom ou une adresse" value="${esc(S.qAnnu || '')}"><div class="wrap filt" role="group" aria-label="Filtrer">${[['tous', 'Tous'], ['sans', 'Sans accès'], ['avec', 'Avec accès'], ['masques', 'Masqués']].map(([k, t]) => `<button type="button" class="chip${F === k ? ' on' : ''}" aria-pressed="${F === k}" data-a="annuF" data-v="${k}">${t} (${n[k]})</button>`).join('')}</div>
  <section class="card esp">${l.slice(0, max).map(x => `<button type="button" class="li" data-a="annuP" data-v="${esc(x.email)}"><span class="av">${esc(initiales(x.nom))}</span><span class="g"><b>${esc(x.nom)}</b><span class="mut">${esc(x.email)}</span>${x.p ? `<span class="mut">${esc(detail(x.p))}</span>` : ''}</span>${etat(x)}</button>`).join('') || '<p class="mut vide">Aucun compte ne correspond.</p>'}${l.length > max ? `<div class="ch"><button type="button" class="b2" data-a="annuPlus">Voir la suite (${l.length - max})</button></div>` : ''}</section>`;
}
/* Pose les accès d'une personne, puis règle les partages SharePoint des fichiers de l'Espace */
async function poseAcces(email, nom, o) {
  const av = clone(S.acces.personnes.find(p => p.email === email) || null), ko = [], reste = [], essaie = async (t, f) => { try { if (await f() === false) ko.push(t); } catch (e) { ko.push(t); } };
  if (o.acces === 'aucun') {
    await changeAcces(d => { d.personnes = d.personnes.filter(x => x.email !== email); }, 'a retiré ' + nom);
    return { fermes: [...await K.fermeDossier(email).catch(() => ['acces.json', 'modeles.json', 'reunions.json', 'conseil.json', 'assemblee.json', 'cap2031.json']), ...await CT.ferme(email)], reste };
  }
  const x = { acces: o.acces, boites: o.boites || [], projets: !!o.projets, com: !!o.com, bureau: !!o.bureau, conseil: !!o.conseil, assemblee: !!o.assemblee, cap: !!o.cap, contrib: o.contrib !== undefined ? o.contrib : ((av && av.contrib) || []) };
  await changeAcces(d => { const p = d.personnes.find(y => y.email === email); if (p) Object.assign(p, x); else d.personnes.push(Object.assign({ id: uid(), nom, email }, x)); if (d.masques) d.masques = d.masques.filter(y => y !== email); }, (av ? 'a changé les accès de ' : 'a donné un accès à ') + nom + (o.acces === 'admin' && (!av || av.acces !== 'admin') ? ', administrateur' : ''));
  const etaitA = !!av && av.acces === 'admin';
  if (x.acces === 'admin') { if (!etaitA) await essaie('modifier le dossier « Application Espace »', () => K.ouvreAdmin(email)); }
  else {
    if (etaitA) await essaie('retirer son droit de modifier « Application Espace »', () => K.retirePartage('', email));
    if (!av || etaitA) await essaie('lire « acces.json » et modifier « modeles.json »', () => K.ouvreDossier(email));
    if (x.bureau && (!av || etaitA || !av.bureau)) await essaie('modifier « reunions.json »', async () => { if (!S.buT) S.buT = await K.ecrisBureau(Object.assign({}, S.bu, { version: 1 }), null); await K.partageBureau(email, true); });
    if (!x.bureau && av && av.bureau) await essaie('fermer « reunions.json »', () => K.partageBureau(email, false));
    if (x.conseil && (!av || etaitA || !av.conseil)) await essaie('modifier « conseil.json »', async () => { await CO.assure(); await K.partageConseil(email, true); });
    if (!x.conseil && av && av.conseil) await essaie('fermer « conseil.json »', () => K.partageConseil(email, false));
    for (const [k, f] of [['assemblee', 'assemblee.json'], ['cap', 'cap2031.json']]) { if (x[k] && (!av || etaitA || !av[k])) await essaie('modifier « ' + f + ' »', async () => { await PI.assure(k); await K.partagePilotage(k, email, true); }); if (!x[k] && av && av[k]) await essaie('fermer « ' + f + ' »', () => K.partagePilotage(k, email, false)); }
  }
    // Contributions AG : chaque dossier de champ n'est partagé qu'avec ses responsables
  if (x.acces !== 'admin') for (const k of CT.ORDRE) { const on = x.contrib.includes(k), avant = !!av && !etaitA && (av.contrib || []).includes(k);
      if (on && !avant) await essaie('modifier « Contributions/' + k + ' »', async () => { await CT.assure(k); await K.partageContrib(k, email, true); });
      if (!on && avant) await essaie('fermer « Contributions/' + k + ' »', () => K.partageContrib(k, email, false)); }
  const dem = S.demandes.find(d => d.email === email); if (dem) { await K.oublieDemande(dem.id).catch(() => {}); S.demandes = S.demandes.filter(d => d !== dem); }
  const eu = etaitA ? S.acces.boites.map(b => b.id) : (av && av.boites) || [], bs = S.acces.boites.filter(b => (x.acces === 'admin' || x.boites.includes(b.id)) && !eu.includes(b.id));
  if (bs.length) reste.push(`<b>Boîtes partagées</b><br>Dans le centre d'administration Exchange, donnez-lui « Lecture et gestion » et « Envoyer en tant que » sur : ${bs.map(b => esc(b.nom)).join(', ')}. Sauf si c'est déjà fait.`);
  if (x.projets && S.etatP === 'ok' && !((S.ann || {}).personnes || []).some(p => (p.email || '').toLowerCase() === email && p.acces)) reste.push('<b>Projets</b><br>Approuvez aussi cette personne dans Suivi des projets.');
  if (x.com && S.com && !(S.com.personnes || []).some(p => (p.email || '').toLowerCase() === email)) reste.push('<b>Communication</b><br>Ajoutez aussi cette personne dans l\'application Communication.');
  if (ko.length) reste.unshift(`<b>SharePoint n'a pas suivi</b><br>À régler dans « Gérer l'accès » : ${ko.map(esc).join(', ')}.`);
  return { fermes: [], reste, ko };
}
/* Email d'information : préparé selon ce qui est ouvert, relu par l'administrateur, envoyé depuis sa boîte */
const prenomDe = n => { const l = String(n || '').trim().split(/\s+/), x = l.find(m => /\p{Ll}/u.test(m)) || l[0] || ''; return x === x.toUpperCase() ? x[0] + x.slice(1).toLowerCase() : x; };
function textePrevenir(nom, email, o, neuf) {
  const l = o.acces === 'admin' ? ['toutes les boîtes partagées, les réunions et échéances, et la gestion des accès'] : [...S.acces.boites.filter(b => o.boites.includes(b.id)).map(b => 'la boîte partagée ' + b.nom), o.bureau && 'les réunions, décisions, échéances et subventions', o.conseil && 'la page du conseil d\'administration', o.assemblee && 'la préparation de l\'assemblée générale', o.cap && 'le tableau de bord CAP 2031'].filter(Boolean); if (o.projets) l.push('les projets'); if (o.com) l.push('la communication');
  return `Bonjour ${prenomDe(nom)},\n\n${neuf ? 'Je vous ai ouvert un accès à l\'Espace ASSDCA, l\'application qui réunit les emails, les projets et les échéances de l\'association.' : 'J\'ai modifié votre accès à l\'Espace ASSDCA.'}\n\n${o.acces === 'admin' ? 'Vous êtes administrateur. ' : ''}Vous y trouverez :\n- vos propres emails, visibles par vous seul${l.length ? ' ;\n- ' + l.join(' ;\n- ') : ''}.\n\nPour vous connecter :\n${location.origin + location.pathname.replace(/index\.html$/, '')}\n\n${neuf ? `Touchez « Se connecter avec Microsoft 365 » et utilisez votre adresse ${email}. À la première ouverture, Microsoft vous demandera d'accepter les autorisations.\n\nSur téléphone, choisissez « Ajouter à l'écran d'accueil » dans le menu du navigateur pour retrouver l'Espace comme une application.\n\n` : ''}Répondez à cet email si quelque chose ne fonctionne pas.`;
}
async function envoieSimple(email, sujet, texte) {
  const sg = sigDe('moi'), cid = 'signature-' + uid() + '@assdca', so = signatures().find(y => y.id === sg), sh = sg === 'moi' ? rendSig(maSig(), 'cid:' + cid) : so ? rendAsso(so, 'cid:' + cid) : '', ig = sg === 'moi' ? imgSig(maSig()) : so ? S.logo : '', lien = texteHtml(texte).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}">${u}</a>`);
  await K.envoie(MOI, { mode: 'nouveau', ref: null, brouillon: null, fichiers: [], a: [email], cc: [], sujet, texte, image: imageOk(ig) ? { cid, data: ig } : null, html: `<div style="font-family:'Open Sans',Arial,sans-serif;font-size:11pt">${lien}${sh ? '<br><br>' + sh : ''}</div>` });
  setTimeout(() => litBoite(MOI), DEMO ? 0 : 2500);
}
async function previens(email, sujet, texte) { await envoieSimple(email, sujet, texte); await changeAcces(d => { const p = d.personnes.find(x => x.email === email); if (p) p.prevenu = today(); }, 'a prévenu ' + nomDe(email) + ' par email').catch(() => {}); }
// Avis à un collègue : son téléphone sonne avec son email, même si l'Espace est fermé
const caseAvis = id => S.etat.moi === 'ok' ? `<label class="case"><input type="checkbox" id="${id}" checked><span>Prévenir aussi par email</span></label>` : '';
const veutAvis = (d, id) => !!(d.querySelector('#' + id) || {}).checked;
async function avise(email, sujet, lignes) { try { await envoieSimple(email, sujet, `Bonjour ${prenomDe(nomDe(email))},\n\n${lignes.filter(Boolean).join('\n\n')}\n\nÀ retrouver sur votre accueil :\n${location.origin + location.pathname.replace(/index\.html$/, '')}`); } catch (e) { dit('L\'action est faite, mais l\'email d\'information n\'est pas parti. ' + erreur(e), { mal: 1 }); } }
// Ce qui ne peut pas être fait depuis l'Espace est dit tout de suite
async function finAcces(nom, r, retire) {
  if (r.fermes.length) { await new Promise(z => setTimeout(z, 60)); const d = fenetre(`<h2>Partage encore ouvert</h2><p>${esc(nom)} n'a plus accès à l'Espace, mais peut encore ouvrir directement dans SharePoint :</p><p><b>${r.fermes.map(f => esc(f || 'Le dossier « Application Espace »')).join('<br>')}</b></p><p class="mut">Le partage vient peut-être du dossier « Application Espace » lui-même.</p><div class="wrap fin"><button type="button" class="b1" id="pz">Voir les partages</button><button type="button" class="b2" data-x>Fermer</button></div>`); d.querySelector('#pz').onclick = () => { d.close(); A.partages(); }; return; }
  if (r.reste.length) { await new Promise(z => setTimeout(z, 60)); fenetre(`<h2>${r.ko.length ? 'Accès enregistré, à compléter' : 'Accès enregistré'}</h2>${r.mail ? `<p>${esc(r.mail)}</p>` : ''}<p>${esc(nom)} : il reste à faire</p>${r.reste.map(t => `<div class="note imp"><span>${t}</span></div>`).join('')}<div class="wrap fin"><button type="button" class="b1" data-x>Compris</button></div>`); return; }
  dit(retire ? 'Accès retiré, partages SharePoint fermés.' : 'Accès de ' + nom + ' enregistrés.' + (r.mail ? ' ' + r.mail : ''), r.mailKo ? { mal: 1 } : {});
}
function formAcces(email, nomD) {
  const c = (S.annu || []).find(x => x.email === email) || {}, p = S.acces.personnes.find(x => x.email === email), nom = (p || c).nom || nomD || email, peutMail = S.etat.moi === 'ok', dep = p || { acces: 'membre', boites: [] };
  if (email === S.moi.email) return dit('Vos propres accès ne se changent pas ici. Un autre administrateur peut le faire.', { mal: 1 });
  const cas = (id, t, on, aide = '') => `<label class="case"><input type="checkbox" id="${id}"${on ? ' checked' : ''}><span>${t}${aide ? `<br><span class="mut">${aide}</span>` : ''}</span></label>`, mq = masques().includes(email), bx = S.acces.boites.some(b => b.adresse === email);
  const d = fenetre(`<h2>${esc(nom)}</h2><p class="mut">${esc(email)}</p>${bx ? '<div class="avis"><span>Ce compte est une boîte partagée, pas une personne.</span></div>' : ''}${champ('ga', 'Accès à l\'Espace', p ? p.acces : 'membre', { o: [...(p ? [['aucun', 'Aucun accès']] : []), ['membre', 'Membre'], ['admin', 'Administrateur']] })}
  <div id="gm"><fieldset><legend>Boîtes partagées</legend><div class="pile1">${S.acces.boites.map((b, i) => cas('gb' + i, esc(b.nom), (dep.boites || []).includes(b.id), esc(b.adresse))).join('') || '<span class="mut">Aucune boîte partagée.</span>'}</div></fieldset></div><div id="gc"><fieldset><legend>Écrans</legend><div class="pile1">${cas('gp', 'Projets', dep.projets)}${cas('gk', 'Communication', dep.com)}<div id="gr0">${cas('gr', 'Réunions et échéances', dep.bureau, 'Voit et modifie les réunions, décisions, échéances et subventions.')}${cas('gs', 'Conseil d\'administration', dep.conseil, 'Pour un membre élu : son mandat, son parcours d\'accueil et la liste du conseil.')}${cas('gu', 'Assemblée générale', dep.assemblee, 'Voit la préparation et tient ses propres étapes.')}${cas('gw', 'CAP 2031', dep.cap, 'Voit les chantiers et tient ceux dont la personne est responsable.')}</div></div></fieldset></div>
  <p class="mut" id="gx"></p><div id="gz">${peutMail ? cas('gi', 'Prévenir par email', !p, p && p.prevenu ? 'Déjà prévenu le ' + court(p.prevenu) + '.' : 'Envoyé depuis votre boîte.') : '<p class="mut">Autorisez d\'abord vos emails pour pouvoir prévenir cette personne.</p>'}<details id="gv"><summary>Lire ou modifier l'email</summary>${champ('go', 'Objet', '', { max: 250 })}${champ('gt', 'Message', '', { t: 'texte', n: 10, max: 5000 })}</details></div>${fin2(p ? 'Enregistrer' : 'Donner l\'accès', !p && !bx ? `<button type="button" class="b2" id="gq2">${mq ? 'Ne plus masquer' : 'Masquer ce compte'}</button>` : '')}`, { ok: async () => {
    const a = val(d, 'ga'), on = i => d.querySelector('#' + i).checked, o = { acces: a, boites: a === 'membre' ? S.acces.boites.filter((b, i) => on('gb' + i)).map(b => b.id) : [], projets: on('gp'), com: on('gk'), bureau: a === 'membre' && on('gr'), conseil: a === 'membre' && on('gs'), assemblee: a === 'membre' && on('gu'), cap: a === 'membre' && on('gw') };
    if (a === 'admin' && dep.acces !== 'admin' && !await demandeOui('Nommer administrateur ?', nom + ' verra toutes les boîtes partagées de l\'Espace, pourra donner et retirer des accès, et modifier le dossier « Application Espace » dans SharePoint.', 'Nommer administrateur')) return false;
    if (a === 'aucun' && !await demandeOui('Retirer l\'accès ?', nom + ' ne verra plus rien dans l\'Espace. Ses droits sur les boîtes partagées se retirent aussi dans Microsoft 365.', 'Retirer')) return false;
    const mail = a !== 'aucun' && peutMail && on('gi') ? [val(d, 'go'), val(d, 'gt')] : null; if (mail && (!mail[0] || !mail[1])) return err(d, 'Complétez l\'objet et le message de l\'email, ou décochez « Prévenir par email ».');
    const r = await poseAcces(email, nom, o);
    // Un accès incomplet n'est pas annoncé : la personne ne pourrait pas encore entrer
    if (mail && r.ko.length) { r.mail = 'L\'email n\'est pas parti, car l\'accès est incomplet. Terminez les réglages, puis rouvrez cette fiche pour prévenir la personne.'; r.mailKo = 1; }
    else if (mail) { try { await previens(email, ...mail); r.mail = DEMO ? 'Envoi simulé de l\'email.' : 'Email envoyé.'; } catch (e) { r.mail = 'L\'email n\'est pas parti. ' + erreur(e); r.mailKo = 1; } }
    setTimeout(() => finAcces(nom, r, a === 'aucun'), 0);
  } });
  let main = false; const etatF = () => { const a = val(d, 'ga'), on = i => d.querySelector('#' + i).checked; return { acces: a, boites: a === 'membre' ? S.acces.boites.filter((b, i) => on('gb' + i)).map(b => b.id) : [], projets: on('gp'), com: on('gk'), bureau: a === 'membre' && on('gr'), conseil: a === 'membre' && on('gs'), assemblee: a === 'membre' && on('gu'), cap: a === 'membre' && on('gw') }; };
  const apercuM = () => { d.querySelector('#gv').hidden = !peutMail || !d.querySelector('#gi').checked; if (!main) d.querySelector('#gt').value = textePrevenir(nom, email, etatF(), !p); }; d.querySelector('#go').value = p ? 'Votre accès à l\'Espace ASSDCA a changé' : 'Votre accès à l\'Espace ASSDCA'; d.querySelector('#gt').oninput = () => { main = true; }; d.querySelector('form').addEventListener('change', e => { if (e.target.type === 'checkbox') apercuM(); });
  const maj = () => { const a = val(d, 'ga'); d.querySelector('#gz').hidden = a === 'aucun'; apercuM(); d.querySelector('#gm').hidden = a !== 'membre'; d.querySelector('#gc').hidden = a === 'aucun'; d.querySelector('#gr0').hidden = a !== 'membre'; d.querySelector('#gx').textContent = a === 'admin' ? 'Un administrateur ouvre toutes les boîtes partagées, les réunions, les accès et les réglages.' : a === 'membre' ? 'Tout ce qui n\'est pas coché reste invisible pour cette personne.' : ''; }; d.querySelector('#ga').onchange = maj; maj();
  const m = d.querySelector('#gq2'); if (m) m.onclick = () => fais(async () => { await changeAcces(x => { x.masques = mq ? (x.masques || []).filter(y => y !== email) : [...new Set([...(x.masques || []), email])]; }, (mq ? 'a réaffiché ' : 'a masqué ') + nom + ' dans l\'annuaire'); d.close(); }, mq ? 'Compte de nouveau visible.' : 'Compte masqué. Il reste dans « Masqués ».');
}
document.addEventListener('input', e => { if (e.target.id === 'aq') { S.qAnnu = e.target.value; S.maxAnnu = 60; rend(); } });

/* ---------- Fenêtres ---------- */
let fen = null;
function fenetre(html, o = {}) {
  const d = document.createElement('dialog'); d.className = 'dlg' + (o.large ? ' large' : ''); d.innerHTML = `<form method="dialog" novalidate>${html}</form>`;
  document.body.appendChild(d); const av = fen; fen = d; d._o = o;
  d.addEventListener('close', () => { d.remove(); if (fen === d) fen = av && av.isConnected && av.open ? av : null; });
  d.addEventListener('cancel', e => { if (o.sortie) { e.preventDefault(); o.sortie(); } });
  d.querySelector('form').addEventListener('submit', async e => { e.preventDefault(); if (!o.ok || d._en) return; d._en = 1; const b = [...d.querySelectorAll('button')]; b.forEach(x => { x.disabled = true; }); let r; try { r = await o.ok(d); } catch (x) { err(d, erreur(x)); r = false; } d._en = 0; b.forEach(x => { x.disabled = false; }); if (r !== false && d.open) d.close(); rend(); });
  d.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) { if (o.sortie) o.sortie(); else d.close(); } });
  d.showModal(); return d;
}
const ferme = () => { while (fen && fen.open) fen.close(); };
const err = (d, m) => { let n = d.querySelector('.err'); if (!n) { n = document.createElement('p'); n.className = 'err'; n.setAttribute('role', 'alert'); d.querySelector('.fin').before(n); } n.textContent = m; n.scrollIntoView({ block: 'nearest' }); return false; };
const fin2 = (ok, plus = '') => `<div class="wrap fin"><button type="submit" class="b1">${ok}</button>${plus}<button type="button" class="b2" data-x>Annuler</button></div>`;
const avertit = (l, ok) => new Promise(r => { let v = false; const d = fenetre(`<h2>À vérifier avant l'envoi</h2>${l.map((x, i) => `<div class="avis"><span>${esc(x.t)}</span>${x.de ? `<button type="button" class="b2" data-k="${i}">Corriger</button>` : ''}</div>`).join('')}<div class="wrap fin"><button type="button" class="b1" data-x>Revenir au message</button><button type="submit" class="b2">${esc(ok)}</button></div>`, { ok: () => { v = true; } }); d.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { v = l[+b.dataset.k]; d.close(); }; }); d.addEventListener('close', () => r(v)); });
const demandeOui = (titre, texte, ok) => new Promise(r => { let v = false; const d = fenetre(`<h2>${esc(titre)}</h2><p>${esc(texte)}</p>${fin2(esc(ok))}`, { ok: () => { v = true; } }); d.addEventListener('close', () => r(v)); });
const champ = (id, l, v = '', o = {}) => `<label for="${id}">${l}</label>${o.t === 'texte' ? `<textarea id="${id}" rows="${o.n || 6}" maxlength="${o.max || 15000}">${esc(v)}</textarea>` : o.o ? `<select id="${id}">${o.o.map(([a, b]) => `<option value="${esc(a)}"${a === v ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>` : `<input id="${id}" type="${o.t || 'text'}" value="${esc(v)}" maxlength="${o.max || 300}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.liste ? ` list="${o.liste}" autocomplete="off"` : ''}>`}`;
const val = (d, id) => d.querySelector('#' + id).value.trim();

/* Envois programmés : la liste est personnelle, l'envoi lui-même est fait par Exchange */
const programmes = () => ((S.suivi.moi || {}).programmes || {}).l || [];
const changeProg = async fn => { S.suivi.moi = S.suivi.moi || {}; S.suivi.moi.programmes = await K.ecrisSuivi(MOI, 'programmes', f => { f.l = fn(f.l || []).slice(0, 100); }); };
const dateH = q => { const d = new Date(q); return long(d) + ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); };
const prochain = j => { const d = new Date(); d.setDate(d.getDate() + (j === 'demain' ? 1 : ((8 - d.getDay()) % 7) || 7)); d.setHours(8, 0, 0, 0); return d; };
const pourChamp = d => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
// Dix minutes après l'heure prévue, on vérifie que l'email est bien parti
async function controleProg() {
  const l = programmes().filter(x => Date.now() - new Date(x.quand) > 6e5); if (!l.length) return; const finis = [], bloques = [];
  for (const x of l) { const b = boite(x.box); if (!b) { finis.push(x.id); continue; } try { if (await K.etatProgramme(b, x.id) === 'attend') bloques.push(x); else finis.push(x.id); } catch (e) { /* revu au prochain lancement */ } }
  if (finis.length) await changeProg(p => p.filter(x => !finis.includes(x.id))).catch(() => {});
  if (bloques.length) { S.bloques = bloques.map(x => x.id); dit(pluriel(bloques.length, 'envoi programmé n\'est pas parti.', 'envois programmés ne sont pas partis.'), { mal: 1, fait: () => voirProg(), nom: 'Voir' }); } rend();
}
function voirProg() {
  const l = programmes().slice().sort((a, b) => a.quand < b.quand ? -1 : 1);
  const d = fenetre(`<h2>Envois programmés</h2>${l.map(x => `<div class="note imp"><b>${esc(x.sujet)}</b><span class="mut">À ${esc(x.a)}<br>${esc(dateH(x.quand))}</span>${(S.bloques || []).includes(x.id) ? tag('Pas parti', 'red') : ''}<span class="wrap"><button type="button" class="b2" data-g="${esc(x.id)}">Annuler et reprendre</button></span></div>`).join('') || '<p class="mut">Aucun envoi programmé.</p>'}<div class="wrap fin"><button type="button" class="b2" data-x>Fermer</button></div>`);
  d.querySelectorAll('[data-g]').forEach(b => { b.onclick = async () => {
    const x = l.find(y => y.id === b.dataset.g), bt = boite(x.box); b.disabled = true;
    try {
      const z = await K.annuleProgramme(bt, x.id); await changeProg(p => p.filter(y => y.id !== x.id)); d.close();
      if (z.parti) { dit('Cet email est déjà parti ou n\'est plus dans Outlook.', { mal: 1 }); rend(); return; }
      dit('Envoi annulé.'); rend(); if (z.copie) reprend({ id: z.copie, box: x.box, sujet: x.sujet }); else redaction({ box: x.box, a: x.a, sujet: x.sujet, texte: x.texte || '' });
    } catch (e) { b.disabled = false; err(d, 'L\'annulation n\'a pas abouti, l\'envoi reste prévu. ' + erreur(e)); }
  }; });
}

/* Facture transmise en un geste */
function formFacture(m) {
  const c = (S.suivi.moi || {}).facture || {}, t = m.f.transmis;
  const d = fenetre(`<h2>Transmettre la facture</h2><p><b>${esc(m.sujet)}</b><br><span class="mut">${esc(m.qui)}, ${court(m.date)}</span></p>${t ? `<div class="avis">Déjà transmise à ${esc(t.a)} le ${court(t.le)}.</div>` : ''}<datalist id="connus2">${S.acces.personnes.filter(p => p.email !== S.moi.email).map(p => `<option value="${esc(p.email)}">${esc(p.nom)}</option>`).join('')}</datalist>${champ('fa', 'À', c.a || '', { liste: 'connus2', max: 200, ph: 'nom@exemple.fr' })}${champ('fx', 'Message', c.t || 'Bonjour,\n\nVoici une facture à traiter.\n\nMerci,', { t: 'texte', n: 5, max: 3000 })}<p class="mut">L'email d'origine et ses pièces jointes sont joints.${m.box === 'moi' ? ' Il sera ensuite classé dans « Finances et contrats ».' : ''} L'adresse et le message sont retenus pour la prochaine fois.</p>${fin2('Transmettre')}`, { ok: async () => {
    const a = val(d, 'fa').toLowerCase(), x = val(d, 'fx'); if (!adresseOk(a)) return err(d, 'Indiquez une adresse email valide.');
    if (c.a !== a || c.t !== x) { S.suivi.moi = S.suivi.moi || {}; S.suivi.moi.facture = await K.ecrisSuivi(MOI, 'facture', f => { f.a = a; f.t = x; }); }
    const sg = sigDe(m.box), cid = 'signature-' + uid() + '@assdca', so = signatures().find(y => y.id === sg), sh = sg === 'moi' ? rendSig(maSig(), 'cid:' + cid) : so ? rendAsso(so, 'cid:' + cid) : '', ig = sg === 'moi' ? imgSig(maSig()) : so ? S.logo : '';
    const e = { mode: 'transferer', ref: m.id, brouillon: null, fichiers: [], a: [a], cc: [], sujet: 'TR : ' + m.sujet, texte: x, image: imageOk(ig) ? { cid, data: ig } : null, html: `<div style="font-family:'Open Sans',Arial,sans-serif;font-size:11pt">${texteHtml(x)}${sh ? '<br><br>' + sh : ''}</div>` };
    differe(async () => {
      try { await K.envoie(boite(m.box), e); } catch (z) { dit('La facture n\'est pas partie. ' + erreur(z), { mal: 1 }); return; }
      await suit(m, f => { f.transmis = { a, le: today() }; f.st = 'traite'; f.urgent = false; f.notes = [...(f.notes || []), { par: S.moi.nom, le: new Date().toISOString(), t: 'Facture transmise à ' + a + '.' }]; }).catch(() => {});
      if (m.box === 'moi' && ['inbox', 'archive', 'autre'].includes(m.dossier) && propose2(m)) await classer([m], () => 'Finances et contrats'); else rend();
      dit(DEMO ? 'Envoi simulé : facture transmise.' : 'Facture transmise à ' + a + '.'); setTimeout(() => litBoite(boite(m.box)), DEMO ? 0 : 2500);
    }, () => formFacture(m));
  } });
}
const propose2 = m => { const d = (S.dossiers.moi || []).find(x => x.haut && x.court === 'Finances et contrats'); return !(m.dossier === 'autre' && d && d.id === m.parent); };

/* Envoi différé : quelques secondes pour se raviser */
let attend = null, envois = 0;
// Application quittée pendant le délai : le message part tout de suite au lieu d'être perdu
document.addEventListener('visibilitychange', () => { if (document.hidden && attend) attend.part(); });
function differe(envoi, annule) {
  if (attend) attend.part();
  let n = CFG.delaiEnvoi == null ? 10 : +CFG.delaiEnvoi; const z = $('#attente');
  const fini = () => { clearInterval(t); attend = null; z.className = ''; z.innerHTML = ''; }, lance = async () => { envois++; try { await envoi(); } finally { envois--; } }, part = () => { fini(); return lance(); };
  if (!n) { lance(); return; }
  z.className = 'on'; z.innerHTML = `<span>Envoi dans <b>${n}</b> secondes</span><button type="button" class="b2" id="ax">Annuler l'envoi</button><button type="button" class="b2" id="am">Envoyer maintenant</button>`;
  const t = setInterval(() => { n--; const b = z.querySelector('b'); if (n <= 0) part(); else if (b) b.textContent = n; }, 1000);
  z.querySelector('#ax').onclick = () => { fini(); annule(); }; z.querySelector('#am').onclick = part;
  attend = { part };
}

/* Écrire un email */
function redaction(o) {
  const bs = boites().filter(b => S.etat[b.id] === 'ok'); if (!bs.length) return dit('Aucune boîte n\'est ouverte pour le moment.', { mal: 1 });
  const e = { mode: o.mode || 'nouveau', ref: o.ref ? o.ref.id : null, brouillon: o.brouillon || null, fichiers: o.fichiers || [], imageFaite: o.imageFaite, cite: o.cite, auto: !!o.auto, autoBox: o.autoBox || '' };
  const box0 = o.box || (S.box !== 'toutes' && boite(S.box) && S.vue === 'messages' ? S.box : 'moi'), fixe = !!(o.ref || (o.brouillon && !o.auto));
  if (o.brouillon && o.ref) e.mode = o.mode;
  const connus = [...new Map([...tous(), ...tous('sentitems')].flatMap(m => m.dossier === 'inbox' ? [m.de] : m.a).filter(x => x.email).map(x => [x.email, x])).values()].slice(0, 300);
  const apres = o.ref && o.ref.box === 'moi' && o.ref.dossier === 'inbox' && e.mode.startsWith('repondre'), prop = apres ? propose(o.ref) : '', DD = apres ? dests() : [];
  const nomA = o.mode && o.mode.startsWith('repondre') ? (o.ref.de.nom || '') : '';
  const d = fenetre(`<h2>${{ nouveau: o.brouillon ? 'Brouillon' : 'Nouvel email', repondre: 'Répondre', repondreTous: 'Répondre à tous', transferer: 'Transférer' }[e.mode]}</h2>${o.actif ? `<div class="avis">${esc(o.actif)} rédige déjà une réponse à ce message.</div>` : ''}${o.valid ? `<div class="avis"><span>${o.valid.a === S.moi.email ? `Préparé par ${esc(o.valid.parNom)}. ${esc(o.valid.note || 'Relisez, corrigez si besoin, puis envoyez.')}` : o.valid.etat === 'revoir' ? `${esc(o.valid.aNom)} demande une correction${o.valid.retour ? ' : ' + esc(o.valid.retour) : '.'}` : `En attente de validation par ${esc(o.valid.aNom)}.`}</span></div>` : ''}
  <datalist id="connus">${connus.map(x => `<option value="${esc(x.email)}">${esc(x.nom)}</option>`).join('')}</datalist>
  ${fixe ? `<p class="mut">Envoyé depuis ${esc((boite(box0) || {}).nom)}</p>` : champ('eb', 'Envoyer depuis', box0, { o: bs.map(b => [b.id, b.nom + (b.adresse ? ' (' + b.adresse + ')' : '')]) })}
  ${champ('ea', 'À', o.a || '', { ph: 'nom@exemple.fr ; autre@exemple.fr', liste: 'connus', max: 4000 })}${champ('ec', 'Copie (facultatif)', o.cc || '', { liste: 'connus', max: 4000 })}${champ('es', 'Objet', o.sujet || '', { max: 250 })}
  ${champ('em', 'Partir d\'un modèle', '', { o: [['', 'Aucun'], ...modeles().map((m, i) => [String(i), m.nom])] })}${champ('et', 'Message', o.texte || '', { t: 'texte', n: 9, max: 100000 })}
  ${champ('eg', 'Signature', o.brouillon && /^(de|from)\s*:/im.test(o.texte || '') ? '' : sigDe(box0), { o: [['', 'Aucune'], ...(maSig() ? [['moi', 'Ma signature']] : []), ...signatures().map(s => [s.id, s.nom])] })}<div class="apercu" id="ep"></div>
  <label for="ef">Pièces jointes, 20 Mo au plus par fichier</label><input id="ef" type="file" multiple><div class="wrap" id="el"></div>${(fixe && e.mode !== 'nouveau') || e.cite ? '<p class="mut">Le message d\'origine est ajouté sous votre texte.</p>' : ''}
  ${apres ? `${champ('er', 'L\'email reçu, après l\'envoi', o.apres ? o.apres.q : prop ? 'classe' : 'laisse', { o: [...(DD.length ? [['classe', 'Classer'], ['attente', 'Classer, mais j\'attends une réponse']] : []), ['laisse', 'Laisser en réception']] })}<div id="erd">${champ('er2', 'Dossier', o.apres ? o.apres.d : prop || DD[0] || '', { o: DD.map(c => [c, c]) })}</div>` : ''}
  ${champ('en', 'Quand', o.quand ? 'choix' : '', { o: [['', 'Maintenant'], ['demain', 'Demain à 8 h'], ['lundi', 'Lundi à 8 h'], ['choix', 'Choisir la date et l\'heure']] })}<input type="datetime-local" id="enh" aria-label="Date et heure de l'envoi" value="${pourChamp(prochain('demain'))}" hidden>${champ('es0', 'Si personne ne répond', o.sansRep || '', { o: [['', 'Ne rien faire'], ['3', 'Me prévenir dans 3 jours'], ['7', 'Me prévenir dans une semaine'], ['14', 'Me prévenir dans deux semaines']] })}
  <p class="mut" id="eauto" role="status"></p><div class="wrap fin"><button type="submit" class="b1" id="ev">Envoyer</button>${o.valid && o.valid.a === S.moi.email ? '<button type="button" class="b2" id="evr">Renvoyer à corriger</button>' : '<button type="button" class="b2" id="efv" hidden>Faire valider</button>'}<button type="button" class="b2" id="eq">Garder en brouillon</button><button type="button" class="b2" data-x>Fermer</button></div>`, {
    large: 1, ecrit: 1,
    sortie: async () => { if (modifie() && !await demandeOui('Fermer sans garder ?', 'Ce que vous avez écrit sera perdu.', 'Ne pas garder')) return; libere(); d.close(); jette(); },
    ok: async () => {
      const x = lire(), mauvais = [...x.a, ...x.cc].filter(a => !adresseOk(a));
      if (!x.a.length) return err(d, 'Indiquez au moins un destinataire.');
      if (mauvais.length) return err(d, 'Adresse à corriger : ' + mauvais.join(', '));
      if (!x.sujet) return err(d, 'Indiquez un objet.');
      if (!x.texte && e.mode !== 'transferer') return err(d, 'Écrivez votre message.');
      const qd = val(d, 'en'), quand = !qd ? null : qd === 'choix' ? new Date(val(d, 'enh')) : prochain(qd);
      if (quand && (isNaN(quand) || quand - Date.now() < 3e5)) return err(d, 'Choisissez une heure dans plus de cinq minutes.'); if (quand && quand - Date.now() > 366 * 864e5) return err(d, 'Choisissez une date dans l\'année.');
      const alertes = controle(x);
      if (alertes.length) { const q = await avertit(alertes, quand ? 'Programmer quand même' : 'Envoyer quand même'); if (q && q.de) { ['ea', 'ec'].forEach(i => { const z = d.querySelector('#' + i); const p = z.value.toLowerCase().indexOf(q.de.toLowerCase()); if (p >= 0) z.value = z.value.slice(0, p) + q.a + z.value.slice(p + q.de.length); }); d.querySelector('#ea').focus(); } if (q !== true) return false; }
      if (!await demandeOui(quand ? 'Programmer cet envoi ?' : 'Envoyer ce message ?', `${quand ? 'Départ ' + dateH(quand) + '. ' : ''}À ${[...x.a, ...x.cc].join(', ')}, depuis ${x.b.nom}${x.b.adresse ? ' (' + x.b.adresse + ')' : ''}.${e.fichiers.length ? ' ' + pluriel(e.fichiers.length, 'pièce jointe', 'pièces jointes') + '.' : ''}`, quand ? 'Programmer' : 'Envoyer')) return false;
      const reprendre = msg => redaction(Object.assign({}, o, { brouillon: e.brouillon || null, mode: e.mode, box: x.b.id, a: val0.a, cc: val0.cc, sujet: x.sujet, texte: x.texte, fichiers: fs, sig: val0.sig, apres: val0.apres, erreur: msg, imageFaite: e.imageFaite, cite: e.cite, dejaPj: o.dejaPj || e.pjPosee, auto: e.auto, autoBox: e.autoBox, valid: o.valid, sansRep: val(d, 'es0'), cid }));
      const val0 = { a: val(d, 'ea'), cc: val(d, 'ec'), sig: val(d, 'eg'), apres: apres ? { q: val(d, 'er'), d: val(d, 'er2') } : null }, fs = e.fichiers.slice();
      await arrete(x.b.id); Object.assign(e, x);
      const jr = +val(d, 'es0'); e.suivre = !!jr;
      const suite = async mot => {
        if (jr && e.conv) { const env = (quand || new Date()).toISOString(), p = connus.find(y => y.email.toLowerCase() === x.a[0].toLowerCase()); await BU.attendre({ qui: (p && p.nom) || x.a[0], email: x.a[0].toLowerCase(), quoi: x.sujet.slice(0, 300), avant: addDays(env.slice(0, 10), jr), conv: e.conv, box: x.b.id, env }).catch(() => dit(mot + ', mais le rappel n\'a pas pu être noté.', { mal: 1 })); }
        if (o.valid) { await changeV(o.valid, { etat: o.valid.par === S.moi.email ? 'clos' : 'envoye', aNom: S.moi.nom }).catch(() => {}); if (o.valid.ref) { const b = x.b; S.suivi[b.id][o.valid.ref] = await K.ecrisSuivi(b, o.valid.ref, f => { f.st = 'traite'; f.urgent = false; delete f.rep; }).catch(() => (S.suivi[b.id] || {})[o.valid.ref]); } }
        if (o.ref && e.mode.startsWith('repondre')) await suit(o.ref, f => { f.st = 'traite'; f.urgent = false; delete f.rep; }).catch(() => dit(mot + ', mais son suivi n\'a pas pu être mis à jour.', { mal: 1 }));
        rend(); if (val0.apres && val0.apres.q !== 'laisse') await classer([o.ref], () => val0.apres.d, { attente: val0.apres.q === 'attente' }).catch(z => dit(mot + ', mais l\'email reçu n\'a pas pu être classé. ' + erreur(z), { mal: 1 }));
      };
      if (quand) {
        const id = await K.programme(x.b, e, quand.toISOString());
        await changeProg(l => [{ id, box: x.b.id, a: x.a.join(' ; ').slice(0, 300), sujet: x.sujet, quand: quand.toISOString(), texte: x.texte.slice(0, 8000) }, ...l]).catch(() => dit('Envoi programmé, mais il n\'apparaîtra pas dans la liste. Vous le trouverez dans Outlook.', { mal: 1 }));
        await suite('Envoi programmé'); dit('Envoi programmé, ' + dateH(quand) + '.', { fait: () => voirProg(), nom: 'Voir' }); return true;
      }
      differe(async () => {
        try { await K.envoie(x.b, e); } catch (z) { fs.splice(0, fs.length, ...e.fichiers); reprendre('Le message n\'est pas parti. ' + erreur(z)); return; }
        dit(DEMO ? 'Envoi simulé : aucun email n\'est parti.' : 'Message envoyé.'); setTimeout(() => litBoite(x.b), DEMO ? 0 : 2500); await suite('Message envoyé');
      }, () => reprendre());
    }
  });
  const en = d.querySelector('#en'), enV = () => { d.querySelector('#enh').hidden = en.value !== 'choix'; d.querySelector('#ev').textContent = en.value ? 'Programmer' : 'Envoyer'; }; en.onchange = enV; enV();
  const er = d.querySelector('#er'), erV = () => { if (er) d.querySelector('#erd').hidden = er.value === 'laisse'; }; if (er) er.onchange = erV; erV();
  const adr = connus.map(x => x.email.toLowerCase()).concat(S.acces.personnes.map(p => p.email));
  const controle = x => [
    ...[...x.a, ...x.cc].map(a => [a, window.CONTROLE.adresse(a, adr)]).filter(y => y[1]).map(([a, c]) => ({ t: `« ${a} » : vouliez-vous écrire « ${c} » ?`, de: a, a: c })),
    ...(window.CONTROLE.sansPiece(x.sujet + '\n' + x.texte.split(/\n(?:De|From)\s*:/)[0]) && !e.fichiers.length && !o.dejaPj && !e.pjPosee && e.mode !== 'transferer' ? [{ t: 'Vous parlez d\'une pièce jointe, mais il n\'y en a pas.' }] : []),
    ...(window.CONTROLE.aCompleter(x.texte) ? [{ t: `Un passage semble à compléter : « ${window.CONTROLE.aCompleter(x.texte)} ».` }] : [])
  ];
  const t0 = val(d, 'et');
  const cid = o.cid || 'signature-' + uid() + '@assdca', sigHtml = src => { const v = val(d, 'eg'), s = signatures().find(x => x.id === v); return v === 'moi' ? rendSig(maSig(), src) : s ? rendAsso(s, src) : ''; };
  const apercu = () => { d.querySelector('#ep').innerHTML = sigHtml(); };
  if (o.sig != null) d.querySelector('#eg').value = o.sig;
  apercu(); d.querySelector('#eg').onchange = apercu;
  // Un brouillon est gardé sans signature : elle est ajoutée à l'envoi, une seule fois
  const lire = brouillon => { const b = boite(fixe ? box0 : val(d, 'eb')), corps = d.querySelector('#et').value.replace(/\s+$/, ''), sg = brouillon ? '' : sigHtml('cid:' + cid), ig = brouillon || !val(d, 'eg') ? '' : val(d, 'eg') === 'moi' ? imgSig(maSig()) : S.logo; return { image: imageOk(ig) ? { cid, data: ig } : null, b, a: adresses(val(d, 'ea')), cc: adresses(val(d, 'ec')), sujet: val(d, 'es'), texte: corps, html: `<div style="font-family:'Open Sans',Arial,sans-serif;font-size:11pt">${texteHtml(corps)}${sg ? '<br><br>' + sg : ''}</div>` }; };
  const modifie = () => val(d, 'et') !== t0 || e.fichiers.length || (!fixe && (val(d, 'ea') || val(d, 'es')));
  const libere = () => { if (o.ref && e.mode.startsWith('repondre') && o.ref.box !== 'moi') suit(o.ref, f => { if (f.rep && f.rep.email === S.moi.email) delete f.rep; }).then(rend).catch(() => {}); };
  const garderB = async () => { const x = lire(true); if (x.a.concat(x.cc).some(a => !adresseOk(a))) return err(d, 'Corrigez les adresses avant de garder le brouillon.'); await arrete(x.b.id); await K.brouillon(x.b, Object.assign(e, x)); libere(); d.close(); dit('Gardé dans « Brouillons »' + (x.b.id === 'moi' ? '.' : ', visible par l\'équipe de la boîte.')); await litDossier('drafts'); };
  // Pendant l'écriture : le texte est gardé en brouillon toutes les 30 secondes, et dès que l'on quitte l'application
  const cleB = () => JSON.stringify(['ea', 'ec', 'es', 'et'].map(i => val(d, i)).concat(fixe ? box0 : val(d, 'eb'))), dernier = { c: cleB(), n: 0 }, premier = lire(true); let enreg = null, stop = false;
  // Le brouillon automatique suit la boîte choisie
  const cale = async box => { if (e.auto && e.brouillon && e.autoBox !== box) { const b = boite(e.autoBox), id = e.brouillon; e.brouillon = null; e.imageFaite = null; await K.oteBrouillon(b, id).catch(() => {}); } };
  const auto = () => {
    if (stop || enreg || !d.isConnected || !modifie() || cleB() === dernier.c) return enreg; const x = lire(true), c = cleB(); if (!x.texte && !x.sujet) return null;
    enreg = (async () => {
      const neuf = !e.brouillon || e.auto; await cale(x.b.id); const z2 = Object.assign({}, e, x, { a: x.a.filter(adresseOk), cc: x.cc.filter(adresseOk), fichiers: [], image: null, suivre: false });
      try { await K.brouillon(x.b, z2); dernier.c = c; dernier.n++; const p = d.querySelector('#eauto'); if (p) p.textContent = `Gardé en brouillon à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.${e.fichiers.length ? ' Les pièces jointes seront ajoutées à l\'envoi.' : ''}`; }
      catch (y) { const p = d.querySelector('#eauto'); if (p) p.textContent = 'Le brouillon n\'a pas pu être gardé pour l\'instant.'; }
      if (z2.brouillon) { e.brouillon = z2.brouillon; if (z2.cite) e.cite = z2.cite; if (neuf) { e.auto = true; e.autoBox = x.b.id; } }
    })().finally(() => { enreg = null; });
    return enreg;
  };
  const arrete = async box => { while (enreg) await enreg; await cale(box); };
  // Abandon : le brouillon automatique est retiré, un brouillon plus ancien retrouve son texte
  const jette = async () => { stop = true; while (enreg) await enreg; try { if (e.auto && e.brouillon) await K.oteBrouillon(boite(e.autoBox), e.brouillon); else if (dernier.n) await K.brouillon(premier.b, Object.assign({}, e, premier, { fichiers: [], image: null })); } catch (y) { dit('Une copie de ce texte reste dans « Brouillons ».', { mal: 1 }); } if (S.filtre === 'drafts') { await litDossier('drafts'); rend(); } };
  const horlogeB = setInterval(auto, (CFG.delaiBrouillon || 30) * 1000), quitte = () => { if (document.hidden) auto(); }; document.addEventListener('visibilitychange', quitte);
  d.addEventListener('close', () => { clearInterval(horlogeB); document.removeEventListener('visibilitychange', quitte); });
  d._garder = async () => { while (enreg) await enreg; await auto(); };
  // Validation par un collègue
  const efv = d.querySelector('#efv'), boxE = () => fixe ? box0 : val(d, 'eb'), efvV = () => { if (efv) efv.hidden = boxE() === 'moi' || !relecteurs(boxE()).length; }; efvV(); if (!fixe) d.querySelector('#eb').addEventListener('change', efvV);
  const gardeV = async v => { const x = lire(true); await arrete(x.b.id); const id = await K.brouillon(x.b, Object.assign(e, x)); await changeV({ box: x.b.id, id }, v(x)); libere(); d.close(); await litDossier('drafts'); rend(); };
  if (efv) efv.onclick = () => { const x = lire(true); if (!x.a.length || !x.sujet || !x.texte) return err(d, 'Indiquez le destinataire, l\'objet et le message avant de faire valider.'); if ([...x.a, ...x.cc].some(a => !adresseOk(a))) return err(d, 'Corrigez les adresses avant de faire valider.'); demandeValid(boxE(), async w => { await gardeV(y => Object.assign({ etat: 'demande', par: S.moi.email, parNom: S.moi.nom, sujet: y.sujet, le: new Date().toISOString(), retour: '', ref: (o.valid || {}).ref || (o.ref && e.mode.startsWith('repondre') ? o.ref.cle : '') }, w)); dit('Envoyé à ' + w.aNom + ' pour validation.'); }); };
  const evr = d.querySelector('#evr'); if (evr) evr.onclick = () => { const z = fenetre(`<h2>Renvoyer à corriger</h2>${champ('vr', 'Ce qu\'il faut revoir', '', { t: 'texte', n: 4, max: 600 })}${caseAvis('vv')}${fin2('Renvoyer')}`, { ok: async () => { const t = val(z, 'vr'), av = veutAvis(z, 'vv'); if (!t) return err(z, 'Dites ce qu\'il faut revoir.'); const g = window.GUARD.checkString(t); if (g) return err(z, 'Note refusée par la sécurité : ' + g + '.'); await gardeV(() => ({ etat: 'revoir', retour: t })); dit('Renvoyé à ' + o.valid.parNom + '.'); if (av) await avise(o.valid.par, 'Email à corriger', [`L'email « ${o.valid.sujet} » est à corriger avant l'envoi.`, t]); } }); };
  d.querySelector('#eq').onclick = async ev => { ev.target.disabled = true; try { await garderB(); } catch (x) { err(d, erreur(x)); } ev.target.disabled = false; rend(); };
  const FORMULE = /\n+\s*(bien )?(cordialement|à vous),?\s*$/i;
  const prenom = t => (val(d, 'eg') === 'moi' && /cordialement|bien à vous|salutations/i.test(maSig().formule || maSig().avant) ? t.replace(FORMULE, '') : t).replace(/ ?\{nom\}/g, nomA ? ' ' + nomA : '').replace(/\{moi\}/g, S.moi.nom);
  d.querySelector('#em').onchange = async ev => { const m = modeles()[ev.target.value]; if (!m) return; const z = d.querySelector('#et'); if (z.value.trim() && z.value !== d._mod && !await demandeOui('Remplacer votre texte ?', 'Le modèle prendra la place de ce que vous avez écrit.', 'Remplacer')) { ev.target.value = ''; return; } z.value = d._mod = prenom(m.texte); };
  if (!fixe) d.querySelector('#eb').onchange = ev => { d.querySelector('#eg').value = sigDe(ev.target.value); apercu(); };
  const fich = () => { d.querySelector('#el').innerHTML = e.fichiers.map((f, i) => `<button type="button" class="chip" data-i="${i}" aria-label="Retirer ${esc(f.name)}">${esc(f.name)}, ${taille(f.size)} : retirer</button>`).join(''); };
  fich(); if (o.erreur) err(d, o.erreur);
  d.querySelector('#ef').onchange = ev => { const g = [...ev.target.files].filter(f => f.size > 20e6); e.fichiers.push(...[...ev.target.files].filter(f => f.size <= 20e6)); ev.target.value = ''; fich(); if (g.length) err(d, `« ${g[0].name} » dépasse 20 Mo. Déposez-le dans SharePoint et envoyez le lien.`); };
  d.querySelector('#el').onclick = ev => { const b = ev.target.closest('[data-i]'); if (b) { e.fichiers.splice(+b.dataset.i, 1); fich(); } };
  d.querySelector(o.a ? '#et' : '#ea').focus();
}
function repond(mode) {
  const m = courant(), c = S.corps[S.sel]; if (!m || !c) return;
  const pre = mode === 'transferer' ? 'Tr : ' : 'Re : ', sujet = /^(re|tr|fw|fwd)\s*:/i.test(m.sujet) && mode !== 'transferer' ? m.sujet : pre + m.sujet;
  const envoye = m.dossier === 'sentitems', mien = [S.moi.email, (boite(m.box) || {}).adresse].filter(Boolean).map(x => x.toLowerCase());
  const a = mode === 'transferer' ? [] : envoye ? m.a.map(x => x.email) : [m.de.email], autres = mode === 'repondreTous' ? [...c.a, ...c.cc].map(x => x.email).filter(x => !mien.includes(x) && !a.includes(x)) : [];
  redaction({ mode, ref: m, box: m.box, a: a.join(' ; '), cc: autres.join(' ; '), sujet, actif: m.actif });
  if (mode !== 'transferer' && m.box !== 'moi' && !m.actif) suit(m, f => { f.rep = { nom: S.moi.nom, email: S.moi.email, le: new Date().toISOString() }; }).catch(() => {});
}
const enTexte = h => { const d = new DOMParser().parseFromString(h.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|tr|li)>/gi, '$&\n'), 'text/html'); d.querySelectorAll('style,script,head').forEach(n => n.remove()); return d.body.textContent.replace(/\n{3,}/g, '\n\n').trim(); };
// Sépare ce que la personne a écrit de l'email d'origine, gardé tel quel dessous
function separe(html) {
  const d = new DOMParser().parseFromString(html, 'text/html'), rep = d.querySelector('[id$="espace-cite"]'), out = d.querySelector('[id$="divRplyFwdMsg"]'), ici = /Open Sans/i.test(((d.body.firstElementChild || {}).getAttribute ? d.body.firstElementChild.getAttribute('style') : '') || '');
  const n = rep || (out && out.previousElementSibling && out.previousElementSibling.tagName === 'HR' ? out.previousElementSibling : out) || d.querySelector('[id$="appendonsend"]'); if (!n) return { texte: enTexte(html), espace: ici };
  const g = d.createRange(); g.setStart(d.body, 0); g.setEndBefore(n); const w = d.createElement('div'); w.append(g.extractContents()); if (rep) rep.remove();
  return { texte: enTexte(w.innerHTML), cite: d.documentElement.outerHTML, espace: !!rep || ici };
}
async function reprend(m, plus = {}) {
  try { const c = await K.ouvre(boite(m.box), m.id), p = c.texte != null ? { texte: c.texte } : separe(c.html);
    redaction({ brouillon: m.id, dejaPj: (c.pjs || []).length, box: m.box, a: c.a.map(x => x.email).join(' ; '), cc: c.cc.map(x => x.email).join(' ; '), sujet: m.sujet === '(sans objet)' ? '' : m.sujet, texte: p.texte, cite: p.cite, ...(p.cite && !p.espace ? { sig: '' } : {}), ...plus }); }
  catch (e) { if (plus.valid && e.code === 404) { await changeV(plus.valid, { etat: 'clos' }).catch(() => {}); rend(); return dit('Ce brouillon n\'existe plus : il a été envoyé ou supprimé dans Outlook.', { mal: 1 }); } dit(erreur(e), { mal: 1 }); }
}

/* Rendez-vous */
function formRdv(m) {
  const ex = m && m.dossier !== 'sentitems' ? m.de.email : '';
  const d = fenetre(`<h2>Nouveau rendez-vous</h2>${champ('vt', 'Titre', m ? m.sujet : '')}${champ('vd', 'Date', addDays(today(), 1), { t: 'date' })}${champ('vh', 'Heure', '10:00', { t: 'time' })}${champ('vu', 'Durée', '60', { o: [['30', '30 minutes'], ['60', '1 heure'], ['90', '1 h 30'], ['120', '2 heures'], ['240', 'Demi-journée']] })}${champ('vl', 'Lieu (facultatif)')}${ex ? `<label class="case"><input type="checkbox" id="vi">Inviter ${esc(ex)}</label><p class="mut">Si vous cochez, Outlook lui envoie une invitation.</p>` : ''}${fin2('Ajouter à mon agenda')}`, { ok: async () => {
    const titre = val(d, 'vt'), j = val(d, 'vd'), h = val(d, 'vh'); if (!titre || !j || !h) return err(d, 'Indiquez un titre, une date et une heure.');
    const f = new Date(j + 'T' + h); f.setMinutes(f.getMinutes() + +val(d, 'vu')); const z = n => String(n).padStart(2, '0'), inv = ex && d.querySelector('#vi').checked;
    if (inv && !await demandeOui('Envoyer l\'invitation ?', `${ex} recevra une invitation pour « ${titre} », le ${court(j)} à ${h}.`, 'Envoyer l\'invitation')) return false;
    await K.rendezvous({ titre, de: j + 'T' + h, a: `${window.O.isoDay(f)}T${z(f.getHours())}:${z(f.getMinutes())}`, lieu: val(d, 'vl'), invites: inv ? [ex] : [] }); dit(DEMO && inv ? 'Rendez-vous ajouté (invitation simulée).' : 'Rendez-vous ajouté à votre agenda.'); await litAgenda();
  } });
}
/* Confier un email d'une boîte partagée */
function formConfie(m) {
  const g = S.acces.personnes.filter(p => (p.acces === 'admin' || (p.boites || []).includes(m.box)) && p.email !== S.moi.email); if (!g.length) return dit('Personne d\'autre n\'a accès à cette boîte.', { mal: 1 });
  const d = fenetre(`<h2>Confier à un collègue</h2><p class="mut">${esc(m.sujet)}</p>${champ('fp', 'À qui', m.f.resp && m.f.resp !== S.moi.email ? m.f.resp : g[0].email, { o: g.map(p => [p.email, p.nom]) })}${champ('fc', 'Consigne', '', { t: 'texte', n: 3, max: 1000 })}${champ('fd', 'À faire avant le', addDays(today(), 3), { t: 'date' })}<p class="mut">Il le verra dans sa journée en ouvrant l'Espace. Vous serez prévenu ici quand ce sera traité.</p>${caseAvis('fv')}${fin2('Confier')}`, { ok: async () => {
    const a = val(d, 'fp'), c = val(d, 'fc'), gd = window.GUARD.checkString(c); if (gd) return err(d, 'Consigne refusée par la sécurité : ' + gd + '.');
    await suit(m, f => { f.resp = a; if (!f.st || f.st === 'traite') f.st = 'atraiter'; f.conf = { par: S.moi.email, nom: S.moi.nom, a, c, avant: val(d, 'fd'), le: today() }; }); dit('Email confié à ' + nomDe(a) + '.'); if (veutAvis(d, 'fv')) await avise(a, 'Email confié : ' + m.sujet, [`Je vous confie l'email « ${m.sujet} », reçu dans ${(boite(m.box) || {}).nom}.`, c && 'Consigne : ' + c, val(d, 'fd') && 'À faire avant le ' + court(val(d, 'fd')) + '.']);
  } });
}

/* Tâche et publication */
function formTache(k, m, o = {}) {
  const ps = S.proj || []; if (!ps.length) return dit('Aucun projet ne vous est ouvert.', { mal: 1 });
  const pr = projet(k) || (m && projet(m.f.proj)) || ps[0];
  const gens2 = p => { const ids = new Set([p.data.piloteId, ...(p.data.equipe || []).map(e => e.personId), S.projMoi].filter(Boolean)); return [['', 'Non attribuée'], ...(S.ann.personnes || []).filter(x => ids.has(x.id)).map(x => [x.id, x.nom])]; };
  const d = fenetre(`<h2>Nouvelle tâche</h2>${champ('tt', 'Titre', m ? m.sujet : o.titre || '')}${m && m.box === 'moi' ? '<p class="mut">Le titre sera visible par l\'équipe du projet. Votre email, lui, reste visible par vous seul.</p>' : ''}${champ('tp', 'Projet', pr.key, { o: ps.map(p => [p.key, p.data.nom]) })}${champ('tr', 'Responsable', S.projMoi, { o: gens2(pr) })}${champ('td', 'Échéance', addDays(today(), 7), { t: 'date' })}${champ('tn', 'Note (facultatif)', o.note || '', { t: 'texte', n: 3 })}${fin2('Créer la tâche')}`, {
    ok: async () => {
      const titre = val(d, 'tt'), key = val(d, 'tp'); if (!titre) return err(d, 'Donnez un titre.');
      await changeProjet(key, x => { x.taches.push(Object.assign({ id: uid(), creeLe: today(), termineLe: '', titre, lotId: '', respId: val(d, 'tr'), debut: '', duree: 0, apres: '', echeance: val(d, 'td'), statut: 'afaire', checklist: [], bloque: '', note: val(d, 'tn') }, m ? { mail: { box: m.box, cle: m.cle } } : {})); }, `a ajouté la tâche « ${titre} »`);
      if (m) await suit(m, f => { if (!f.proj) f.proj = key; });
      if (o.ap) await o.ap(key, titre, val(d, 'tr') ? nomProj(val(d, 'tr')) : '');
      dit('Tâche créée dans « ' + projet(key).data.nom + ' ».');
    }
  });
  d.querySelector('#tp').onchange = ev => { d.querySelector('#tr').innerHTML = gens2(projet(ev.target.value)).map(([a, b]) => `<option value="${esc(a)}"${a === S.projMoi ? ' selected' : ''}>${esc(b)}</option>`).join(''); };
}
const cases = (sel) => `<fieldset><legend>Où publier</legend><div class="wrap">${Object.entries(CANAUX).map(([k, n]) => `<label class="case"><input type="checkbox" name="canal" value="${k}"${sel.includes(k) ? ' checked' : ''}>${n}</label>`).join('')}</div></fieldset>`;
const coches = d => [...d.querySelectorAll('[name=canal]:checked')].map(x => x.value);
function formPub(m) {
  const mq = S.com.reglages.marques, m0 = m && m.box !== 'moi' && mq.some(x => x.id === (boite(m.box) || {}).signature) ? boite(m.box).signature : mq[0].id;
  const d = fenetre(`<h2>Nouvelle publication</h2>${champ('pt', 'Titre interne', m ? m.sujet : '')}${champ('pm', 'Marque', m0, { o: mq.map(x => [x.id, x.nom]) })}${champ('pd', 'Date de diffusion', addDays(today(), 7), { t: 'date' })}${champ('ph', 'Heure', '10:00', { t: 'time' })}${cases(['facebook'])}${champ('px', 'Texte', '', { t: 'texte', n: 6 })}${m ? '<p class="mut">Le contenu de l\'email n\'est pas recopié : il peut contenir des données personnelles.</p>' : ''}${fin2('Créer en rédaction')}`, {
    ok: async () => {
      const titre = val(d, 'pt'), cx = coches(d); if (!titre) return err(d, 'Donnez un titre.'); if (!cx.length) return err(d, 'Choisissez au moins un canal.');
      await changeCom(x => { x.publications.push(Object.assign({ id: uid(), titre, marque: val(d, 'pm'), statut: 'redac', canaux: cx, cibles: [], date: val(d, 'pd'), heure: val(d, 'ph'), redacteur: S.comMoi.id, campagne: '', theme: '', textes: Object.fromEntries(cx.map(k => [k, val(d, 'px')])), medias: [], checklist: {}, comments: [], creeLe: today(), creePar: S.moi.nom }, m ? { mail: { box: m.box, cle: m.cle }, projet: m.f.proj || '' } : {})); }, `a créé la publication « ${titre} »`);
      if (m) await suit(m, () => {}); dit('Publication créée, en rédaction.');
    }
  });
}
function fichePub(id) {
  const p = S.com && S.com.publications.find(x => x.id === id); if (!p) return;
  const ed = redige() && ['idee', 'redac', 'revoir'].includes(p.statut), ap = peutApprouver(p), dernier = (p.comments || []).slice(-1)[0], lien = CFG.comUrl + '#/publication/' + encodeURIComponent(p.id), multi = new Set((p.canaux || []).map(k => (p.textes || {})[k] || '')).size > 1;
  const reste = p.statut === 'valid' ? approbs(p).filter(x => !dejaA(p).includes(x)).map(x => (S.com.personnes.find(y => y.id === x) || {}).nom).join(', ') || 'le service communication' : '';
  const enreg = async d => { const cx = coches(d); if (!val(d, 'pt')) throw { msg: 'Donnez un titre.' }; if (!cx.length) throw { msg: 'Choisissez au moins un canal.' }; await changePub(id, x => { x.titre = val(d, 'pt'); x.date = val(d, 'pd'); x.heure = val(d, 'ph'); x.canaux = cx; if ((p.canaux || []).join() !== cx.join()) x.cibles = []; if (!multi) x.textes = Object.assign({}, x.textes, Object.fromEntries(cx.map(k => [k, val(d, 'px')]))); }, `a modifié la publication « ${p.titre} »`); };
  const d = fenetre(`<div class="wrap">${tag(marque(p.marque).nom, 'blu')}${tag(PST[p.statut], 'gry')}</div><h2>${esc(p.titre)}</h2>${p.statut === 'revoir' && dernier ? `<div class="avis">${esc(dernier.par)} : ${esc(dernier.t)}</div>` : ''}
  ${ed ? `${champ('pt', 'Titre interne', p.titre)}${champ('pd', 'Date de diffusion', p.date || '', { t: 'date' })}${champ('ph', 'Heure', p.heure || '', { t: 'time' })}${cases(p.canaux || [])}${multi ? '<p class="mut">Cette publication a un texte différent par canal : modifiez les textes dans Communication.</p>' : champ('px', 'Texte', texteDe(p), { t: 'texte', n: 7 })}` : `<p class="mut">${court(p.date)}${p.heure ? ' à ' + esc(p.heure) : ''} · ${esc((p.canaux || []).map(k => CANAUX[k] || k).join(', '))}</p>${(multi ? p.canaux : (p.canaux || []).slice(0, 1)).map(k => `${multi ? `<b>${CANAUX[k] || k}</b>` : ''}<p class="note">${texteHtml((p.textes || {})[k] || 'Aucun texte.')}</p>`).join('')}`}
  ${reste ? `<p class="mut">En attente de : ${esc(reste)}.</p>` : ''}${ap && (p.canaux || []).includes('facebook') ? '<p class="mut">L\'approbation ici ne programme pas le post sur Facebook. Pour le faire en même temps, approuvez dans Communication.</p>' : ''}
  <div class="wrap fin">${ed ? '<button type="submit" class="b1">Enregistrer</button><button type="button" class="b2" id="ps">Demander l\'approbation</button>' : ''}${ap ? '<button type="submit" class="b1">Approuver</button><button type="button" class="b3" id="pr">Renvoyer à corriger</button>' : ''}<a class="b2" href="${esc(lien)}" target="_blank" rel="noopener">Ouvrir dans Communication</a>${p.mail && boite(p.mail.box) && (S.suivi[p.mail.box] || {})[p.mail.cle] ? '<button type="button" class="b2" id="po">Email d\'origine</button>' : ''}<button type="button" class="b2" data-x>Fermer</button></div>`, {
    ok: async () => {
      if (ed) { await enreg(d); dit('Publication enregistrée.'); return; }
      if (ap) { const q = S.com.publications.find(x => x.id === id), a = approbs(q), faits = [...dejaA(q), S.comMoi.id], fini = !a.length || (marque(q.marque).regle === 'tous' ? a.every(x => faits.includes(x)) : a.some(x => faits.includes(x)));
        await changePub(id, x => { if (x.statut !== 'valid') throw { msg: 'Cette publication n\'est plus en attente d\'approbation.' }; (x.approbations = x.approbations || []).push({ par: S.comMoi.id, nom: S.moi.nom, le: today() }); if (fini) { x.statut = 'prog'; x.validePar = S.moi.nom; x.valideLe = today(); } }, `a approuvé « ${p.titre} »`); dit(fini ? 'Publication approuvée.' : 'Approbation enregistrée. Il manque encore une approbation.'); }
    }
  });
  const sur = (s, fn) => { const b = d.querySelector(s); if (b) b.onclick = async () => { b.disabled = true; try { await fn(); } catch (e) { err(d, erreur(e)); } b.disabled = false; rend(); }; };
  sur('#ps', async () => { if (!multi && !val(d, 'px')) throw { msg: 'Rédigez le texte avant de demander l\'approbation.' }; await enreg(d); await changePub(id, x => { x.statut = 'valid'; x.soumisLe = today(); x.approbations = []; }, `a soumis « ${p.titre} » à validation`); d.close(); dit('Approbation demandée.'); });
  sur('#pr', async () => { const e = fenetre(`<h2>Renvoyer à corriger</h2>${champ('rt', 'Ce qu\'il faut revoir', '', { t: 'texte', n: 4 })}${fin2('Renvoyer')}`, { ok: async () => { const t = val(e, 'rt'); if (!t) return err(e, 'Expliquez ce qu\'il faut revoir.'); await changePub(id, x => { x.statut = 'revoir'; x.approbations = []; (x.comments = x.comments || []).push({ par: S.moi.nom, q: new Date().toISOString(), t: 'À revoir : ' + t }); }, `a renvoyé « ${p.titre} » à corriger`); e.close(); d.close(); dit('Publication renvoyée.'); } }); });
  sur('#po', () => ouvreCle(p.mail.box, p.mail.cle));
}

/* ---------- Actions ---------- */
const BU = window.BUREAU({ autres: q => PI.cherche(q), sauve: m => sauve(m), valids: () => valids(), S, K, CFG, DEMO, MOI, ic, tag, chips, dit, erreur, garde, fais, rend, va: (v, a) => va(v, a), fenetre, champ, val, err, fin2, demandeOui, admin, boites, tous, anciens, decore, cleBox, suit, nomDe, fin, peutApprouver, approbs, PST, redaction, formTache, litAgenda, ouvreMessage, ferme });
const CO = window.CONSEIL({ S, K, DEMO, ic, tag, dit, erreur, garde, fais, rend, va: (v, a) => va(v, a), fenetre, champ, val, err, fin2, demandeOui, admin, redaction: o => redaction(o), litGens: async () => { if (S.etatU !== 'lit') await litAnnuaire(); }, gens: () => { const h = new Set([...masques(), ...S.acces.boites.map(b => b.adresse)]), p = S.acces.personnes; return [...(S.annu || []).filter(x => !h.has(x.email) || p.some(y => y.email === x.email)), ...p.filter(x => !(S.annu || []).some(y => y.email === x.email))]; }, acces: e => A.omod('conseil', { dataset: { e } }) });
const CT = window.CONTRIB({ S, K, DEMO, ic, tag, dit, erreur, fais, rend, va: (v, a) => va(v, a), fenetre, champ, val, err, fin2, demandeOui, admin, changeAcces: (...a) => changeAcces(...a), poseAcces: (...a) => poseAcces(...a), previens: (...a) => previens(...a), litGens: async () => { if (S.etatU !== 'lit' && !S.annu) await litAnnuaire(); }, gens: () => { const h = new Set([...masques(), ...S.acces.boites.map(b => b.adresse)]); return (S.annu || []).filter(x => !h.has(x.email)); } });
const PI = window.PILOTAGE({ CFG, S, K, ic, tag, dit, erreur, garde, fais, rend, va: (v, a) => va(v, a), fenetre, champ, val, err, fin2, demandeOui, admin, nomDe, avise, caseAvis, veutAvis, sauve: m => sauve(m), noteDecision: (...a) => BU.noteDecision(...a), dateConseil: d => CO.dateAssemblee(d) });
const va = (v, a) => { location.hash = v + (a ? '-' + a : ''); };
function route() { const h = decodeURIComponent(location.hash.slice(1)), i = h.indexOf('-'); S.vue = (i < 0 ? h : h.slice(0, i)) || 'jour'; S.arg = i < 0 ? '' : h.slice(i + 1); if (S.vue !== 'messages') { S.op = false; S.liens = false; } }
window.addEventListener('hashchange', () => { S.pop = ''; S.multi = null; S.ouvert = null; route(); rend(); BU.arrive(); });
async function litDossier(d, bf) { await Promise.all(boites().filter(b => S.etat[b.id] === 'ok' && (!bf || b.id === bf)).map(async b => { try { const r = await K.liste(b, d); S.listes[b.id][d] = r.items; S.suites[b.id][d] = r.suite; } catch (e) { S.listes[b.id][d] = []; } })); rend(); }
const suisCour = fn => { const m = courant(); return m && fais(() => suit(m, fn)); };
async function deplace(vers2, texte, retour) {
  const m = courant(), b = boite(m.box); if (!m) return;
  const ok = await fais(async () => { await K.range(b, m.id, vers2); for (const l of Object.values(S.listes[m.box])) { const i = l.findIndex(x => x.cle === m.cle); if (i >= 0) l.splice(i, 1); } if (S.trouve) S.trouve = S.trouve.filter(x => cleBox(x) !== cleBox(m)); if (vers2 === 'archive') { S.listes[m.box].archive = [Object.assign(clone(m), { dossier: 'archive' }), ...(S.listes[m.box].archive || [])]; if ((S.suivi[m.box] || {})[m.cle]) await suit(m, f => { if (!f.st || f.st === 'atraiter') f.st = 'traite'; }); } S.sel = null; S.op = false; });
  if (ok) dit(texte, { fait: () => fais(async () => { await K.range(b, m.id, retour); await litBoite(b); }, 'Message remis en place.') });
}
const oteListes = m => { for (const l of Object.values(S.listes[m.box] || {})) { const i = l.findIndex(x => x.cle === m.cle); if (i >= 0) l.splice(i, 1); } if (S.trouve) S.trouve = S.trouve.filter(x => cleBox(x) !== cleBox(m)); };
// Déplacement d'un ou plusieurs emails : ils quittent la liste tout de suite, et y reviennent si Microsoft refuse ou si l'on annule
async function transfere(l, o) {
  const faits = [], rates = []; let motif = '';
  l.forEach(oteListes); if (l.some(m => cleBox(m) === S.sel)) { S.sel = null; S.op = false; } if (l.length > 3) dit('Déplacement en cours…'); rend();
  const relit = async xs => { for (const b of new Set(xs.map(m => m.box))) await litBoite(boite(b)); const [bf, d] = cible(); if (d !== 'inbox') await litDossier(d, bf); };
  const file = l.slice(), un = async () => { for (let m; (m = file.shift());) { try { await K.range(boite(m.box), m.id, await o.vers(m)); faits.push([m, null]); } catch (e) { if (e && e.code === 404 && o.poub) continue; rates.push(m); motif = erreur(e); } } };
  await Promise.all([un(), un(), un()]);
  // Suivi : traité, sauf si une réponse est encore attendue
  for (const x of faits) { const f = (S.suivi[x[0].box] || {})[x[0].cle], but = o.attente ? 'attente' : 'traite'; if (o.attente || (o.fini && f && f.st !== but)) { x[1] = (f && f.st) || ''; try { await suit(x[0], g => { g.st = but; if (o.poub) g.avS = x[1] || '-'; if (o.attente && !g.rel) g.rel = addDays(today(), 7); }); } catch (e) { /* le suivi se corrigera à la prochaine lecture */ } } }
  if (rates.length) { await relit(rates); if (S.trouve) S.trouve = [...S.trouve, ...rates]; }
  const p = o.poub ? [...new Set(faits.map(x => x[0]).filter(m => m.box !== 'moi').map(m => m.boite))].join(', ') : '';
  rend(); if (!faits.length) { if (rates.length) dit('Déplacement impossible. ' + motif, { mal: 1 }); return 0; }
  dit((faits.length > 1 ? faits.length + ' ' + o.des : o.un) + (p ? ' (' + p + ')' : '') + '.' + (rates.length ? ' ' + pluriel(rates.length, 'n\'a pas pu l\'être', 'n\'ont pas pu l\'être') + '.' : ''), { fait: () => fais(async () => {
    for (const [m, st] of faits) { await K.range(boite(m.box), m.id, m.dossier === 'autre' ? m.parent || 'inbox' : m.dossier); if (st != null) await suit(m, g => { delete g.avS; if (o.attente) delete g.rel; if (st) g.st = st; else delete g.st; }); }
    if (S.trouve) S.trouve = [...S.trouve, ...faits.map(x => x[0])].sort((a, b) => a.date < b.date ? 1 : -1); await relit(faits.map(x => x[0]));
  }, faits.length > 1 ? 'Emails remis en place.' : 'Email remis en place.') });
  return faits.length;
}
const corbeille = l => transfere(l, { vers: () => 'deleteditems', poub: 1, fini: 1, un: 'Email mis à la corbeille', des: 'emails mis à la corbeille' });

/* ---------- Visite guidée ---------- */
// Chaque étape ouvre la vraie page ; seules les pages ouvertes à la personne sont présentées. Rien n'est créé ni envoyé
const VIS = { n: -1, l: [] };
function etapesVisite() {
  const part = boites().filter(b => b.id !== 'moi').map(b => b.nom), pren = (S.moi.nom || '').split(' ')[0];
  return [
    ['jour', 'jour', 'Bienvenue' + (pren ? ', ' + pren : ''), 'Cette visite prend deux minutes. L\'accueil réunit ce qui vous attend : emails à traiter, tâches, publications et rendez-vous. Touchez une ligne pour l\'ouvrir.'],
    ['messages', 'messages', 'Vos emails', 'C\'est votre boîte Outlook : ce que vous faites ici se voit aussi dans Outlook. Ouvrez un email pour répondre, le classer, le confier ou le revoir plus tard. Sur téléphone, glissez-le vers la droite pour le classer, vers la gauche pour le supprimer.'],
    part.length && ['messages', 'messages', part.length > 1 ? 'Les boîtes partagées' : 'La boîte partagée', 'Vous avez aussi accès à : ' + part.join(', ') + '. Toute l\'équipe y voit le même suivi : qui s\'en occupe, qui a répondu, les notes. Regardez avant de répondre.'],
    ['dossiers', 'dossiers', 'Vos dossiers', 'Vous gardez votre propre classement. L\'Espace retient où vous rangez les emails de chaque expéditeur et vous propose le même dossier la fois suivante.'],
    S.pers.projets && ['projets', 'projets', 'Les projets', 'Vous retrouvez ici les projets auxquels vous participez : tâches, dates et documents. Un email peut devenir une tâche en deux touches.'],
    S.pers.com && ['com', 'com', 'La communication', 'Les publications prévues, celles à approuver et le calendrier.'],
    ['attentes', 'attentes', 'Qui attend quoi', 'Ce que vous devez aux autres, et ce que les autres vous doivent. Notez-y une promesse faite au téléphone pour ne pas l\'oublier.'],
    BU.peut() && ['reunions', 'reunions', 'L\'association', 'Réunions, décisions, échéances et subventions. Ces pages sont réservées aux personnes à qui un administrateur les a ouvertes.'],
    CO.peut() && ['conseil', 'conseil', 'Le conseil d\'administration', 'Votre mandat, votre parcours d\'accueil et les règles du conseil, avec les articles des statuts.'],
    PI.peut('assemblee') && ['assemblee', 'assemblee', 'L\'assemblée générale', 'Toutes les étapes de la préparation, avec un responsable et une date limite. Cochez les vôtres au fur et à mesure.'],
    PI.peut('cap') && ['cap', 'cap', 'CAP 2031', 'L\'avancement de chaque chantier et les décisions attendues du conseil. Le responsable d\'un chantier fait le point chaque trimestre.'],
    ['alertes', 'alertes', 'Les alertes sur votre téléphone', 'Elles passent par votre agenda Outlook. Choisissez ici ce qui doit sonner et à quelle heure, et indiquez vos vacances pour ne pas être dérangé.'],
    ['reglages', 'reglages', 'Votre signature', 'Vérifiez votre signature : elle est ajoutée à vos emails.'],
    admin() && ['acces', 'acces', 'Les accès', 'Vous êtes administrateur : vous ouvrez ou retirez ici l\'accès de chacun. Une personne non approuvée ne voit rien.'],
    ['jour', 'plus', 'À vous', 'Le bouton « Créer » sert à tout ajouter, la recherche en haut cherche partout. Pour revoir cette visite, touchez vos initiales en haut à droite.']
  ].filter(Boolean);
}
function visite(n) {
  if (VIS.n < 0) VIS.l = etapesVisite(); if (n >= VIS.l.length) return visFin(); if (n < 0) return;
  VIS.n = n; const e = VIS.l[n], fin = n === VIS.l.length - 1; if (S.vue !== e[0] || S.arg) va(e[0]);
  let c = $('#visite'); if (!c) { c = document.createElement('section'); c.id = 'visite'; c.setAttribute('role', 'region'); c.setAttribute('aria-label', 'Visite guidée'); document.body.appendChild(c); }
  document.body.dataset.vis = fin ? 'fin' : e[0];
  c.innerHTML = `<div class="entre"><span class="mut">Étape ${n + 1} sur ${VIS.l.length}</span><button type="button" class="b3" data-a="visFin">${fin ? 'Fermer' : 'Passer la visite'}</button></div><div class="vj"><i style="width:${Math.round((n + 1) / VIS.l.length * 100)}%"></i></div><h2 tabindex="-1">${ic(e[1], 22)}<span>${esc(e[2])}</span></h2><p>${esc(e[3])}</p><div class="wrap fin">${n ? '<button type="button" class="b2" data-a="visAvant">Précédent</button>' : ''}<button type="button" class="b1" data-a="${fin ? 'visFin' : 'visSuite'}">${fin ? 'Terminer' : n ? 'Suivant' : 'Commencer'}</button></div>`;
  c.querySelector('h2').focus({ preventScroll: true });
}
function visFin() {
  if (VIS.n < 0) return; VIS.n = -1; const c = $('#visite'); if (c) c.remove(); delete document.body.dataset.vis;
  if (S.etat.moi !== 'ok' || (S.suivi.moi || {}).visite) return;
  S.suivi.moi = S.suivi.moi || {}; S.suivi.moi.visite = { le: today() }; K.ecrisSuivi(MOI, 'visite', f => { f.le = today(); }).catch(() => {});
}
// Proposée une seule fois, à qui n'a encore rien fait dans l'Espace
function visiteAuto() {
  if (DEMO || CFG.visite === false || VIS.n >= 0 || VIS.vu || fen || S.vue !== 'jour' || S.etat.moi !== 'ok') return; VIS.vu = true;
  if (Object.keys(S.suivi.moi || {}).some(k => k !== 'signature')) return; visite(0);
}

/* ---------- Dossiers ---------- */
const enCreation = {};
// Le dossier est créé dans Outlook la première fois qu'il sert
async function idDossier(nom) {
  if (!S.dosLu) { S.dossiers.moi = await K.dossiers(MOI); S.dosLu = true; }
  const d = dosDe(nom); if (d) return d.id;
  return enCreation[nom] || (enCreation[nom] = K.creeDossier(MOI, nom).then(id => { S.dossiers.moi.push({ id, nom, court: nom, n: 0, pere: '', haut: true }); return id; }).finally(() => { delete enCreation[nom]; }));
}
async function apprend(l, nom) {
  const h = {}; l.forEach(m => { const e = (m.de.email || '').toLowerCase(), n = nom(m); if (externe(e) && m.dossier !== 'sentitems' && habitudes()[e] !== n) h[e] = n; }); if (!Object.keys(h).length) return;
  try { S.suivi.moi.habitudes = await K.ecrisSuivi(MOI, 'habitudes', f => { f.h = Object.fromEntries(Object.entries(Object.assign({}, f.h, h)).slice(-400)); }); } catch (e) { /* l'habitude sera apprise une autre fois */ }
}
async function classer(l, nom, o = {}) {
  const noms = [...new Set(l.map(nom))], ou = noms.length === 1 ? ' dans « ' + noms[0] + ' »' : '';
  const n = await transfere(l, { fini: 1, attente: o.attente, vers: m => idDossier(nom(m)), un: 'Email classé' + ou + (o.attente ? ', réponse attendue' : ''), des: 'emails classés' + ou + (o.attente ? ', réponse attendue' : '') });
  if (n) { apprend(l, nom); litDossiers(MOI); } return n;
}
async function choisit(l) {
  if (!S.dosLu) try { S.dossiers.moi = await K.dossiers(MOI); S.dosLu = true; majHuit(); } catch (e) { dit(erreur(e), { mal: 1 }); return null; }
  return new Promise(ok => {
    let r = null; const p = l.length === 1 ? propose(l[0]) : '', n = l.filter(propose).length;
    const d = fenetre(`<h2>${l.length > 1 ? 'Classer ' + l.length + ' emails' : 'Traité et classer'}</h2>${l.length > 1 && n ? `<button type="button" class="b1" data-d="">Chacun dans son dossier proposé${n < l.length ? ' (' + n + ' sur ' + l.length + ')' : ''}</button>` : ''}<div class="choixd">${dests().map(c => `<button type="button" class="${c === p ? 'b1' : 'b2'} g0" data-d="${esc(c)}">${ic('dossiers', 18)}${esc(c)}</button>`).join('')}</div>${huit() ? '' : `${champ('cn', dests().length ? 'Ou un nouveau dossier' : 'Nom de votre premier dossier', '', { max: 80 })}<div class="wrap"><button type="button" class="b2" id="cnb">Créer et classer</button></div>`}<label class="case"><input type="checkbox" id="ca">J'attends encore une réponse</label><div class="wrap fin"><button type="button" class="b2" data-x>Annuler</button></div>`);
    d.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { r = { nom: b.dataset.d, attente: d.querySelector('#ca').checked }; d.close(); }; });
    const nb = d.querySelector('#cnb'); if (nb) nb.onclick = () => { const n = val(d, 'cn'), e = nomDos(n); if (e) return dit(e, { mal: 1 }); r = { nom: n, attente: d.querySelector('#ca').checked }; d.close(); };
    d.addEventListener('close', () => ok(r));
  });
}
const nomDos = n => !n ? 'Donnez un nom au dossier.' : /[\/\\]/.test(n) ? 'Le nom ne peut pas contenir de barre oblique.' : (S.dossiers.moi || []).some(x => x.haut && plat(x.court) === plat(n)) ? 'Ce dossier existe déjà : choisissez-le dans la liste.' : '';
async function glisseClasse(m, retour) {
  const l = visePar(m);
  if (m.box !== 'moi') return transfere(l, { fini: 1, vers: () => 'archive', un: 'Email archivé (' + m.boite + ')', des: 'emails archivés (' + m.boite + ')' });
  const c = propose(m), d = dosDe(c); if (c && !(m.dossier === 'autre' && d && d.id === m.parent)) return classer(l, () => c);
  retour(); const x = await choisit(l); if (x) return classer(l, y => x.nom || propose(y) || c, x);
}

/* Rangement des anciens dossiers : un plan est montré, rien ne bouge avant l'accord */
const ANCIENS = [[/^(deleted items|trash|corbeille|[ée]l[ée]ments supprim[ée]s)$/i, 'deleteditems'], [/^(sent|sent items|objets envoy[ée]s|[ée]l[ée]ments envoy[ée]s|messages envoy[ée]s)$/i, 'sentitems']];
const NOMS2 = { '': 'Laisser en place', deleteditems: 'Corbeille', sentitems: 'Éléments envoyés' };
async function litPlan() {
  S.plan = { attend: 1 }; rend();
  try {
    const l = await K.dossiers(MOI, true); S.dossiers.moi = l; S.dosLu = true; const par = Object.fromEntries(l.map(x => [x.id, x])), choix = {};
    const vers = x => { const a = ANCIENS.find(y => x.haut === true || !x.pere ? y[0].test(x.court) : false); return a ? a[1] : /^rh$/i.test(x.court) ? 'Administration - RH' : compte(x.court); };
    l.forEach(x => { let y = x, v = ''; while (y && !(v = vers(y))) y = par[y.pere]; choix[x.id] = v; });
    S.plan = { l: l.filter(x => !(x.haut && CATS.includes(x.court))), choix };
  } catch (e) { S.plan = { panne: erreur(e) }; }
  rend();
}
// Dossiers qui disparaîtront : vides ou vidés, sans sous-dossier conservé
function aOter() { const P = S.plan, garde = new Set(), par = Object.fromEntries(P.l.map(x => [x.id, x])); P.l.filter(x => x.n && !P.choix[x.id]).forEach(x => { for (let y = x; y; y = par[y.pere]) garde.add(y.id); }); return P.l.filter(x => !garde.has(x.id)); }
async function lancePlan() {
  const P = S.plan, l = P.l.filter(x => x.n && P.choix[x.id]), n = l.reduce((s, x) => s + x.n, 0), o = aOter();
  if (!await demandeOui('Lancer le rangement ?', `${pluriel(n, 'email sera déplacé', 'emails seront déplacés')} et ${pluriel(o.length, 'dossier vide sera supprimé', 'dossiers vides seront supprimés')}. Gardez l'Espace ouvert jusqu'à la fin.`, 'Lancer')) return;
  P.marche = 1; P.fait = 0; P.total = n; rend(); let rates = 0, otes = 0; const gardes = [];
  try {
    for (const c of CATS) await idDossier(c);
    for (const x of l) {
      const ids = await K.contenu(MOI, x.id), v = NOMS2[P.choix[x.id]] ? P.choix[x.id] : await idDossier(P.choix[x.id]), un = async () => { for (let i; (i = ids.shift());) { try { await K.range(MOI, i, v); } catch (e) { rates++; } P.fait++; if (P.fait % 5 === 0) rend(); } };
      await veille(() => Promise.all([un(), un(), un()]));
    }
    const prof = x => x.nom.split(' / ').length; for (const x of o.slice().sort((a, b) => prof(b) - prof(a))) { let k = false; try { k = await K.oteDossier(MOI, x.id); } catch (e) { /* dossier protégé par Outlook */ } if (k) otes++; else gardes.push(x.nom); }
    S.plan = { fini: `${pluriel(P.fait - rates, 'email rangé', 'emails rangés')}, ${pluriel(otes, 'dossier vide supprimé', 'dossiers vides supprimés')}.` + (rates ? ' ' + pluriel(rates, 'email n\'a pas pu être déplacé et reste', 'emails n\'ont pas pu être déplacés et restent') + ' dans son ancien dossier.' : '') + (gardes.length ? ' Conservés par Outlook ou pas encore vides : ' + gardes.join(', ') + '.' : '') };
  } catch (e) { S.plan = { panne: 'Le rangement s\'est arrêté. ' + erreur(e) + ' Rien n\'est perdu : relancez-le pour continuer.' }; }
  await litDossiers(MOI); await litBoite(MOI);
}
/* Écran gardé allumé pendant un long rangement, quand l'appareil le permet */
const veille = async fn => { let v = null; try { v = await navigator.wakeLock.request('screen'); } catch (e) { /* non disponible */ } try { return await fn(); } finally { if (v) v.release().catch(() => {}); } };

/* Expéditeurs écartés : leurs emails vont à la corbeille à la lecture de la boîte, la mienne seulement */
const ecartes = () => ((S.suivi.moi || {}).ecartes || {}).l || [];
const estEcarte = e => { e = (e || '').toLowerCase(); return externe(e) && ecartes().some(x => x[0] === '@' ? e.endsWith(x) || e.endsWith('.' + x.slice(1)) : e === x); };
const PUBLICS = /@(gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|orange|wanadoo|free|sfr|neuf|laposte|bbox|icloud|me|gmx|aol|numericable|proton|protonmail)\./i;
async function ecarte() {
  if (!ecartes().length) return; const l = (S.listes.moi.inbox || []).filter(m => { const f = (S.suivi.moi || {})[m.cle]; return estEcarte(m.de.email) && !(f && (f.garde || f.urgent || f.conf || f.st === 'attente')); }).slice(0, 40); let n = 0;
  for (const m of l) { try { await K.range(MOI, m.id, 'deleteditems'); oteListes(m); n++; } catch (e) { break; /* on reprendra à la prochaine lecture */ } }
  if (n) dit(pluriel(n, 'email d\'un expéditeur écarté mis à la corbeille.', 'emails d\'expéditeurs écartés mis à la corbeille.'));
}
const changeEcartes = async fn => { S.suivi.moi = S.suivi.moi || {}; S.suivi.moi.ecartes = await K.ecrisSuivi(MOI, 'ecartes', f => { f.l = [...new Set(fn(f.l || []))].slice(0, 300); }); };
function formEcarte(email, nom) {
  email = (email || '').toLowerCase(); if (!externe(email)) return dit('Une adresse de l\'association ne peut pas être écartée.', { mal: 1 });
  const dom = '@' + email.split('@')[1].split('.').slice(-(/\.(co|com|org|net|gouv)\.[a-z]{2}$/.test(email) ? 3 : 2)).join('.'), large = !PUBLICS.test(email);
  const d = fenetre(`<h2>Toujours à la corbeille ?</h2><p>Les emails de <b>${esc(nom || email)}</b> iront à la corbeille dès que vous ouvrirez l'Espace, y compris ceux déjà en réception.</p>${large ? champ('ew', 'Écarter', email, { o: [[email, 'Seulement ' + email], [dom, 'Toutes les adresses en ' + dom]] }) : ''}<p class="avis">Cela vaut aussi pour les codes de connexion, factures et alertes de sécurité envoyés par cette adresse.</p>${fin2('Écarter')}`, { ok: async () => { const v = large ? val(d, 'ew') : email; await changeEcartes(l => [v, ...l]); if (S.sel && courant() && estEcarte(courant().de.email)) { S.sel = null; S.op = false; } if (S.prop && S.prop.filter) S.prop = S.prop.filter(x => !estEcarte(x.email)); Object.keys(S.neufs).forEach(x => { if (estEcarte(x)) delete S.neufs[x]; }); await ecarte(); dit('Expéditeur écarté. Vous pouvez l\'annuler dans Réglages, Expéditeurs écartés.'); } });
}
// Suggestions : au moins trois emails jamais lus dans la corbeille, hors factures et contrats
async function litProp() {
  S.prop = 'attend'; rend();
  try {
    const g = {}; (await K.leger(MOI, 'deleteditems', 1000)).forEach(m => { const e = (m.de.email || '').toLowerCase(); if (!externe(e) || estEcarte(e)) return; const x = g[e] = g[e] || { email: e, nom: m.de.nom || e, n: 0, lus: 0, fin: 0 }; x.n++; if (m.lu) x.lus++; if (compte(m.sujet) === 'Finances et contrats') x.fin++; });
    S.prop = Object.values(g).filter(x => x.n - x.lus >= 3 && x.lus <= x.n / 3 && !x.fin).sort((a, b) => b.n - a.n).slice(0, 30);
  } catch (e) { S.prop = null; dit(erreur(e), { mal: 1 }); }
  rend();
}
function vEcartes() {
  const l = ecartes(), p = S.prop;
  return `<header class="tete"><div><h1>Expéditeurs écartés</h1><p class="mut">Leurs emails vont à la corbeille chaque fois que l'Espace lit votre boîte. Ils restent récupérables.</p></div></header>
  <section class="card"><div class="ch entre"><span class="g"><b>Filtre des nouveaux expéditeurs</b><span class="mut">${filtreN().on ? 'Actif. Un inconnu est présenté à part, en haut des messages, jusqu\'à votre choix.' : 'Arrêté. Une fois activé, un inconnu est présenté à part, en haut des messages.'}</span></span><button type="button" class="${filtreN().on ? 'b2' : 'b1'}" data-a="neufOn">${filtreN().on ? 'Arrêter' : 'Activer'}</button></div></section>
  <h2 class="esp">Toujours à la corbeille</h2><section class="card">${l.map(x => `<div class="li"><span class="g"><b>${esc(x)}</b></span><button type="button" class="b2" data-a="ecarteFin" data-v="${esc(x)}">Ne plus écarter</button></div>`).join('') || '<p class="mut vide">Aucun pour le moment. Ouvrez un email et touchez « Toujours à la corbeille », ou partez des suggestions.</p>'}</section>
  <h2 class="esp">Suggestions</h2><section class="card">${p === 'attend' ? '<p class="mut vide">Lecture de la corbeille…</p>' : !p ? '<div class="ch"><p>L\'Espace peut chercher dans votre corbeille les expéditeurs que vous supprimez sans les lire.</p><button type="button" class="b1" data-a="propVoir">Chercher</button></div>' : p.map(x => `<div class="li"><span class="g"><b>${esc(x.nom)}</b><span class="mut">${esc(x.email)}, ${pluriel(x.n, 'email supprimé', 'emails supprimés')}, ${x.lus ? pluriel(x.lus, 'lu', 'lus') : 'aucun lu'}</span></span><button type="button" class="b2" data-a="ecarteAdd" data-v="${esc(x.email)}" data-n="${esc(x.nom)}">Écarter</button></div>`).join('') || '<p class="mut vide">Aucune suggestion.</p>'}</section>`;
}

/* Nouveaux expéditeurs : présentés à part, jamais cachés, jusqu'à ce que l'on accepte ou écarte */
const filtreN = () => (S.suivi.moi || {}).nouveaux || {};
const changeN = async fn => { S.suivi.moi = S.suivi.moi || {}; S.suivi.moi.nouveaux = await K.ecrisSuivi(MOI, 'nouveaux', fn); };
async function verifieNeufs() {
  const F = filtreN(); if (!F.on) { S.neufs = {}; return; } const ok = new Set(F.ok || []), l = [...new Set(((S.listes.moi || {}).inbox || []).filter(m => m.date > F.depuis && externe(m.de.email) && !((S.suivi.moi || {})[m.cle] || {}).st).map(m => m.de.email.toLowerCase()))].filter(e => !ok.has(e) && !estEcarte(e)), n = {}, sus = [];
  const env = new Set(((S.listes.moi || {}).sentitems || []).flatMap(m => m.a.map(x => (x.email || '').toLowerCase())));
  for (const e of l.slice(0, 20)) { if (S.neufVu[e]) { n[e] = 1; continue; } try { if (env.has(e) || habitudes()[e] || await K.connu(MOI, e, F.depuis)) sus.push(e); else { n[e] = 1; S.neufVu[e] = 1; } } catch (x) { /* dans le doute, l'email reste dans la liste */ } }
  S.neufs = n; if (sus.length) await changeN(f => { f.ok = [...new Set([...sus, ...(f.ok || [])])].slice(0, 800); }).catch(() => {}); rend();
}
function vNeufs() {
  if (S.trouve || S.filtre !== 'tout' || !['toutes', 'moi'].includes(S.box)) return ''; const l = tous().filter(m => m.box === 'moi' && S.neufs[(m.de.email || '').toLowerCase()]), par = new Map(); l.forEach(m => par.set(m.de.email.toLowerCase(), [...(par.get(m.de.email.toLowerCase()) || []), m])); if (!par.size) return '';
  return `<div class="neufs"><b>${pluriel(par.size, 'nouvel expéditeur', 'nouveaux expéditeurs')}</b>${[...par].map(([e, xs]) => `<div class="card nf"><button type="button" class="g dep" data-a="msg" data-v="${esc(cleBox(xs[0]))}"><b>${esc(xs[0].de.nom || e)}</b><span class="mut">${esc(e)}</span><span>${esc(xs[0].sujet)}${xs.length > 1 ? ` (${xs.length} emails)` : ''}</span></button><span class="wrap"><button type="button" class="b1 pt" data-a="neufOk" data-v="${esc(e)}">Accepter</button><button type="button" class="b3 pt" data-a="ecarteAdd" data-v="${esc(e)}" data-n="${esc(xs[0].de.nom || e)}">Écarter</button></span></div>`).join('')}</div>`;
}

/* Plus tard : l'email quitte la liste et revient en tête le jour choisi */
function formTard(m) {
  const p = (() => { const d = new Date(), j = ((8 - d.getDay()) % 7) || 7; return [['Demain', addDays(today(), 1)], ['Lundi', addDays(today(), j)], ['Dans une semaine', addDays(today(), 7)], ['Dans un mois', addDays(today(), 30)]]; })();
  const d = fenetre(`<h2>Me le remontrer</h2><p class="mut">${esc(m.sujet)}</p><div class="choixd">${p.map(([n, j]) => `<button type="button" class="b2 g0" data-j="${j}">${n}, ${court(j)}</button>`).join('')}</div>${champ('pt', 'Ou une autre date', '', { t: 'date' })}<p class="mut">Il reste dans Outlook. Dans l'Espace, il est rangé dans « Plus tard » jusque-là.</p>${fin2('Choisir cette date')}`, { ok: async () => { const j = val(d, 'pt'); if (!j || j <= today()) return err(d, 'Choisissez une date à venir.'); await dors(m, j); } });
  d.querySelectorAll('[data-j]').forEach(b => { b.onclick = () => { d.close(); fais(() => dors(m, b.dataset.j)); }; });
}
async function dors(m, j) {
  const av = { r: m.f.revient, s: m.f.st }; await suit(m, f => { f.revient = j; if (f.st === 'traite') delete f.st; }); S.sel = null; S.op = false; rend();
  dit('L\'email reviendra le ' + court(j) + '.', { fait: () => fais(() => suit(m, f => { if (av.r) f.revient = av.r; else delete f.revient; if (av.s) f.st = av.s; }), 'Email remis dans la liste.') });
}

/* Brouillons à valider : dans une boîte partagée, l'un prépare, l'autre relit et envoie */
const valids = () => boites().filter(b => b.id !== 'moi').flatMap(b => Object.entries(S.suivi[b.id] || {}).filter(([k, f]) => k.startsWith('valid:') && f.v && f.v.etat !== 'clos').map(([k, f]) => Object.assign({}, f.v, { k: b.id + '|' + k, id: k.slice(6), box: b.id })));
const changeV = async (v, o) => { const b = boite(v.box), k = 'valid:' + v.id; S.suivi[b.id] = S.suivi[b.id] || {}; S.suivi[b.id][k] = await K.ecrisSuivi(b, k, f => { f.v = Object.assign(f.v || {}, o); }); };
const relecteurs = box => S.acces.personnes.filter(p => p.email !== S.moi.email && (p.acces === 'admin' || (p.boites || []).includes(box)));
function demandeValid(box, garde2) {
  const l = relecteurs(box); const d = fenetre(`<h2>Faire valider</h2>${champ('v1', 'Par', '', { o: l.map(p => [p.email, p.nom]) })}${champ('v2', 'Un mot pour cette personne (facultatif)', '', { t: 'texte', n: 3, max: 600 })}<p class="mut">Le brouillon l'attendra sur son accueil. Rien ne part avant sa validation.</p>${caseAvis('v3')}${fin2('Envoyer pour validation')}`, { ok: async () => { const a = val(d, 'v1'), n = val(d, 'v2'), g = window.GUARD.checkString(n); if (g) return err(d, 'Note refusée par la sécurité : ' + g + '.'); const av = veutAvis(d, 'v3'); await garde2({ a, aNom: (l.find(p => p.email === a) || {}).nom || a, note: n }); if (av) await avise(a, 'Email à valider', ['J\'ai préparé un email à valider dans la boîte ' + (boite(box) || {}).nom + '.', n]); } });
}
async function ouvreValid(k) {
  const v = valids().find(x => x.k === k); if (!v) return dit('Cette validation est terminée.');
  if (v.etat === 'envoye') return fais(() => changeV(v, { etat: 'clos' }), 'C\'est noté.'); return reprend({ id: v.id, box: v.box, sujet: v.sujet }, { valid: v });
}

/* Tri de l'Archive : par groupes, un expéditeur et un dossier proposé à la fois */
async function litArch() {
  S.arch = { attend: 0 }; rend();
  try {
    const l = await K.leger(MOI, 'archive', 10000, n => { S.arch.attend = n; rend(); }), g = new Map();
    l.forEach(m => { const c = propose(m), k = (m.de.email || '?').toLowerCase() + '|' + c; if (!g.has(k)) g.set(k, { k, nom: m.de.nom || m.de.email || 'Expéditeur inconnu', email: m.de.email || '', prop: c, choix: c, l: [] }); g.get(k).l.push(m); });
    S.arch = { g: [...g.values()].sort((a, b) => b.l.length - a.l.length), n: l.length, ouv: '', max: 40 };
  } catch (e) { S.arch = { panne: erreur(e) }; }
  rend();
}
async function lanceArch(cat) {
  const A = S.arch, gs = A.g.filter(x => x.choix && (!cat || x.prop === cat || (cat === '?' && !x.prop))), l = gs.flatMap(x => x.l.map(m => [m, x.choix])); if (!l.length) return;
  if (!await demandeOui(`Classer ${pluriel(l.length, 'email', 'emails')} de l'Archive ?`, 'Gardez l\'Espace ouvert jusqu\'à la fin. Vous pourrez tout remettre dans l\'Archive juste après.', 'Classer')) return;
  A.marche = 1; A.fait = 0; A.total = l.length; A.faits = []; rend(); let rates = 0;
  try {
    for (const c of new Set(gs.map(x => x.choix))) await idDossier(c);
    const file = l.slice(), un = async () => { for (let x; (x = file.shift());) { try { await K.range(MOI, x[0].id, await idDossier(x[1])); A.faits.push(x[0].id); } catch (e) { rates++; } if (++A.fait % 10 === 0) rend(); } };
    await veille(() => Promise.all([un(), un(), un()]));
    const ch = gs.filter(x => x.choix !== x.prop && externe(x.email)); if (ch.length) await apprend(ch.map(x => x.l[0]), m => ch.find(x => x.l[0] === m).choix);
    A.faitsT = [...(A.faitsT || []), ...A.faits]; const parti = new Set(A.faits); A.g.forEach(x => { x.l = x.l.filter(m => !parti.has(m.id)); });
    S.arch = { g: A.g.filter(x => x.l.length), ouv: '', max: 40, faitsT: A.faitsT, fini: pluriel(l.length - rates, 'email classé', 'emails classés') + '.' + (rates ? ' ' + pluriel(rates, 'email n\'a pas pu l\'être et reste', 'emails n\'ont pas pu l\'être et restent') + ' dans l\'Archive.' : ''), faits: A.faitsT };
  } catch (e) { S.arch = { panne: 'Le classement s\'est arrêté. ' + erreur(e), faits: A.faits }; }
  rend(); litDossiers(MOI);
}
async function remetArch() {
  const f = S.arch.faits.slice(), t = f.length; if (!await demandeOui(`Remettre ${pluriel(t, 'email', 'emails')} dans l'Archive ?`, 'Les huit dossiers retrouveront leur contenu précédent.', 'Remettre')) return;
  const A = S.arch = { marche: 1, fait: 0, total: t }; rend(); let rates = 0;
  const un = async () => { for (let i; (i = f.shift());) { try { await K.range(MOI, i, 'archive'); } catch (e) { rates++; } if (++A.fait % 10 === 0) rend(); } }; await veille(() => Promise.all([un(), un(), un()]));
  S.arch = { fini: pluriel(t - rates, 'email remis', 'emails remis') + ' dans l\'Archive.' }; rend(); litDossiers(MOI);
}
function vArch() {
  const A = S.arch; if (!A) return '<div class="ch"><p>L\'Espace propose un dossier par expéditeur et par sujet. Vous validez groupe par groupe.</p><button type="button" class="b1" data-a="archVoir">Voir les propositions</button></div>';
  if (A.attend != null) return `<p class="mut vide">Lecture de l'Archive… ${A.attend || ''}</p>`;
  if (A.marche) return `<div class="ch"><b>${A.fait} sur ${A.total}</b><i class="barre"><i style="width:${A.total ? A.fait * 100 / A.total : 100}%"></i></i><span class="mut">Gardez l'Espace ouvert.</span></div>`;
  const bilan = A.panne || A.fini ? `<div class="ch"><p${A.panne ? ' class="err"' : ''}>${esc(A.panne || A.fini)}</p><div class="wrap"><button type="button" class="b1" data-a="archVoir">Relire l'Archive</button>${(A.faits || []).length ? '<button type="button" class="b2" data-a="archRemet">Tout remettre dans l\'Archive</button>' : ''}</div></div>` : ''; if (!A.g) return bilan;
  const som = l => l.reduce((n, x) => n + x.l.length, 0);
  return bilan + `${[...CATS, ''].map(c => { const l = A.g.filter(x => x.prop === c), k = c || '?', o = A.ouv === k, pret = som(l.filter(x => x.choix)); return l.length ? `<div class="li dt"><button type="button" class="g dep" data-a="archOuvre" data-v="${esc(k)}" aria-expanded="${o}"><b>${esc(c || 'Sans proposition')}</b><span class="mut">${pluriel(som(l), 'email', 'emails')}, ${pluriel(l.length, 'expéditeur', 'expéditeurs')}. ${o ? 'Replier' : 'Voir'}</span></button><button type="button" class="${c ? 'b1' : 'b2'}" data-a="archLance" data-v="${esc(k)}"${pret ? '' : ' disabled'}>Classer${pret ? ' ' + pret : ''}</button></div>${o ? l.slice(0, A.max).map(x => `<div class="li dt sousl"><span class="g"><b>${esc(x.nom)}</b><span class="mut">${pluriel(x.l.length, 'email', 'emails')} : ${esc([...new Set(x.l.map(m => m.sujet))].slice(0, 3).join(' · ').slice(0, 170))}</span></span><select data-c="arch" data-v="${esc(x.k)}" aria-label="Destination, ${esc(x.nom)}">${[['', 'Laisser dans l\'Archive'], ...CATS.map(y => [y, y])].map(([y, n]) => `<option value="${esc(y)}"${y === x.choix ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`).join('') + (l.length > A.max ? `<div class="ch"><button type="button" class="b2" data-a="archPlus">Afficher plus d'expéditeurs</button></div>` : '') : ''}` : ''; }).join('') || '<p class="mut vide">L\'Archive est vide.</p>'}`;
}
async function litTri() {
  S.tri = { attend: 1 }; rend();
  try {
    let r = await K.liste(MOI, 'inbox', { n: 100 }), l = r.items; for (let i = 0; r.suite && i < 9; i++) { r = await K.liste(MOI, 'inbox', { suite: r.suite }); l = l.concat(r.items); }
    l = l.map(decore); S.tri = { l, choix: Object.fromEntries(l.map(m => [m.cle, m.urgent || m.st === 'attente' || (m.st === 'atraiter' && m.date.slice(0, 10) >= addDays(today(), -14)) ? '' : propose(m)])), reste: !!r.suite };
  } catch (e) { S.tri = { panne: erreur(e) }; }
  rend();
}
async function lanceTri() {
  const T = S.tri, l = T.l.filter(m => T.choix[m.cle]), c = Object.assign({}, T.choix); if (!l.length) return;
  if (!await demandeOui(`Classer ${pluriel(l.length, 'email', 'emails')} ?`, 'Les autres restent en boîte de réception.', 'Classer')) return;
  S.tri = { attend: 1 }; rend(); const n = await classer(l, m => c[m.cle]); S.tri = { fini: `${pluriel(n, 'email classé', 'emails classés')}.` }; rend();
}
const listeDos = (v, a, id, plus) => `<select data-c="${a}" data-v="${esc(id)}" aria-label="Destination">${[['', plus ? 'Laisser en place' : 'Garder en réception'], ...CATS.map(c => [c, c]), ...(plus ? [['sentitems', 'Éléments envoyés'], ['deleteditems', 'Corbeille']] : [])].map(([k, n]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
function vMesDossiers() {
  const l = mesDos();
  return `<header class="tete"><div><h1>Mes dossiers</h1><p class="mut">Vos dossiers Outlook, comme vous les avez organisés. Vous seul choisissez votre classement.</p></div></header>
  <section class="card">${l.map(d => `<button type="button" class="li" data-a="dosVoir" data-v="${esc(d.id)}"><span class="ico t-blu">${ic('dossiers')}</span><span class="g"><b>${esc(d.nom)}</b></span><span class="mut">${pluriel(d.n, 'email', 'emails')}</span></button>`).join('') || `<p class="mut vide">${S.dosLu ? 'Aucun dossier pour l\'instant.' : 'Lecture de vos dossiers…'}</p>`}<div class="ch"><button type="button" class="b1" data-a="dosNeuf">${ic('plus', 18)}Nouveau dossier</button></div></section>
  <p class="mut esp">Quand vous classez l'email d'un expéditeur extérieur, l'Espace retient le dossier et vous le propose la fois suivante.</p>`;
}
function vDossiers() {
  if (!huit()) return vMesDossiers();
  const P = S.plan, T = S.tri, D = S.dossiers.moi || [];
  const o = P && P.l ? aOter() : [], l = P && P.l ? P.l.filter(x => x.n) : [], nd = l.filter(x => P.choix[x.id]).reduce((s, x) => s + x.n, 0), nt = T && T.l ? T.l.filter(m => T.choix[m.cle]).length : 0;
  return `<header class="tete"><div><h1>Dossiers Outlook</h1><p class="mut">Huit dossiers disent de quoi parle un email. L'Espace dit où vous en êtes.</p></div></header>
  <section class="card">${CATS.map(c => { const d = D.find(x => x.haut && x.court === c); return `<div class="li"><span class="ico t-blu">${ic('dossiers')}</span><span class="g"><b>${esc(c)}</b></span><span class="mut">${d ? pluriel(d.n, 'email', 'emails') : S.dosLu ? 'À créer' : ''}</span></div>`; }).join('')}</section>
  <h2 class="esp">1. Ranger les anciens dossiers</h2><section class="card">${!P ? '<div class="ch"><p>Voyez d\'abord où iraient les emails de vos anciens dossiers. Rien ne bouge avant votre accord.</p><button type="button" class="b1" data-a="planVoir">Voir le plan</button></div>' : P.attend ? '<p class="mut vide">Lecture de vos dossiers…</p>' : P.panne || P.fini ? `<div class="ch"><p${P.panne ? ' class="err"' : ''}>${esc(P.panne || P.fini)}</p><button type="button" class="b2" data-a="planVoir">Relire les dossiers</button></div>` : P.marche ? `<div class="ch"><b>${P.fait} sur ${P.total}</b><i class="barre"><i style="width:${P.total ? P.fait * 100 / P.total : 100}%"></i></i><span class="mut">Gardez l'Espace ouvert.</span></div>` : `${l.map(x => `<div class="li dt"><span class="g"><b>${esc(x.nom)}</b><span class="mut">${pluriel(x.n, 'email', 'emails')}</span></span>${listeDos(P.choix[x.id], 'plan', x.id, 1)}</div>`).join('')}${o.length ? `<div class="ch"><b>${pluriel(o.length, 'dossier supprimé une fois vide', 'dossiers supprimés une fois vides')}</b><span class="mut">${esc(o.map(x => x.nom).join(', '))}</span></div>` : ''}<div class="ch">${nd || o.length ? `<button type="button" class="b1" data-a="planLance">Lancer : ${pluriel(nd, 'email', 'emails')}, ${pluriel(o.length, 'dossier', 'dossiers')}</button>` : '<p class="mut">Rien à ranger.</p>'}</div>`}</section>
  <h2 class="esp">2. Trier la boîte de réception</h2><section class="card">${!T ? '<div class="ch"><p>Un dossier est proposé pour chaque email. Les emails récents à traiter restent en réception.</p><button type="button" class="b1" data-a="triVoir">Voir les propositions</button></div>' : T.attend ? '<p class="mut vide">Un instant…</p>' : T.panne || T.fini ? `<div class="ch"><p${T.panne ? ' class="err"' : ''}>${esc(T.panne || T.fini)}</p><button type="button" class="b2" data-a="triVoir">Relire la boîte de réception</button></div>` : `${T.l.map(m => `<div class="li dt"><span class="g"><b>${esc(m.sujet)}</b><span class="mut">${esc(m.qui)}, ${court(m.date)}</span></span>${listeDos(T.choix[m.cle], 'tri', m.cle)}</div>`).join('') || '<p class="mut vide">La boîte de réception est vide.</p>'}<div class="ch">${T.reste ? '<p class="mut">Les 1 000 plus récents sont affichés.</p>' : ''}<button type="button" class="b1" data-a="triLance"${nt ? '' : ' disabled'}>Classer ${pluriel(nt, 'email', 'emails')}</button></div>`}</section>
  <h2 class="esp">3. Trier l'Archive</h2><section class="card">${vArch()}</section>`;
}
// Sortie de la corbeille : un brouillon retourne aux brouillons, un email envoyé aux envoyés, le reste en boîte de réception
async function remet(l) {
  const de = m => boite(m.box).adresse || S.moi.email, vers = m => m.brouillon ? 'drafts' : m.de.email && m.de.email.toLowerCase() === de(m).toLowerCase() ? 'sentitems' : 'inbox'; let n = 0, motif = '';
  if (l.some(m => cleBox(m) === S.sel)) { S.sel = null; S.op = false; }
  for (const m of l) { try { if (m.box === 'moi' && estEcarte(m.de.email)) await suit(m, g => { g.garde = true; }); await K.range(boite(m.box), m.id, vers(m)); oteListes(m); n++; const f = (S.suivi[m.box] || {})[m.cle]; if (f && f.avS) await suit(m, g => { if (g.avS === '-') delete g.st; else g.st = g.avS; delete g.avS; }).catch(() => {}); } catch (e) { motif = erreur(e); } }
  for (const b of new Set(l.map(m => m.box))) await litBoite(boite(b));
  const ou = [...new Set(l.map(m => ({ drafts: 'les brouillons', sentitems: 'les emails envoyés', inbox: 'la boîte de réception' })[vers(m)]))].join(' et ');
  rend(); dit(n ? (n > 1 ? n + ' emails remis' : 'Email remis') + ' dans ' + ou + '.' + (n < l.length ? ' ' + (l.length - n) + ' n\'ont pas pu l\'être.' : '') : 'Remise en place impossible. ' + motif, { mal: n < l.length });
}
/* Sur téléphone : glisser un email sur le côté le supprime, un appui long commence une sélection */
let geste = null, finGeste = 0;
document.addEventListener('touchstart', e => {
  const b = e.touches.length === 1 && e.target.closest('#liste .mi'); if (geste) clearTimeout(geste.t); geste = null; if (!b) return;
  geste = { b, x: e.touches[0].clientX, y: e.touches[0].clientY, d: 0, v: b.dataset.v, t: setTimeout(() => { if (!geste || geste.sens) return; geste = null; finGeste = Date.now() + 700; if (!S.multi) S.multi = new Set(); const m0 = vus().find(x => cleBox(x) === b.dataset.v); (m0 ? visePar(m0) : []).forEach(x => S.multi.add(cleBox(x))); if (navigator.vibrate) navigator.vibrate(20); rend(); }, 550) };
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!geste) return; const dx = e.touches[0].clientX - geste.x, dy = e.touches[0].clientY - geste.y;
  if (!geste.sens) { if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return; clearTimeout(geste.t); if (Math.abs(dx) < Math.abs(dy) * 1.4 || S.multi || S.filtre === 'deleteditems') { geste = null; return; } geste.sens = 1; geste.b.parentNode.classList.add('glisse'); }
  if (e.cancelable) e.preventDefault(); geste.d = dx; geste.b.style.transform = `translateX(${dx}px)`; const l = geste.b.parentNode; l.classList.toggle('pret', Math.abs(dx) > geste.b.offsetWidth * .35); l.classList.toggle('vers', dx < 0);
}, { passive: false });
const lache = annule => {
  if (!geste) return; const g = geste; geste = null; clearTimeout(g.t); if (!g.sens) return; finGeste = Date.now() + 500;
  const l = g.b.parentNode, m = !annule && Math.abs(g.d) > g.b.offsetWidth * .35 && vus().find(x => cleBox(x) === g.v), droite = g.d > 0; g.b.style.transition = 'transform .18s';
  g.b.style.transform = m ? `translateX(${g.d > 0 ? 105 : -105}%)` : ''; setTimeout(() => { const retour = () => { l.classList.remove('glisse', 'pret', 'vers'); g.b.style.transform = ''; }; if (m) (droite ? glisseClasse(m, retour) : corbeille(visePar(m))).catch(x => dit(erreur(x), { mal: 1 })); else { l.classList.remove('glisse', 'pret', 'vers'); g.b.style.transition = ''; } }, 190);
};
document.addEventListener('touchend', () => lache()); document.addEventListener('touchcancel', () => lache(true));
document.addEventListener('contextmenu', e => { if ((geste || Date.now() < finGeste) && e.target.closest('#liste .mi')) e.preventDefault(); });
document.addEventListener('click', e => { if (Date.now() < finGeste && e.target.closest('#liste .mi')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
const acc = (email, fn, action, ok) => fais(() => changeAcces(d => { const p = d.personnes.find(x => x.email === email); if (p) fn(p, d); }, action), ok);
/* Copies de sécurité : accès, modèles, réunions, échéances et subventions */
async function sauve(marque2 = '') {
  const [a, m, b, co, ag, cp] = await Promise.all([K.lisAcces(), K.lisModeles(), K.lisBureau(), K.lisConseil(), K.lisPilotage('assemblee'), K.lisPilotage('cap')]); if (!a.data || !a.data.personnes) throw { msg: 'La copie n\'a pas été faite : la liste des accès est illisible.' };
  const d = new Date(), z = n => String(n).padStart(2, '0'); await K.ecrisCopie(`sauvegarde-${today()}-${z(d.getHours())}h${z(d.getMinutes())}${z(d.getSeconds())}${marque2}.json`, { version: 1, le: d.toISOString(), par: S.moi.nom, acces: a.data, modeles: m.data, bureau: b.data, conseil: co.data, assemblee: ag.data, cap: cp.data });
  S.copies = await K.copies(); rend();
}
async function copieAuto() { try { S.copies = await K.copies(); S.copieKo = ''; if (!S.copies[0] || Date.now() - new Date(S.copies[0].le) > 7 * 864e5) await sauve(); } catch (e) { S.copieKo = erreur(e); } rend(); }
async function formRetour(id) {
  const c = S.copies.find(x => x.id === id), z = await K.lisCopie(id), n = (o, k) => ((o || {})[k] || []).length; if (!z || !z.acces || !Array.isArray(z.acces.personnes)) throw { msg: 'Cette copie est illisible.' };
  const P = [z.bureau && ['bureau', `Réunions (${n(z.bureau, 'reunions')}), décisions (${n(z.bureau, 'decisions')}), échéances (${n(z.bureau, 'echeances')}) et subventions (${n(z.bureau, 'subventions')})`], z.conseil && ['conseil', `Conseil d'administration (${pluriel(n(z.conseil, 'membres'), 'fiche', 'fiches')})`], z.assemblee && ['assemblee', `Assemblée générale (${pluriel(n(z.assemblee, 'etapes'), 'étape', 'étapes')})`], z.cap && ['cap', `CAP 2031 (${pluriel(n(z.cap, 'chantiers'), 'chantier', 'chantiers')})`], z.modeles && ['modeles', `Modèles (${n(z.modeles, 'liste')})`], ['acces', `Accès (${pluriel(n(z.acces, 'personnes'), 'personne', 'personnes')}) et réglages`]].filter(Boolean);
  const d = fenetre(`<h2>Revenir à cette copie</h2><p>Copie du ${esc(dateH(z.le || c.le))}. Ce que vous cochez remplacera l'état actuel pour tout le monde.</p><div class="pile1">${P.map(([k, t]) => `<label class="case"><input type="checkbox" id="rc-${k}">${t}</label>`).join('')}</div><p class="mut">L'état actuel est d'abord copié : vous pourrez revenir en arrière. Les emails ne changent pas.</p>${fin2('Remplacer')}`, { ok: async () => {
    const l = P.map(x => x[0]).filter(k => d.querySelector('#rc-' + k).checked); if (!l.length) return err(d, 'Cochez au moins une ligne.'); await sauve('-avant-retour');
    const pose = async (lis, ecris, neuf) => { const r = await lis(); const x = neuf(r.data || {}); garde(r.data || {}, x, { allowBulk: true }); await ecris(x, r.etag); }, trace = (o, k, h) => Object.assign({}, h, { historique: [Object.assign({ par: S.moi.nom, action: 'est revenu à la copie du ' + court((z.le || c.le).slice(0, 10)) }, { [k]: new Date().toISOString() }), ...(o.historique || [])].slice(0, 300) });
    if (l.includes('bureau')) { await pose(() => K.lisBureau(), (x, t) => K.ecrisBureau(x, t), o => trace(o, 'q', z.bureau)); await BU.lit(); }
    if (l.includes('conseil')) { await pose(() => K.lisConseil(), (x, t) => K.ecrisConseil(x, t), o => trace(o, 'q', z.conseil)); await CO.lit(); }
    for (const k of ['assemblee', 'cap']) if (l.includes(k)) { await pose(() => K.lisPilotage(k), (x, t) => K.ecrisPilotage(k, x, t), o => trace(o, 'q', z[k])); await PI.litUn(k); }
    if (l.includes('modeles')) { await pose(() => K.lisModeles(), (x, t) => K.ecrisModeles(x, t), () => z.modeles); await litModeles(); }
    if (l.includes('acces')) { await pose(() => K.lisAcces(), (x, t) => K.ecrisAcces(x, t), o => { const x = trace(o, 'le', clone(z.acces)), moi = x.personnes.find(p => p.email === S.moi.email); if (moi) moi.acces = 'admin'; else x.personnes.push(Object.assign({}, S.pers)); return x; }); const r = await K.lisAcces(); S.acces = Object.assign({ personnes: [], boites: [], historique: [] }, r.data); S.accesT = r.etag; S.pers = S.acces.personnes.find(p => p.email === S.moi.email); }
    dit('Retour à la copie effectué.' + (l.includes('acces') ? ' Contrôlez maintenant les partages.' : ''));
  } });
}
/* Contrôle des partages : compare SharePoint à la liste des personnes approuvées */
async function voirPartages() {
  await new Promise(r => setTimeout(r, 60)); // la fenêtre précédente finit de se fermer
  dit('Lecture des partages…'); const o = await K.partages(), connu = e => S.acces.personnes.find(p => p.email === e), N = { '': 'le dossier « Application Espace »' }, nom = f => N[f] || f;
  const par = new Map(); Object.entries(o).forEach(([f, l]) => l.forEach(p => { const k = p.email || '#' + p.nom, x = par.get(k) || Object.assign({}, p, { lit: [], mod: [], retirable: false }); (p.ecrit ? x.mod : x.lit).push(f); if (f && !p.herite && !p.proprio && !p.lien) x.retirable = true; par.set(k, x); }));
  const l = [...par.values()], quoi = x => [x.mod.length && 'Peut modifier ' + [...new Set(x.mod)].map(nom).join(', '), x.lit.length && 'Peut lire ' + [...new Set(x.lit)].map(nom).join(', ')].filter(Boolean).join('. ') + '.';
  // Modifier acces.json permettrait de se nommer administrateur
  const mal = l.filter(x => !x.groupe && (!connu(x.email) || (connu(x.email).acces !== 'admin' && x.mod.some(f => f === '' || f === 'acces.json')))), grp = l.filter(x => x.groupe), bon = l.filter(x => !x.groupe && !mal.includes(x));
  // Projets : les personnes et groupes qui peuvent les lire sans être dans l'équipe
  const prj = []; if ((S.projMoi && ((S.ann || {}).personnes || []).find(x => x.id === S.projMoi) || {}).acces === 'admin') for (const p of S.proj || []) { try { const eq = new Set([p.data.piloteId, ...(p.data.equipe || []).map(e => e.personId)].filter(Boolean).map(i => ((S.ann.personnes.find(x => x.id === i) || {}).email || '').toLowerCase())), adm = new Set(S.ann.personnes.filter(x => x.acces === 'admin').map(x => (x.email || '').toLowerCase())), h = (await K.droits('', p.key)).filter(x => !x.proprio && (x.groupe || (!eq.has(x.email) && !adm.has(x.email)))); if (h.length) prj.push([p.data.nom, [...new Set(h.map(x => x.nom))]]); } catch (e) { prj.push([p.data.nom, null]); } }
  const li = (x, t) => `<div class="note imp"><b>${esc(x.nom)}</b><span class="mut">${x.email ? esc(x.email) + '<br>' : ''}${esc(quoi(x))}</span>${t}</div>`;
  const d = fenetre(`<h2>Contrôle des partages</h2>${mal.length ? `<h3>À régler</h3>${mal.map(x => li(x, `${tag(connu(x.email) ? 'Droit trop large' : 'Non approuvé', 'red')}${!connu(x.email) && x.retirable ? `<span class="wrap"><button type="button" class="b2" data-q="${esc(x.email)}">Fermer le partage</button></span>` : '<span class="mut">À fermer dans SharePoint, sur le dossier « Application Espace » : « Gérer l\'accès ».</span>'}`)).join('')}` : '<p>Aucune personne non approuvée n\'a de partage à son nom.</p>'}
  ${grp.length ? `<h3>Groupes et liens à vérifier</h3>${grp.map(x => li(x, x.mod.some(f => f === '' || f === 'acces.json') ? tag('Peut modifier les accès', 'org') : '')).join('')}<p class="mut">Toute personne de ces groupes a ces droits, même sans être approuvée dans l'Espace. Les groupes de propriétaires du site sont normaux.</p>` : ''}${prj.length ? `<h3>Projets</h3>${prj.map(([n, l]) => `<div class="note imp"><b>${esc(n)}</b><span class="mut">${l ? 'Lisible aussi par : ' + esc(l.join(', ')) : 'Partages illisibles.'}</span></div>`).join('')}<p class="mut">Pour réserver un projet à son équipe, réglez « Gérer l\'accès » sur son dossier dans SharePoint.</p>` : ''}${bon.length ? `<h3>En règle</h3>${bon.map(x => li(x, '')).join('')}` : ''}<div class="wrap fin"><button type="button" class="b2" data-x>Fermer</button></div>`, { large: 1 });
  d.querySelectorAll('[data-q]').forEach(b => { b.onclick = async () => { b.disabled = true; const r = await K.fermeDossier(b.dataset.q).catch(() => [1]); d.close(); if (r.length) dit('SharePoint n\'a pas fermé tous les partages. Réglez-les dans « Gérer l\'accès ».', { mal: 1 }); else { await voirPartages(); dit('Partage fermé.'); } }; });
}
const A = {
  groupe: v => { const g = GROUPES().find(x => x[0] === v), ici = g[3].some(p => p[0] === adresse()); if (ici && !etroit()) { S.ouvert = S.ouvert === '' ? v : ''; rend(); } else { S.ouvert = null; if (etroit() && charge0(g)) va('menu-' + v); else if (ici) rend(); else va(g[3][0][0]); } },
  pop: v => { S.pop = S.pop === v ? '' : v; rend(); const n = S.pop && $('#pop .gr'); if (n) n.focus({ preventScroll: true }); },
  login: () => K.login(), recharge: () => location.reload(), autoriser: v => { if (['a', 't', 'u'].includes(v)) { try { sessionStorage.setItem('essai' + v.toUpperCase(), '1'); } catch (e) { /* sans mémoire */ } dit('Ouverture de Microsoft…'); } return K.autoriser(v); }, va: v => va(v),
  visite: () => { S.pop = ''; rend(); visite(0); }, visSuite: () => visite(VIS.n + 1), visAvant: () => visite(VIS.n - 1), visFin: () => visFin(),
  logout: async () => { if (DEMO || await demandeOui('Se déconnecter ?', 'Vous devrez vous reconnecter avec Microsoft 365.', 'Se déconnecter')) K.logout(); },
  qui: v => { K.qui = v; window.CLASSEMENT.actif = false; BU.vide(); CO.vide(); PI.vide(); CT.vide(); Object.assign(S, { sigA: null, koA: '', annu: null, etatU: '', pers: null, acces: null, sel: null, op: false, listes: {}, suivi: {}, etat: {}, suites: {}, corps: {}, conv: {}, neufs: {}, neufVu: {}, sigEnCours: false, bilan: null, bilanL: false, rdv: null, etatA: '', plan: null, tri: null, arch: null, prop: null, dosLu: false, proj: null, com: null, comMoi: null, demandes: [], box: 'toutes', filtre: 'tout', dossiers: {}, trouve: null, cherche: '', cat: '' }); peints = {}; $('#app').innerHTML = ''; history.replaceState(null, '', location.pathname); demarre(); },
  actualise: async () => { if (S.charge) return; S.charge = true; Object.values(K.fiches || {}).forEach(c => { c.vu = ''; }); if (!S.bilanL) S.bilan = null; rend(); await litTout(); BU.controleRel(); verifieNeufs(); boites().filter(b => S.etat[b.id] === 'ok').forEach(litDossiers); S.fil = {}; if (S.vue === 'gens') { S.etatT = ''; rend(); } if (admin()) await litDemandes(); if (S.vue === 'annuaire') await litAnnuaire(); const [bf, dd] = cible(); if (dd !== 'inbox') await litDossier(dd, bf); dit('À jour.'); },
  onglet: v => { S.onglet = v; rend(); }, box: v => { S.multi = null; S.box = v; if (S.filtre.startsWith('f:')) S.filtre = 'tout'; S.trouve = null; S.cherche = ''; rend(); }, marque: v => { S.marque = v; rend(); }, sem: v => { S.sem = +v ? S.sem + +v : 0; rend(); },
  poubelle: async () => { const va2 = S.filtre === 'deleteditems' && !S.trouve ? 'tout' : 'deleteditems'; Object.assign(S, { multi: null, trouve: null, cherche: '', cat: '', sel: null, filtre: va2, lectP: va2 === 'deleteditems' }); rend(); if (S.lectP) { await litDossier('deleteditems'); S.lectP = false; rend(); } },
  remet: () => remet([courant()]), multiRemet: () => { const l = vus().filter(m => S.multi.has(cleBox(m))); S.multi = null; return l.length && remet(l); },
  multi: () => { S.multi = S.multi ? null : new Set(); rend(); },
  multiTout: () => { const l = vus().map(cleBox), t = l.every(k => S.multi.has(k)); S.multi = new Set(t ? [] : l); rend(); },
  multiSuppr: async () => { const l = vus().filter(m => S.multi.has(cleBox(m))); if (!l.length) return; const p = [...new Set(l.filter(m => m.box !== 'moi').map(m => m.boite))]; if (await demandeOui(l.length > 1 ? `Mettre ${l.length} emails à la corbeille ?` : 'Mettre cet email à la corbeille ?', 'Vous les retrouverez dans les éléments supprimés d\'Outlook.' + (p.length ? ' Boîte partagée concernée : ' + p.join(', ') + '. Toute l\'équipe est concernée.' : ''), 'Mettre à la corbeille')) { S.multi = null; await corbeille(l); } },
  msg: v => { if (S.multi && S.vue === 'messages') { const m0 = vus().find(x => cleBox(x) === v), t = (m0 ? visePar(m0) : []).map(cleBox), tous0 = t.every(k => S.multi.has(k)); t.forEach(k => tous0 ? S.multi.delete(k) : S.multi.add(k)); rend(); return; } const m = [...vus(), ...tous(), ...tous('sentitems'), ...tous('archive'), ...anciens()].find(x => cleBox(x) === v); if (!m) return; if (S.vue !== 'messages') { ouvreCle(m.box, m.cle); return; } ouvreMessage(m); },
  cle: (v, el) => ouvreCle(el.dataset.b, v), projet: v => { ferme(); va('projets', v); }, pub: v => fichePub(v),
  effaceq: () => { S.trouve = null; S.cherche = ''; delete peints.filtres; rend(); },
  plus: async () => { const [bf, d] = cible(); await fais(async () => { for (const b of boites()) { const u = (bf ? b.id === bf : S.box === 'toutes' || S.box === b.id) && (S.suites[b.id] || {})[d]; if (u) { const r = await K.liste(b, d, { suite: u }); S.listes[b.id][d].push(...r.items); S.suites[b.id][d] = r.suite; } } }); },
  retour: () => { S.op = false; S.liens = false; rend(); }, cote: () => { S.liens = !S.liens; rend(); },
  ecrire: () => redaction({}), repondre: () => repond('repondre'), repondreTous: () => repond('repondreTous'), transferer: () => repond('transferer'),
  dosVoir: v => { const f = 'f:moi:' + v; S.multi = null; S.box = 'moi'; S.trouve = null; S.cherche = ''; S.filtre = f; va('messages'); litDossier(v, 'moi'); },
  dosNeuf: () => { const d = fenetre(`<h2>Nouveau dossier</h2>${champ('dn', 'Nom', '', { max: 80 })}<p class="mut">Il est créé dans votre boîte Outlook.</p>${fin2('Créer')}`, { ok: async () => { const n = val(d, 'dn'), e = nomDos(n); if (e) return err(d, e); await idDossier(n); dit('Dossier créé.'); rend(); } }); },
  filOuvre: v => { if (!S.filO.delete(v)) S.filO.add(v); rend(); },
  toutAct: () => { const a = $('#actions'); a.scrollIntoView({ block: 'center' }); const b = a.querySelector('button'); if (b) b.focus({ preventScroll: true }); },
  filTout: () => {
    const m = courant(), l = visePar(m); if (l.length < 2) return; const perso = m.box === 'moi';
    const d = fenetre(`<h2>Les ${l.length} emails de cet échange</h2><p class="mut">Les emails que vous avez envoyés ne bougent pas.${perso ? '' : ' Toute l\'équipe de la boîte est concernée.'}</p><div class="choixd"><button type="button" class="b1 g0" id="fc">${ic('ranger', 18)}${perso ? 'Tout classer' : 'Tout archiver'}</button><button type="button" class="b3 g0" id="fs">${ic('corbeille', 18)}Tout mettre à la corbeille</button></div><div class="wrap fin"><button type="button" class="b2" data-x>Annuler</button></div>`);
    const fait = f => () => { d.close(); setTimeout(() => Promise.resolve(f()).catch(x => dit(erreur(x), { mal: 1 })), 60); };
    d.querySelector('#fc').onclick = fait(async () => { if (!perso) return transfere(l, { fini: 1, vers: () => 'archive', un: '', des: 'emails archivés (' + m.boite + ')' }); const x = await choisit(l); if (x) return classer(l, y => x.nom || propose(y) || propose(m), x); });
    d.querySelector('#fs').onclick = fait(() => corbeille(l));
  },
  classeIci: () => { const m = courant(); return classer([m], () => propose(m)); },
  classeAutre: () => { const m = courant(); return choisit([m]).then(c => c && classer([m], () => c.nom, c)); },
  multiClasse: () => { const l = vus().filter(m => S.multi.has(cleBox(m))); return l.length && choisit(l).then(c => { if (!c) return; S.multi = null; return classer(c.nom ? l : l.filter(propose), c.nom ? () => c.nom : propose, c); }); },
  enReception: () => { const m = courant(); return transfere([m], { vers: () => 'inbox', un: 'Email remis en réception', des: 'emails remis en réception' }).then(() => litBoite(boite(m.box))); },
  convPlus: () => { const m = courant(), k = m.box + '|' + m.conv; S.conv[k].max += 20; rend(); return litTextes(k, boite(m.box)); }, convTout: v => { const m = courant(); S.conv[m.box + '|' + m.conv]['o' + v] = 1; rend(); }, convOuvre: v => { const x = Object.values(S.conv).flatMap(y => y.l || []).find(y => cleBox(y) === v); return x && ouvreMessage(decore(x)); },
  tard: () => formTard(courant()), valid: v => ouvreValid(v), neufOk: v => fais(async () => { await changeN(f => { f.ok = [v, ...(f.ok || [])].slice(0, 800); }); delete S.neufs[v]; }, 'Expéditeur accepté.'), neufOn: () => fais(async () => { const on = !filtreN().on; await changeN(f => { f.on = on; if (on) f.depuis = new Date().toISOString(); }); S.neufVu = {}; await verifieNeufs(); }, 'Réglage enregistré.'),
  progVoir: () => voirProg(), facture: () => formFacture(courant()),
  ecarter: () => { const m = courant(); formEcarte(m.de.email, m.de.nom); }, ecarteAdd: (v, el) => formEcarte(v, el.dataset.n), ecarteFin: v => fais(() => changeEcartes(l => l.filter(x => x !== v)), 'Cet expéditeur n\'est plus écarté.'), propVoir: () => litProp(),
  archVoir: () => litArch(), archLance: v => lanceArch(v), archRemet: () => remetArch(), archOuvre: v => { S.arch.ouv = S.arch.ouv === v ? '' : v; S.arch.max = 40; rend(); }, archPlus: () => { S.arch.max += 60; rend(); },
  planVoir: () => litPlan(), planLance: () => lancePlan(), triVoir: () => litTri(), triLance: () => lanceTri(),
  archiver: () => { const m = courant(); return deplace('archive', 'Message archivé.', m.dossier === 'autre' && m.parent ? m.parent : 'inbox'); }, desarchiver: () => deplace('inbox', 'Message remis en réception.', 'archive').then(() => fais(() => litTout())),
  supprimer: async () => { const m = courant(); if (await demandeOui('Mettre à la corbeille ?', `« ${m.sujet} » ira dans les éléments supprimés d'Outlook.${m.box === 'moi' ? '' : ' Toute l\'équipe de la boîte est concernée.'}`, 'Mettre à la corbeille')) return corbeille([m]); },
  nonlu: () => { const m = courant(); fais(async () => { await K.lu(boite(m.box), m.id, false); patchLocal(m, { lu: false }); S.sel = null; S.op = false; }, 'Marqué non lu.'); },
  pj: v => { const m = courant(), a = S.corps[S.sel].pjs.find(x => x.id === v); lisPj(a, () => K.pieceJointe(boite(m.box), m.id, v), () => A.pjGarde(v)); },
  pjGarde: async v => { const m = courant(), a = S.corps[S.sel].pjs.find(x => x.id === v), sur = /^(application\/(pdf|msword|vnd\.)|image\/(png|jpe?g|gif|webp)$|text\/(plain|csv)$)/i.test(a.type); await fais(async () => { const b = await K.pieceJointe(boite(m.box), m.id, v); const u = URL.createObjectURL(new Blob([b], { type: sur ? a.type : 'application/octet-stream' })), l = document.createElement('a'); l.href = u; l.download = a.nom; l.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); }, 'Pièce jointe téléchargée.'); },
  pjRange: v => {
    const m = courant(), a = S.corps[S.sel].pjs.find(x => x.id === v), nom0 = a.nom.replace(/["*:<>?/\\|#%]/g, ' ').trim();
    if (/\.(exe|msi|bat|cmd|com|scr|js|vbs|ps1|jar|lnk|hta|html?|svg|iso|img|reg)$/i.test(nom0)) return dit('Ce type de fichier peut être dangereux : il ne peut pas être rangé dans un projet.', { mal: 1 });
    const d = fenetre(`<h2>Ranger dans un projet</h2>${champ('kp', 'Projet', m.f.proj || S.proj[0].key, { o: S.proj.map(p => [p.key, p.data.nom]) })}${champ('kd', 'Dossier', /convention|contrat/i.test(nom0) ? 'Conventions' : /pv|compte.?rendu|ordre du jour/i.test(nom0) ? 'Réunions' : 'Divers', { o: DOCS.map(x => [x, x]) })}${champ('kn', 'Nom du fichier', nom0, { max: 180 })}<p class="mut">Toute l'équipe du projet pourra ouvrir ce document.${m.box === 'moi' ? ' Votre email, lui, reste privé.' : ''}</p>${fin2('Ranger')}`, { ok: async () => {
      const k = val(d, 'kp'), nom = val(d, 'kn').replace(/["*:<>?/\\|#%]/g, ' ').trim(), ext = (/\.[a-z0-9]+$/i.exec(nom0) || [''])[0]; if (!nom) return err(d, 'Donnez un nom.'); if (ext && !nom.toLowerCase().endsWith(ext.toLowerCase())) return err(d, 'Gardez la fin du nom : ' + ext);
      await K.depose(k, val(d, 'kd'), nom, await K.pieceJointe(boite(m.box), m.id, v)); await changeProjet(k, () => {}, `a ajouté le document « ${nom} »`).catch(() => {}); await suit(m, f => { if (!f.proj) f.proj = k; }).catch(() => {}); dit('Document rangé dans « ' + projet(k).data.nom + ' », dossier ' + val(d, 'kd') + '.');
    } });
  },
  st: v => suisCour(f => { f.st = v; }), urgent: () => suisCour(f => { f.urgent = !f.urgent; }),
  rdv: () => formRdv(), rdvMsg: () => formRdv(courant()), confie: () => formConfie(courant()), bilanP: v => { S.bilanJ = +v; litBilan(); }, copieBilan: async () => { try { await navigator.clipboard.writeText(texteBilan()); dit('Bilan copié. Vous pouvez le coller dans un document.'); } catch (e) { dit('La copie n\'est pas possible sur cet appareil.', { mal: 1 }); } },
  regle: v => { const r = regles(); const d = fenetre(`<h2>Classement « ${esc(v)} »</h2>${champ('gm', 'Mots ou adresses, séparés par des virgules', r[v] || '', { t: 'texte', n: 5, max: 1500 })}<p class="mut">Un email dont l'expéditeur ou l'objet contient l'un d'eux reçoit cette catégorie. Exemple : mairie, @dieppe.fr</p>${fin2('Enregistrer')}`, { ok: async () => { const t = val(d, 'gm'); await changeAcces(x => { x.regles = Object.assign({}, r, { [v]: t }); }, `a modifié le classement « ${v} »`); dit('Classement enregistré.'); } }); },
  autoClasse: () => fais(() => changeAcces(x => { x.sansClassement = !x.sansClassement; }, S.acces.sansClassement ? 'a activé le classement automatique' : 'a arrêté le classement automatique'), 'Réglage enregistré.'),
  tache: v => formTache(v), tacheMsg: () => formTache('', courant()), pubNew: () => formPub(), pubMsg: () => formPub(courant()),
  tst: (v, el) => fais(() => poseStatut(el.dataset.k, el.dataset.t, v), 'Tâche mise à jour.'),
  modele: v => { const l = modeles(), m = l[v] || { nom: '', texte: 'Bonjour {nom},\n\n\n\nCordialement,' }; const d = fenetre(`<h2>${l[v] ? 'Modifier le modèle' : 'Nouveau modèle'}</h2>${champ('mn', 'Nom', m.nom, { max: 80 })}${champ('mt', 'Texte', m.texte, { t: 'texte', n: 10 })}${fin2('Enregistrer', l[v] ? '<button type="button" class="b3" id="ms">Supprimer</button>' : '')}`, { ok: async () => { const nom = val(d, 'mn'), texte = d.querySelector('#mt').value.trim(); if (!nom || !texte) return err(d, 'Donnez un nom et un texte.'); const n = clone(l); if (l[v]) n[v] = { nom, texte }; else n.push({ nom, texte }); await changeModeles(n); dit('Modèle enregistré.'); } }); const s = d.querySelector('#ms'); if (s) s.onclick = async () => { if (!await demandeOui('Supprimer ce modèle ?', `« ${m.nom} » disparaîtra pour toute l'équipe.`, 'Supprimer')) return; try { await changeModeles(l.filter((x, i) => i !== +v)); d.close(); dit('Modèle supprimé.'); } catch (e) { err(d, erreur(e)); } rend(); }; },
  sigOutlook: async () => { if (S.sigEnCours) return; dit('Recherche dans vos emails envoyés…'); const s = await chercheSig(); if (!s) return dit('Aucune signature avec image trouvée dans vos 30 derniers envois. Créez-la avec « Modifier ».', { mal: 1 }); await fais(() => gardeSig(s), 'Signature reprise d\'Outlook.'); },
  maSig: () => {
    const s = maSig() || {}, neuf = s.modele !== 'classique';
    const v0 = { formule: neuf ? (s.avant || '').split('\n').pop() || 'Bien à vous,' : s.formule, nom: neuf ? nomJoli() : s.nom, fonction: neuf ? (S.moi.fonction ? S.moi.fonction + ' de l\'ASSDCA' : '') : s.fonction, tels: neuf ? S.moi.tels || '' : s.tels, email: neuf ? S.moi.email : s.email, lienT: neuf ? 'Prendre rendez-vous' : s.lienT, lienU: s.lienU || '' };
    const d = fenetre(`<h2>Ma signature</h2><div class="apercu" id="xv"></div>${champ('xf', 'Formule de politesse', v0.formule, { t: 'texte', n: 2, max: 500 })}${champ('xn', 'Nom', v0.nom)}${champ('xo', 'Fonction', v0.fonction)}${champ('xt', 'Téléphones, séparés par /', v0.tels, { ph: '02 00 00 00 00 / 06 00 00 00 00' })}${champ('xm', 'Adresse email', v0.email, { t: 'email' })}${champ('xl', 'Texte du lien (facultatif)', v0.lienT)}${champ('xu', 'Adresse du lien', v0.lienU, { max: 600, ph: 'https://' })}${fin2('Enregistrer')}`, { ok: async () => { const x = lit(), g = x.lienU && window.GUARD.checkUrl(x.lienU, true); if (!x.nom) return err(d, 'Indiquez votre nom.'); if (g) return err(d, 'Lien refusé : ' + g + '.'); if (x.email && !adresseOk(x.email)) return err(d, 'Vérifiez l\'adresse email.'); await gardeSig(Object.assign({ modele: 'classique' }, x)); dit('Signature enregistrée.'); } });
    const lit = () => ({ formule: val(d, 'xf'), nom: val(d, 'xn'), fonction: val(d, 'xo'), tels: val(d, 'xt'), email: val(d, 'xm'), lienT: val(d, 'xl'), lienU: val(d, 'xu') }), voir = () => { d.querySelector('#xv').innerHTML = classique(lit(), S.logo); };
    voir(); d.addEventListener('input', voir);
  },
  signature: v => { const s = signatures().find(x => x.id === v); const d = fenetre(`<h2>Signature « ${esc(s.nom)} »</h2>${champ('gt', 'Texte', s.texte, { t: 'texte', n: 6 })}${fin2('Enregistrer')}`, { ok: async () => { const t = val(d, 'gt'); await changeAcces(x => { x.signatures = clone(signatures()); x.signatures.find(y => y.id === v).texte = t; }, `a modifié la signature « ${s.nom} »`); dit('Signature enregistrée.'); } }); },
  approuve: v => { const x = S.demandes.find(y => y.id === v); if (x) formAcces(x.email, x.nom); }, refuse: async v => { const d = S.demandes.find(x => x.id === v); if (await demandeOui('Refuser la demande ?', d.nom + ' ne verra rien.', 'Refuser')) fais(async () => { await K.oublieDemande(v); S.demandes = S.demandes.filter(x => x.id !== v); }, 'Demande refusée.'); },
  ajoute: () => { const d = fenetre(`<h2>Ajouter une personne</h2>${champ('an', 'Nom')}${champ('ae', 'Adresse Microsoft 365', '', { t: 'email' })}${fin2('Ajouter')}`, { ok: async () => { const nom = val(d, 'an'), email = val(d, 'ae').toLowerCase(); if (!nom || !adresseOk(email)) return err(d, 'Indiquez un nom et une adresse valide.'); if (S.acces.personnes.some(p => p.email === email)) return err(d, 'Cette personne a déjà accès.'); setTimeout(() => { va('acces'); formAcces(email, nom); }, 80); } }); },
  obox: (v, el) => acc(el.dataset.e, p => { p.boites = (p.boites || []).includes(v) ? p.boites.filter(x => x !== v) : [...(p.boites || []), v]; }, 'a changé les boîtes de ' + nomDe(el.dataset.e)),
  omod: async (v, el) => {
    const e = el.dataset.e, p = S.acces.personnes.find(x => x.email === e), ouvert = !p[v];
    const X = { bureau: ['Ouvrir les réunions et échéances ?', `${p.nom} verra toutes les réunions, leurs notes, les décisions et les échéances, et pourra les modifier.`, 'les réunions', 'reunions.json'], conseil: ['Ouvrir la page du conseil ?', `${p.nom} verra son mandat, son parcours et la liste des membres du conseil. À réserver aux administrateurs élus de l'association.`, 'la page du conseil', 'conseil.json'], assemblee: ['Ouvrir l\'assemblée générale ?', `${p.nom} verra toute la préparation et pourra tenir ses propres étapes.`, 'l\'assemblée générale', 'assemblee.json'], cap: ['Ouvrir CAP 2031 ?', `${p.nom} verra tous les chantiers et pourra tenir ceux dont elle ou il est responsable. Ce tableau de bord est interne à l'association.`, 'CAP 2031', 'cap2031.json'] }[v];
    if (!X) return acc(e, x => { x[v] = ouvert; }, 'a changé les accès de ' + nomDe(e));
    if (ouvert && !await demandeOui(X[0], X[1], 'Ouvrir')) return;
    if (!await acc(e, x => { x[v] = ouvert; }, (ouvert ? 'a ouvert ' : 'a fermé ') + X[2] + ' à ' + nomDe(e))) return;
    try { if (ouvert && v === 'bureau' && !S.buT) S.buT = await K.ecrisBureau(Object.assign({}, S.bu, { version: 1 }), null); const pil = v === 'assemblee' || v === 'cap'; if (ouvert && v === 'conseil') await CO.assure(); if (ouvert && pil) await PI.assure(v); if (await (pil ? K.partagePilotage(v, e, ouvert) : v === 'bureau' ? K.partageBureau(e, ouvert) : K.partageConseil(e, ouvert)) === false && !ouvert) throw 0; dit(ouvert ? 'Écran ouvert.' : 'Écran fermé.'); } catch (x) { dit('L\'accès est ' + (ouvert ? 'ouvert' : 'fermé') + ' dans l\'Espace, mais SharePoint n\'a pas suivi : réglez le partage du fichier « ' + X[3] + ' » dans « Application Espace ».', { mal: 1 }); }
  },
  role: async v => { const p = S.acces.personnes.find(x => x.email === v), a = p.acces !== 'admin'; if (await demandeOui(a ? 'Nommer administrateur ?' : 'Retirer l\'administration ?', a ? p.nom + ' pourra ouvrir et retirer des accès, et modifier le dossier « Application Espace » dans SharePoint.' : p.nom + ' redeviendra un membre simple.', 'Confirmer')) fais(async () => finAcces(p.nom, await poseAcces(v, p.nom, Object.assign({}, p, { acces: a ? 'admin' : 'membre' })))); },
  retire: async v => { const p = S.acces.personnes.find(x => x.email === v); if (await demandeOui('Retirer l\'accès ?', p.nom + ' ne verra plus rien dans l\'Espace. Ses droits sur les boîtes partagées se retirent aussi dans Microsoft 365.', 'Retirer')) fais(async () => finAcces(p.nom, await poseAcces(v, p.nom, { acces: 'aucun' }), true)); },
  alOn: () => fais(async () => { const on = !regA().on; if (!on) { while (enA) await new Promise(z => setTimeout(z, 200)); await changeA(f => { f.on = false; f.poses = []; }); for (const x of await K.alertesLis()) await K.alerteOte(x.id); S.sigA = null; dit('Alertes arrêtées, rappels retirés de l\'agenda.'); return; } await changeA(f => { f.on = true; f.poses = []; }); S.sigA = null; await synchroA(true); dit('Alertes actives.'); }),
  alConge: () => { const de = $('#acd').value, a = $('#aca').value; if (!de || !a) return dit('Indiquez les deux dates.', { mal: 1 }); if (a < de || a < today()) return dit('La date de fin doit être après la date de début, et à venir.', { mal: 1 }); if (addDays(de, 366) < a) return dit('Choisissez une période d\'un an au plus.', { mal: 1 }); fais(async () => { await changeA(f => { f.conge = { de, a }; }); await synchroA(true); rend(); }, 'Aucune alerte du ' + court(de) + ' au ' + court(a)); },
  alCongeX: () => fais(async () => { await changeA(f => { delete f.conge; }); await synchroA(true); rend(); }, 'Les alertes reprennent.'),
  alTest: () => fais(async () => { const q = paris(new Date(Date.now() + 6e5)); await K.alertePose({ k: 'test:' + uid() + ':', q, t: 'Essai d\'alerte de l\'Espace ASSDCA', b: 'Si votre téléphone a sonné, tout est bien réglé.' }); dit('Alerte posée pour ' + q.slice(11).replace(':', ' h ') + '. Verrouillez le téléphone et attendez.'); }),
  annuL: () => litAnnuaire(), annuF: v => { S.fAnnu = v; S.maxAnnu = 60; rend(); }, annuPlus: () => { S.maxAnnu = (S.maxAnnu || 60) + 100; rend(); }, annuP: v => formAcces(v),
  copTout: () => { S.copTout = true; rend(); }, partages: () => fais(voirPartages), copie: () => fais(async () => { await sauve(); }, 'Copie de sécurité créée.'), copieR: v => fais(() => formRetour(v)),
  boite: v => { const b = S.acces.boites.find(x => x.id === v) || { nom: '', adresse: '', signature: 'assdca' }; const d = fenetre(`<h2>${v ? 'Boîte partagée' : 'Ajouter une boîte partagée'}</h2>${champ('bn', 'Nom', b.nom, { max: 60 })}${champ('ba', 'Adresse', b.adresse, { t: 'email', ph: 'communication@assdca.fr' })}${champ('bs', 'Signature par défaut', b.signature, { o: signatures().map(s => [s.id, s.nom]) })}${fin2('Enregistrer', v ? '<button type="button" class="b3" id="bx">Retirer de l\'Espace</button>' : '')}`, { ok: async () => { const nom = val(d, 'bn'), adresse = val(d, 'ba').toLowerCase(), signature = val(d, 'bs'); if (!nom || !adresseOk(adresse)) return err(d, 'Indiquez un nom et une adresse valide.'); if (S.acces.boites.some(x => x.adresse === adresse && x.id !== v)) return err(d, 'Cette boîte est déjà ajoutée.'); const id = v || uid(); await changeAcces(x => { const y = x.boites.find(z => z.id === v); if (y) Object.assign(y, { nom, adresse, signature }); else x.boites.push({ id, nom, adresse, signature }); }, `a enregistré la boîte « ${nom} »`); if (K.suiviDir) delete K.suiviDir[id]; await litBoite(boite(id)); dit(S.etat[id] === 'droit' ? 'Boîte ajoutée, mais votre compte n\'a pas encore le droit de l\'ouvrir dans Microsoft 365.' : 'Boîte enregistrée.'); } }); const x = d.querySelector('#bx'); if (x) x.onclick = async () => { if (!await demandeOui('Retirer cette boîte ?', `« ${b.nom} » disparaît de l'Espace. Ses emails restent dans Microsoft 365.`, 'Retirer')) return; try { await changeAcces(y => { y.boites = y.boites.filter(z => z.id !== v); y.personnes.forEach(p => { p.boites = (p.boites || []).filter(z => z !== v); }); }, `a retiré la boîte « ${b.nom} »`); S.box = 'toutes'; d.close(); dit('Boîte retirée.'); } catch (e) { err(d, erreur(e)); } rend(); }; }
};
Object.assign(A, BU.actions, CO.actions, PI.actions, CT.actions);
document.addEventListener('click', e => { if (S.pop && !e.target.closest('[data-a=pop]')) setTimeout(() => popFerme(), 0); });
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; e.preventDefault(); const f = A[b.dataset.a]; if (f) Promise.resolve(f(b.dataset.v, b)).catch(x => dit(erreur(x), { mal: 1 })); });
document.addEventListener('change', e => {
  const c = e.target.dataset && e.target.dataset.c, v = e.target.value; if (!c) return;
  if (c === 'filtre') { S.multi = null; S.filtre = v; S.trouve = null; S.cherche = ''; if (DOSS.includes(v)) litDossier(v); else if (v.startsWith('f:')) { const [bf, id] = cible(); litDossier(id, bf); } rend(); }
  if (c === 'alT') { const k = e.target.dataset.v, on = e.target.checked; fais(async () => { await changeA(f => { f.types = Object.assign({}, f.types, { [k]: on }); if (on) f.poses = (f.poses || []).filter(x => !x.startsWith(k + ':')); }); await synchroA(true); }, 'Réglage enregistré.'); }
  if (c === 'alW') { const on = e.target.checked; fais(async () => { await changeA(f => { f.we = on; }); await synchroA(true); rend(); }, 'Réglage enregistré.'); }
  if (c === 'alH' && /^\d\d:\d\d$/.test(v)) fais(async () => { await changeA(f => { f.heure = v; }); await synchroA(true); }, 'Heure enregistrée.');
  if (c === 'cat') { S.cat = v; rend(); }
  if (c === 'plan') { S.plan.choix[e.target.dataset.v] = v; rend(); } if (c === 'arch') { S.arch.g.find(x => x.k === e.target.dataset.v).choix = v; rend(); } if (c === 'tri') { S.tri.choix[e.target.dataset.v] = v; rend(); }
  if (c === 'resp') suisCour(f => { f.resp = v; }); if (c === 'rel') suisCour(f => { f.rel = v; if (f.st === 'traite' && v) f.st = 'attente'; }); if (c === 'lp') suisCour(f => { f.proj = v; });
  if (c === 'lc') { const m = courant(), O = catsDe(m.box), prem = m.cats.find(x => O.includes(x)), n = [...new Set([...m.cats.filter(x => huit() ? !CATS.includes(x) : x !== prem), ...(v ? [v] : [])])]; fais(async () => { await K.categories(boite(m.box), m.id, n); patchLocal(m, { cats: n }); await suit(m, f => { f.catMain = true; }); }); }
});
document.addEventListener('submit', async e => {
  const f = e.target.dataset && e.target.dataset.f; if (!f) return; e.preventDefault();
  if (f === 'note') { const z = $('#note'), t = z.value.trim(); if (!t) return; const m = courant(); const g = window.GUARD.checkString(t); if (g) return dit('Note refusée par la sécurité : ' + g + '.', { mal: 1 }); if (await fais(() => suit(m, x => { x.notes = [...(x.notes || []), { par: S.moi.nom, le: new Date().toISOString(), t }]; }), 'Note ajoutée.')) { const n = $('#note'); if (n) n.value = ''; } }
  if (f === 'cherche') { S.multi = null; const q = $('#q').value.trim(); if (!q) return A.effaceq(); S.cherche = q; await fais(async () => { const r = await Promise.all(boites().filter(b => S.etat[b.id] === 'ok' && (S.box === 'toutes' || S.box === b.id)).map(b => K.liste(b, 'tous', { cherche: q, n: 100 }).then(x => x.items))); S.trouve = r.flat().sort((a, b) => a.date < b.date ? 1 : -1); S.op = false; }); }
});
window.addEventListener('beforeunload', e => { if (attend || envois || BU.sale() || (fen && fen._o && fen._o.ecrit)) e.preventDefault(); });

/* ---------- Vie de l'application ---------- */
if (!DEMO) {
  // Nouveaux messages toutes les 2 minutes quand la page est visible
  setInterval(() => { if (S.pers && !document.hidden && !fen && !S.charge && !attend && !envois) Promise.all(boites().map(litBoite)).then(() => { BU.controleRel(); return verifieNeufs(); }).catch(() => {}); }, (CFG.delaiLecture || 120) * 1000);
  // À l'ouverture : si le navigateur a gardé une ancienne version, on charge la nouvelle tout de suite
  (async () => { try { const v = (await (await fetch('version.json', { cache: 'no-store' })).json()).version; if (recente(v) && !fen && !attend && sessionStorage.getItem('maj') !== String(v)) { sessionStorage.setItem('maj', v); await fetch(location.pathname, { cache: 'reload' }); location.reload(); } } catch (e) { /* hors ligne */ } })();
  // Retour arrière depuis la page de Microsoft : on repart proprement
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  // Nouvelle version de l'application
  setInterval(async () => { try { const v = await (await fetch('version.json', { cache: 'no-store' })).json(); if (recente(v.version) && !fen) dit('Une nouvelle version est disponible.', { fait: () => location.reload(), nom: 'Mettre à jour' }); } catch (e) { /* hors ligne */ } }, 900000);
  // Déconnexion après 30 minutes sans activité ; un email en cours est d'abord gardé en brouillon
  window.GUARD.idle(30, async () => { if (!S.moi) return; try { if (attend) await attend.part(); await BU.garde(); const f = [...document.querySelectorAll('dialog')].find(x => x._garder); if (f) await f._garder(); } catch (e) { /* le dernier brouillon automatique reste */ } ferme(); K.logout(); });
}
demarre();
})();
