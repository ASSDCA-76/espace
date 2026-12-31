/* Espace ASSDCA : contributions des responsables pour l'assemblée générale.
   Chaque champ (ESS, sécurité civile, communication, finances) a son dossier SharePoint « Application Espace / Contributions / <champ> »,
   partagé seulement avec ses responsables. Un responsable ne voit que ses champs ; le président (administrateur) les voit tous.
   Aucun contenu réel ici : les fiches, photos et exports sont dans SharePoint. */
(function () {
'use strict';
const { esc, today, court, pluriel, clone } = window.O;
const CH = {
  ess: { nom: 'ESS', sous: 'Boutiques solidaires', titre: 'Les Solidaires en 2026' },
  secu: { nom: 'Sécurité civile', sous: 'Secours et dispositifs', titre: 'La sécurité civile en 2026' },
  com: { nom: 'Communication', sous: 'Réseaux et presse', titre: 'La communication en 2026' },
  fin: { nom: 'Finances', sous: 'Rapport financier 2026 et budget 2027', titre: 'Rapport financier 2026' }
};
const ORDRE = ['ess', 'secu', 'com', 'fin'];
const EXEMPLES = { ess: ['Clients accueillis dans les boutiques', 'Tonnes d\'objets revalorisées', 'Bénévoles en boutique'], secu: ['Dispositifs prévisionnels de secours tenus', 'Heures de bénévolat sur le terrain', 'Personnes prises en charge', 'Bénévoles formés ou recyclés'], com: ['Abonnés sur les réseaux', 'Publications', 'Articles de presse'] };
const vide = k => k === 'fin'
  ? { version: 1, fin: true, export: null, totaux: { produits: '', charges: '', resultat: '' }, activites: [], exacts: false, commentaire: '', budget: null, echanges: [], rendu: null, maj: null }
  : { version: 1, chiffres: (EXEMPLES[k] || ['']).map(l => ({ v: '', l })), faits: ['', '', ''], medias: [], objectifs: ['', '', ''], echanges: [], rendu: null, maj: null };

window.CONTRIB = function (c) {
const { S, K, DEMO, ic, tag, dit, erreur, fais, rend, va, fenetre, champ, val, err, fin2, demandeOui, admin } = c, G = window.GUARD;
S.ct = {}; S.ctUrl = {};
const mesChamps = () => admin() ? ORDRE : ORDRE.filter(k => ((S.pers && S.pers.contrib) || []).includes(k));
const peut = () => !!S.pers && mesChamps().length > 0;
const resp = k => (S.acces.personnes || []).filter(p => (p.contrib || []).includes(k));
const echeance = () => S.acces.contribEcheance || '2027-01-31';
const dateL = d => d ? new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ') : '';
const jours = () => Math.round((new Date(echeance() + 'T12:00') - new Date(today() + 'T12:00')) / 864e5);
const sain = (...l) => { for (const t of l) { const g = G.checkString(String(t || '')); if (g) throw { msg: 'Texte refusé par la sécurité : ' + g + '.' }; } };
const prenom = n => String(n || '').trim().split(/\s+/)[0] || '';
const lien = k => location.origin + location.pathname.replace(/index\.html$/, '') + '#contrib-' + k;
const fmtE = v => { const n = parseFloat(String(v).replace(/[\s\u202f€]/g, '').replace(',', '.')); return isNaN(n) ? String(v || '') : n.toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' €'; };

/* ---------- Lecture, enregistrement ---------- */
async function lit(k) {
  const x = S.ct[k] = S.ct[k] || { etat: '' }; if (x.etat === 'lit') return; x.etat = 'lit';
  try {
    const r = await K.lisContrib(k);
    x.data = Object.assign(vide(k), r.data || {}); x.etag = r.etag; x.etat = 'ok'; x.prev = clone(x.data);
    vignettes(k);
  } catch (e) { x.etat = 'ko'; x.err = erreur(e); }
  rend();
}
// Le dossier du champ est créé par l'administrateur, avant d'être partagé
async function assure(k) { const r = await K.lisContrib(k); if (!r.data) { await K.ecrisContrib(k, vide(k), null).catch(e => { if (e.code !== 412) throw e; }); S.ct[k] = null; lit(k); } }
let minuterie = {};
function change(k, fn, tout) {
  const x = S.ct[k]; if (!x || x.etat !== 'ok') return; fn(x.data);
  x.data.maj = { le: new Date().toISOString(), par: S.moi.nom }; x.sale = true; clearTimeout(minuterie[k]);
  minuterie[k] = setTimeout(() => sauve(k), tout ? 0 : 900); if (tout) rend();
}
async function sauve(k) {
  const x = S.ct[k]; if (!x || !x.sale || x.enreg) return; x.enreg = true; x.sale = false;
  try { const g = G.checkSave(x.prev || {}, x.data); if (g) throw { msg: typeof g === 'string' ? g : 'Texte refusé par la sécurité.' }; x.etag = await K.ecrisContrib(k, x.data, x.etag); x.prev = clone(x.data); x.ko = ''; }
  catch (e) {
    if (e.code === 412) {
      // Un autre responsable a enregistré entre-temps : ses changements sont repris, puis les vôtres par-dessus, champ par champ
      const r = await K.lisContrib(k).catch(() => null);
      if (r && r.data) { const mien = x.data, base = x.prev || {}, srv = Object.assign(vide(k), r.data), fus = clone(srv);
        for (const c2 of Object.keys(mien)) if (JSON.stringify(mien[c2]) !== JSON.stringify(base[c2])) fus[c2] = mien[c2];
        x.data = fus; x.etag = r.etag; x.prev = srv; x.sale = true; x.ko = ''; }
      else x.ko = 'La fiche n\'a pas pu être relue. Vos dernières modifications seront renvoyées.';
    }
    else { x.sale = true; x.ko = erreur(e); }
  }
  x.enreg = false; if (x.sale) setTimeout(() => sauve(k), 3000); rend();
}
async function vignettes(k) {
  const x = S.ct[k]; if (!x || !x.data || x.data.fin) return;
  for (const m of x.data.medias || []) if (!S.ctUrl[m.id]) { S.ctUrl[m.id] = 'lit'; try { S.ctUrl[m.id] = await K.vignetteContrib(m.id); } catch (e) { S.ctUrl[m.id] = ''; } rend(); }
}

/* ---------- Avancement ---------- */
function parties(k, d) {
  if (!d) return [0, k === 'fin' ? 3 : 4];
  if (k === 'fin') return [[!!d.export, !!d.exacts, !!(d.commentaire || '').trim() || !!d.budget].filter(Boolean).length, 3];
  return [[(d.chiffres || []).some(x => (x.v || '').trim()), (d.faits || []).some(x => (x || '').trim()), (d.medias || []).some(m => m.droit), (d.objectifs || []).some(x => (x || '').trim())].filter(Boolean).length, 4];
}
const etatDe = (k, d) => !d ? ['Pas encore ouverte', 'gry'] : d.rendu ? ['Rendue', 'grn'] : parties(k, d)[0] ? ['En cours', 'org'] : ['À commencer', 'gry'];
const nb = () => admin() ? ORDRE.filter(k => S.ct[k] && S.ct[k].data && S.ct[k].data.rendu && !(S.ct[k].data.vu)).length : mesChamps().filter(k => !(S.ct[k] && S.ct[k].data && S.ct[k].data.rendu)).length;

/* ---------- Écran principal ---------- */
function vue() {
  const l = mesChamps(); l.forEach(k => { if (!S.ct[k]) setTimeout(() => lit(k), 0); });
  const a = S.arg || '';
  if (a === 'responsables' && admin()) return vResponsables();
  if (a.startsWith('apercu-') && l.includes(a.slice(7))) return vApercu(a.slice(7));
  if (l.includes(a)) return vFiche(a);
  return admin() ? vSuivi() : l.length === 1 ? vFiche(l[0]) : vChoix(l);
}
const entete = (t, s, droite = '') => `<header class="tete"><div><h1>${t}</h1>${s ? `<p class="mut">${s}</p>` : ''}</div>${droite}</header>`;
function vChoix(l) {
  return entete('Mes fiches pour l\'assemblée', 'Vous tenez plusieurs champs. Choisissez la fiche à compléter.') + `<div class="pile">${l.map(k => { const d = (S.ct[k] || {}).data, [n, t] = parties(k, d), e = etatDe(k, d); return `<a class="card pad ct-lien" href="#contrib-${k}"><span class="g"><b>${CH[k].nom}</b><span class="mut">${CH[k].sous}</span></span>${tag(e[0], e[1])}<span class="mut">${n} / ${t}</span></a>`; }).join('')}</div>`;
}

/* ---------- Fiche d'un champ ---------- */
function vFiche(k) {
  const x = S.ct[k] || {}; if (x.etat !== 'ok') return entete('Ma fiche – ' + CH[k].nom) + (x.etat === 'ko' ? `<section class="card pad"><p>La fiche n'a pas pu être lue (${esc(x.err || '')}).</p><button type="button" class="b1" data-a="ctLit" data-v="${k}">Réessayer</button></section>` : '<p class="mut vide">Lecture de la fiche…</p>');
  const d = x.data, [n, t] = parties(k, d), e = etatDe(k, d), autres = resp(k).filter(p => p.email !== S.moi.email), ro = !!d.rendu;
  const retour = admin() ? `<a class="b2" href="#contrib">${ic('bas', 16)}Suivi des contributions</a>` : mesChamps().length > 1 ? `<a class="b2" href="#contrib">Mes fiches</a>` : '';
  const tete = `<div class="ct-tete"><div><p class="ct-k">Assemblée générale du 13 février 2027</p><h1>${CH[k].nom}</h1><p class="mut">${esc(CH[k].sous)}${autres.length ? ` · avec ${autres.map(p => esc(p.nom)).join(', ')}` : ''}</p></div>
    <div class="ct-etat">${tag(e[0], e[1])}<span class="mut">${n} partie${n > 1 ? 's' : ''} sur ${t}</span><span class="ct-ech">${jours() >= 0 ? 'À rendre le ' + dateL(echeance()) : 'Date limite passée (' + dateL(echeance()) + ')'}</span></div></div>`;
  const corps = k === 'fin' ? ficheFin(k, d, ro) : ficheStd(k, d, ro);
  const bas = `<div class="ct-bas"><a class="b2" href="#contrib-apercu-${k}">${ic('oeil', 18)}Voir l'aperçu de mes diapositives</a>${ro ? `<span class="ct-rendu">${ic('coche', 18)}Fiche rendue le ${court(d.rendu.le)} par ${esc(d.rendu.par)}</span><button type="button" class="b2" data-a="ctReouvre" data-v="${k}">La modifier</button>` : `<button type="button" class="b1" data-a="ctRend" data-v="${k}">Rendre ma fiche</button>`}</div>
    <p class="mut ct-auto">${x.enreg ? 'Enregistrement…' : x.ko ? '' : d.maj ? 'Enregistré automatiquement' + (d.maj.par !== S.moi.nom ? ' (dernière modification : ' + esc(d.maj.par) + ')' : '') + '.' : 'Chaque modification est enregistrée automatiquement.'} Vous pourrez encore la modifier jusqu'au ${dateL(echeance())}.</p>
    ${x.ko ? `<div class="avis mal"><span>${esc(x.ko)}</span></div>` : ''}`;
  return `<div class="ct">${retour ? `<div class="wrap">${retour}</div>` : ''}${tete}${corps}${echanges(k, d)}${bas}</div>`;
}
const bloc = (num, titre, ok, aide, html) => `<section class="card pad ct-bloc"><div class="entre"><h2><span class="ct-n">${num}</span>${titre}</h2>${ok === true ? tag('Rempli', 'grn') : ok ? tag(ok, 'org') : tag('À faire', 'gry')}</div>${aide ? `<p class="mut">${aide}</p>` : ''}${html}</section>`;
function ficheStd(k, d, ro) {
  const dis = ro ? ' disabled' : '';
  const chiffres = `<div class="ct-chiffres">${d.chiffres.map((x, i) => `<div class="ct-ch"><input id="ct-cv-${k}-${i}" data-ct="cv" data-k="${k}" data-i="${i}" value="${esc(x.v)}" placeholder="0" inputmode="numeric" aria-label="Valeur"${dis}><input id="ct-cl-${k}-${i}" data-ct="cl" data-k="${k}" data-i="${i}" value="${esc(x.l)}" placeholder="Libellé" aria-label="Libellé"${dis}>${ro ? '' : `<button type="button" class="ro" data-a="ctOteCh" data-v="${k}|${i}" aria-label="Retirer ce chiffre">×</button>`}</div>`).join('')}</div>${ro || d.chiffres.length >= 6 ? '' : `<button type="button" class="b2" data-a="ctAjCh" data-v="${k}">${ic('plus', 16)}Ajouter un chiffre</button>`}`;
  const faits = `<div class="pile1">${d.faits.map((x, i) => `<textarea id="ct-fait-${k}-${i}" data-ct="fait" data-k="${k}" data-i="${i}" rows="2" maxlength="220" placeholder="Fait marquant n° ${i + 1}, en une phrase"${dis}>${esc(x)}</textarea>`).join('')}</div>`;
  const nonOk = d.medias.filter(m => !m.droit).length;
  const medias = `<div class="ct-medias">${d.medias.map((m, i) => { const u = S.ctUrl[m.id]; return `<figure class="ct-m${m.droit ? '' : ' sans'}"><div class="ct-mi">${u && u !== 'lit' ? `<img src="${u}" alt="">` : `<span>${m.type === 'video' ? '🎬' : '🖼️'}</span>`}${m.type === 'video' ? '<span class="ct-vid">▶ vidéo</span>' : ''}</div>
      <figcaption><span class="ct-nom" title="${esc(m.nom)}">${esc(m.nom)}</span><label class="case"><input type="checkbox" id="ct-droit-${k}-${i}" data-ct="droit" data-k="${k}" data-i="${i}"${m.droit ? ' checked' : ''}${dis}><span>Droit à l'image recueilli</span></label>${m.droit ? '' : '<span class="mut">Sans cette case, elle ne sera pas projetée.</span>'}${ro ? '' : `<button type="button" class="ln" data-a="ctOteM" data-v="${k}|${i}">Retirer</button>`}</figcaption></figure>`; }).join('')}</div>
    ${ro ? '' : `<label class="b2 ct-dep">${ic('plus', 16)}Ajouter des photos ou vidéos<input type="file" data-ct="media" data-k="${k}" accept="image/*,video/*" multiple hidden></label>`}
    <p class="mut ct-mineur">Mineurs, comme Les Cadets de l'ASSDCA : l'accord écrit des parents est obligatoire avant de cocher la case.</p>`;
  const obj = `<div class="pile1">${d.objectifs.map((x, i) => `<textarea id="ct-obj-${k}-${i}" data-ct="obj" data-k="${k}" data-i="${i}" rows="2" maxlength="220" placeholder="Objectif 2027 n° ${i + 1}"${dis}>${esc(x)}</textarea>`).join('')}</div>`;
  return bloc(1, 'Chiffres clés 2026', d.chiffres.some(x => x.v.trim()) || '', 'Ils deviennent les grands chiffres de vos diapositives. Six au plus.', chiffres)
    + bloc(2, 'Faits marquants', d.faits.some(x => x.trim()) || '', 'Trois au maximum, une phrase chacun.', faits)
    + bloc(3, 'Photos et vidéos', d.medias.length ? (nonOk ? pluriel(nonOk, 'à vérifier', 'à vérifier') : true) : '', 'Rangées dans SharePoint, dossier ' + CH[k].nom + '. Seuls le président et les responsables de ce champ les voient.', medias)
    + bloc(4, 'Objectifs 2027', d.objectifs.some(x => x.trim()) || '', 'Ce que vous voulez réussir l\'an prochain, en une phrase chacun.', obj);
}
function ficheFin(k, d, ro) {
  const dis = ro ? ' disabled' : '';
  const exp = d.export ? `<div class="li"><span class="g"><b>${esc(d.export.nom)}</b><span class="mut">Déposé le ${court(d.export.le)} par ${esc(d.export.par)}</span></span>${ro ? '' : `<label class="b2">Remplacer<input type="file" data-ct="export" data-k="${k}" accept=".xlsx,.csv" hidden></label>`}</div>`
    : ro ? '<p class="mut">Aucun export déposé.</p>' : `<label class="b1 ct-dep">${ic('plus', 16)}Déposer l'export AssoConnect<input type="file" data-ct="export" data-k="${k}" accept=".xlsx,.csv" hidden></label>`;
  const T = d.totaux, tot = `<div class="ct-tot">${[['produits', 'Produits'], ['charges', 'Charges'], ['resultat', 'Résultat']].map(([c2, l]) => `<label><span>${l}</span><input id="ct-tot-${k}-${c2}" data-ct="tot" data-k="${k}" data-c="${c2}" value="${esc(T[c2])}" inputmode="decimal" placeholder="0"${dis}></label>`).join('')}</div>
    <h3 class="ct-h3">Par activité <span class="mut">(facultatif)</span></h3><div class="ct-act">${d.activites.map((a, i) => `<div class="ct-ch"><input id="ct-an-${k}-${i}" data-ct="an" data-k="${k}" data-i="${i}" value="${esc(a.nom)}" placeholder="Activité"${dis}><input id="ct-ap-${k}-${i}" data-ct="ap" data-k="${k}" data-i="${i}" value="${esc(a.produits)}" placeholder="Produits"${dis}><input id="ct-ac-${k}-${i}" data-ct="ac" data-k="${k}" data-i="${i}" value="${esc(a.charges)}" placeholder="Charges"${dis}>${ro ? '' : `<button type="button" class="ro" data-a="ctOteA" data-v="${k}|${i}" aria-label="Retirer">×</button>`}</div>`).join('')}</div>
    ${ro ? '' : `<button type="button" class="b2" data-a="ctAjA" data-v="${k}">${ic('plus', 16)}Ajouter une activité</button>`}
    <label class="case ct-exact"><input type="checkbox" id="ct-exacts-${k}" data-ct="exacts" data-k="${k}"${d.exacts ? ' checked' : ''}${dis}><span><b>Les totaux sont exacts</b><br><span class="mut">Ils passeront tels quels sur les diapositives.</span></span></label>`;
  const bud = `<label for="ct-com">Commentaire pour l'assemblée</label><textarea id="ct-com" data-ct="com" data-k="${k}" rows="4" maxlength="1200" placeholder="Ce qu'il faut retenir de l'exercice 2026 et les grandes lignes du budget 2027"${dis}>${esc(d.commentaire)}</textarea>
    ${d.budget ? `<div class="li"><span class="g"><b>${esc(d.budget.nom)}</b><span class="mut">Budget prévisionnel 2027, déposé le ${court(d.budget.le)}</span></span>${ro ? '' : `<label class="b2">Remplacer<input type="file" data-ct="budget" data-k="${k}" accept=".xlsx,.csv,.pdf" hidden></label>`}</div>` : ro ? '' : `<label class="b2 ct-dep">${ic('plus', 16)}Déposer le budget prévisionnel 2027<input type="file" data-ct="budget" data-k="${k}" accept=".xlsx,.csv,.pdf" hidden></label>`}`;
  return bloc(1, 'Export AssoConnect', d.export ? true : '', 'Le compte de résultat 2026 exporté d\'AssoConnect, en Excel ou CSV. Il est rangé dans SharePoint, dossier Finances, et n\'est visible que du président et des responsables des finances.', exp)
    + bloc(2, 'Ce que l\'Espace en a lu', d.exacts ? true : d.export ? 'À vérifier' : '', 'Les totaux sont lus dans l\'export quand c\'est possible. Vérifiez-les ou saisissez-les avant qu\'ils ne passent sur les diapositives.', tot)
    + bloc(3, 'Commentaire et budget 2027', (d.commentaire || '').trim() || d.budget ? true : '', '', bud)
    + '<p class="mut">Les vérificateurs aux comptes peuvent recevoir un accès en lecture : demandez-le au président.</p>';
}
function echanges(k, d) {
  return `<section class="card pad ct-bloc"><h2>Échanges sur la fiche</h2><div class="ct-fil">${(d.echanges || []).map(m => `<div class="ct-msg${m.par === S.moi.nom ? ' moi' : ''}"><b>${esc(m.par)}</b><span class="mut"> · ${court(m.le)}</span><p>${esc(m.t)}</p></div>`).join('') || '<p class="mut">Une question, une précision ? Écrivez ici : le président et les responsables du champ le verront.</p>'}</div>
    <form class="ct-ecrit" data-ctf="msg" data-k="${k}"><label class="sr" for="ct-msg-${k}">Votre message</label><input id="ct-msg-${k}" maxlength="500" placeholder="Écrire un message" autocomplete="off"><button type="submit" class="b2">Envoyer</button></form></section>`;
}

/* ---------- Aperçu des diapositives : ce que verra la salle ---------- */
function diapos(k, d) {
  const l = [], h = (s, x) => `<div class="ct-d"><div class="ct-dh"><span>ASSDCA · Assemblée générale 2027</span></div><div class="ct-dc"><p class="ct-dk">${s}</p>${x}</div></div>`;
  if (k === 'fin') {
    const T = d.totaux;
    if (T.produits || T.charges || T.resultat) l.push(['Compte de résultat', h('Rapport financier 2026', `<h2>Compte de résultat 2026</h2><div class="ct-dg">${[['Produits', T.produits], ['Charges', T.charges], ['Résultat', T.resultat]].map(([a, b]) => `<div><b>${esc(fmtE(b))}</b><span>${a}</span></div>`).join('')}</div>`)]);
    if (d.activites.some(a => a.nom)) l.push(['Par activité', h('Rapport financier 2026', `<h2>Par activité</h2><table class="ct-dt"><tr><th></th><th>Produits</th><th>Charges</th></tr>${d.activites.filter(a => a.nom).map(a => `<tr><td>${esc(a.nom)}</td><td>${esc(fmtE(a.produits))}</td><td>${esc(fmtE(a.charges))}</td></tr>`).join('')}</table>`)]);
    if ((d.commentaire || '').trim()) l.push(['Commentaire', h('Rapport financier 2026', `<h2>À retenir</h2><p class="ct-dp">${esc(d.commentaire)}</p>`)]);
    return l;
  }
  const ch = d.chiffres.filter(x => (x.v || '').trim());
  if (ch.length) l.push(['Chiffres clés', h('Rapport d\'activité 2026', `<h2>${esc(CH[k].titre)}</h2><div class="ct-dg n${Math.min(ch.length, 6)}">${ch.map(x => `<div><b>${esc(x.v)}</b><span>${esc(x.l)}</span></div>`).join('')}</div>`)]);
  const f = d.faits.filter(x => (x || '').trim()), ph = d.medias.filter(m => m.droit && m.type !== 'video' && S.ctUrl[m.id] && S.ctUrl[m.id] !== 'lit').slice(0, 3);
  if (f.length || ph.length) l.push(['Faits marquants et photos', h('Rapport d\'activité 2026', `<h2>Faits marquants</h2><div class="ct-df"><ul>${f.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${ph.length ? `<div class="ct-dph n${ph.length}">${ph.map(m => `<img src="${S.ctUrl[m.id]}" alt="">`).join('')}</div>` : ''}</div>`)]);
  const o = d.objectifs.filter(x => (x || '').trim());
  if (o.length) l.push(['Objectifs', h('Perspectives', `<h2>Objectifs 2027</h2><ol class="ct-do">${o.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`)]);
  return l;
}
function vApercu(k) {
  const x = S.ct[k] || {}; if (x.etat !== 'ok') return '<p class="mut vide">Lecture de la fiche…</p>';
  const d = x.data, l = diapos(k, d), cachees = (d.medias || []).filter(m => !m.droit);
  const manque = k === 'fin' ? [] : [[!d.chiffres.some(y => (y.v || '').trim()), 'Chiffres clés', 1], [!d.faits.some(y => (y || '').trim()) && !d.medias.some(m => m.droit), 'Faits marquants et photos', 2], [!d.objectifs.some(y => (y || '').trim()), 'Objectifs', 4]].filter(y => y[0]);
  return `<div class="ct"><div class="wrap"><a class="b2" href="#contrib-${k}">${ic('bas', 16)}Revenir à ma fiche</a></div>${entete('Aperçu de mes diapositives', esc(CH[k].nom) + ' · ce que verra la salle le 13 février. L\'aperçu se met à jour à chaque modification de la fiche. Seules les photos avec le droit à l\'image y figurent.')}
    <div class="ct-apercu">${l.map(([t, html], i) => `<figure>${html}<figcaption>Diapositive ${i + 1} · ${t}</figcaption></figure>`).join('') || '<p class="mut">Remplissez votre fiche : les diapositives apparaîtront ici.</p>'}
    ${manque.map(([, t, n]) => `<figure class="ct-attente"><div class="ct-d vide"><span>Cette diapositive apparaîtra quand la partie ${n} sera remplie.</span></div><figcaption>${t}</figcaption></figure>`).join('')}</div>
    ${cachees.length ? `<div class="avis"><span>${cachees.map(m => '« ' + esc(m.nom) + ' »').join(', ')} n'${cachees.length > 1 ? 'apparaissent' : 'apparaît'} pas : le droit à l'image n'est pas coché.</span></div>` : ''}</div>`;
}

/* ---------- Suivi du président ---------- */
function vSuivi() {
  const rendues = ORDRE.filter(k => ((S.ct[k] || {}).data || {}).rendu).length;
  const med = ORDRE.reduce((n, k) => n + (((S.ct[k] || {}).data || {}).medias || []).length, 0), sans = ORDRE.reduce((n, k) => n + (((S.ct[k] || {}).data || {}).medias || []).filter(m => !m.droit).length, 0);
  const lignes = ORDRE.map(k => { const x = S.ct[k] || {}, d = x.data, [n, t] = parties(k, d), e = etatDe(k, d), r = resp(k);
    return `<tr><td><b>${CH[k].nom}</b><br><span class="mut">${esc(CH[k].sous)}</span></td><td>${r.map(p => esc(p.nom)).join(', ') || '<span class="mut">Aucun responsable</span>'}</td><td><div class="ct-barre"><i style="width:${Math.round(n / t * 100)}%"></i></div><span class="mut">${n} / ${t}</span></td><td>${x.etat === 'ok' ? tag(e[0], e[1]) : x.etat === 'ko' ? tag('Illisible', 'red') : '…'}</td>
      <td class="ct-act2"><a class="b2" href="#contrib-${k}">Ouvrir la fiche</a>${r.length && d && !d.rendu ? `<button type="button" class="ln" data-a="ctRelance" data-v="${k}">Relancer</button>` : ''}</td></tr>`; }).join('');
  return `<div class="ct">${entete('Contributions des responsables', 'Assemblée générale du 13 février 2027 · Grand Casino de Dieppe', `<div class="wrap"><a class="b2" href="#contrib-responsables">${ic('conseil', 16)}Gérer les responsables</a><button type="button" class="b1" data-a="ctDiapos">${ic('oeil', 16)}Préparer les diapositives</button></div>`)}
    <div class="ct-kpi"><div class="card pad"><b>${rendues} / 4</b><span>fiche${rendues > 1 ? 's' : ''} rendue${rendues > 1 ? 's' : ''}</span></div><div class="card pad"><b>${Math.max(0, jours())} jour${jours() > 1 ? 's' : ''}</b><span>avant la date limite du ${dateL(echeance())}</span><button type="button" class="ln" data-a="ctEch">Changer la date</button></div><div class="card pad"><b>${med}</b><span>photos et vidéos déposées</span></div><div class="card pad${sans ? ' ct-alerte' : ''}"><b>${sans}</b><span>sans droit à l'image</span></div></div>
    <section class="card ct-tab"><table><thead><tr><th>Champ</th><th>Responsables</th><th>Avancement</th><th>État</th><th></th></tr></thead><tbody>${lignes}</tbody></table></section>
    <section class="card pad ct-bloc"><h2>Préparer les diapositives</h2><p class="mut">Chaque fiche devient une partie de la présentation : chiffres clés, faits marquants avec les photos autorisées, objectifs ; pour les finances, le compte de résultat. « Préparer les diapositives » ouvre l'impression : choisissez « Enregistrer au format PDF ». Le PDF se charge ensuite dans la régie de l'application de vote, ou s'intègre à la présentation de l'assemblée.</p>
      <div class="wrap">${ORDRE.map(k => { const d = (S.ct[k] || {}).data; return tag(CH[k].nom + (d && d.rendu ? ' prête' : ' en attente'), d && d.rendu ? 'grn' : 'gry'); }).join(' ')}</div></section></div>`;
}

/* ---------- Responsables : choisis dans l'annuaire, approuvés ici ---------- */
function vResponsables() {
  const r = k => resp(k);
  return `<div class="ct"><div class="wrap"><a class="b2" href="#contrib">${ic('bas', 16)}Suivi des contributions</a></div>${entete('Responsables des contributions', 'Plusieurs responsables par champ. Chacun ne voit que la fiche de ses champs. Les ajouter ici leur ouvre l\'Espace : aucune autre page ne leur est montrée.')}
    <div class="pile">${ORDRE.map(k => `<section class="card pad ct-bloc"><div class="entre"><h2>${CH[k].nom} <span class="mut">· ${esc(CH[k].sous)}</span></h2><button type="button" class="b1" data-a="ctAjR" data-v="${k}">${ic('plus', 16)}Ajouter depuis l'annuaire</button></div>
      ${r(k).length ? r(k).map(p => `<div class="li"><span class="av">${esc(window.O.initiales(p.nom))}</span><span class="g"><b>${esc(p.nom)}</b><span class="mut">${esc(p.email)}${(p.contribLien || {})[k] ? ' · lien envoyé le ' + court(p.contribLien[k]) : ' · lien pas encore envoyé'}</span></span><span class="wrap"><button type="button" class="b2" data-a="ctLien" data-v="${k}|${esc(p.email)}">${(p.contribLien || {})[k] ? 'Renvoyer le lien' : 'Envoyer le lien'}</button><button type="button" class="ln" data-a="ctOteR" data-v="${k}|${esc(p.email)}">Retirer</button></span></div>`).join('') : '<p class="mut">Aucun responsable pour l\'instant.</p>'}</section>`).join('')}</div>
    <p class="mut esp">Le lien mène directement à la fiche. La personne se connecte avec son compte Microsoft 365 de l'association. Le mode d'emploi peut être joint à l'email.</p></div>`;
}
async function ajouteResp(k) {
  await c.litGens(); const l = c.gens().filter(x => !resp(k).some(p => p.email === x.email));
  let q = ''; const d = fenetre(`<h2>Responsable – ${CH[k].nom}</h2><p class="mut">Choisissez une personne de l'annuaire Microsoft 365 de l'association.</p><label for="ctq">Chercher</label><input id="ctq" type="search" autocomplete="off" placeholder="Nom ou adresse"><div class="ct-annu" id="ctl"></div>${fin2('Fermer')}`, { ok: () => true });
  const peint = () => { const s = q.toLowerCase(); d.querySelector('#ctl').innerHTML = l.filter(x => !s || (x.nom + ' ' + x.email).toLowerCase().includes(s)).slice(0, 40).map(x => `<button type="button" class="li" data-e="${esc(x.email)}" data-n="${esc(x.nom)}"><span class="av">${esc(window.O.initiales(x.nom))}</span><span class="g"><b>${esc(x.nom)}</b><span class="mut">${esc(x.email)}</span></span></button>`).join('') || '<p class="mut">Personne ne correspond.</p>'; };
  d.querySelector('#ctq').oninput = e => { q = e.target.value; peint(); }; peint();
  d.querySelector('#ctl').onclick = async e => { const b = e.target.closest('[data-e]'); if (!b) return; d.close(); await poseResp(k, b.dataset.e, b.dataset.n, true); };
}
async function poseResp(k, email, nom, ajout) {
  const p = S.acces.personnes.find(x => x.email === email), l = new Set((p && p.contrib) || []);
  if (ajout) l.add(k); else l.delete(k);
  const o = p ? { acces: p.acces, boites: p.boites || [], projets: p.projets, com: p.com, bureau: p.bureau, conseil: p.conseil, assemblee: p.assemblee, cap: p.cap, contrib: [...l] } : { acces: 'membre', boites: [], contrib: [...l] };
  if (!ajout && p && !l.size && !p.projets && !p.com && !p.bureau && !p.conseil && !p.assemblee && !p.cap && !(p.boites || []).length && p.acces !== 'admin' && await demandeOui('Retirer aussi l\'accès à l\'Espace ?', nom + ' n\'a plus aucune autre page dans l\'Espace.', 'Retirer l\'accès')) o.acces = 'aucun';
  await fais(async () => { if (ajout) await assure(k); const r = await c.poseAcces(email, nom, o); if (r.ko && r.ko.length) throw { msg: 'SharePoint n\'a pas suivi : ' + r.ko.join(', ') + '.' }; }, ajout ? nom + ' est responsable « ' + CH[k].nom + ' ».' : nom + ' n\'est plus responsable « ' + CH[k].nom + ' ».');
  if (ajout && S.etat.moi === 'ok' && await demandeOui('Envoyer le lien maintenant ?', 'Un email part depuis votre boîte vers ' + email + ', avec le lien direct vers sa fiche.', 'Préparer l\'email')) envoieLien(k, email);
}
function texteLien(k, p) {
  return `Bonjour ${prenom(p.nom)},\n\nPour préparer l'assemblée générale du 13 février 2027, je vous propose de tenir la fiche « ${CH[k].nom} » dans l'Espace ASSDCA. Elle servira à construire les diapositives présentées en séance.\n\n${k === 'fin' ? 'Vous y déposerez l\'export AssoConnect du compte de résultat 2026, vérifierez les totaux et ajouterez un commentaire et le budget prévisionnel 2027.' : 'Vous y indiquerez les chiffres clés de 2026, trois faits marquants, des photos ou vidéos (avec le droit à l\'image) et les objectifs 2027.'}\n\nVotre fiche : ${lien(k)}\nConnectez-vous avec votre compte Microsoft 365 de l'association. Vous ne verrez que cette fiche.\n\nMerci de la rendre au plus tard le ${dateL(echeance())}. L'aperçu vous montre à tout moment ce que verra la salle.\n\nMerci pour votre aide,`;
}
function envoieLien(k, email) {
  const p = S.acces.personnes.find(x => x.email === email) || { nom: email, email };
  if (S.etat.moi !== 'ok') return dit('Autorisez d\'abord vos emails pour pouvoir envoyer le lien.', { mal: 1 });
  const d = fenetre(`<h2>Lien vers la fiche « ${CH[k].nom} »</h2><p class="mut">À ${esc(p.nom)}, ${esc(email)}. Envoyé depuis votre boîte.</p>${champ('ctlo', 'Objet', 'Assemblée générale : votre fiche « ' + CH[k].nom + ' » dans l\'Espace ASSDCA', { max: 250 })}${champ('ctlt', 'Message', texteLien(k, p), { t: 'texte', n: 14, max: 5000 })}${fin2('Envoyer')}`, { large: true, ecrit: true, ok: async x => {
    const o = val(x, 'ctlo'), t = val(x, 'ctlt'); if (!o || !t) return err(x, 'Complétez l\'objet et le message.'); sain(o, t);
    await c.previens(email, o, t);
    await c.changeAcces(a => { const q = a.personnes.find(y => y.email === email); if (q) q.contribLien = Object.assign({}, q.contribLien, { [k]: today() }); }, 'a envoyé le lien « ' + CH[k].nom + ' » à ' + p.nom);
    dit(DEMO ? 'Envoi simulé de l\'email.' : 'Email envoyé à ' + p.nom + '.');
  } });
  return d;
}

/* ---------- Diapositives pour l'impression (PDF 16:9) ---------- */
async function prepareDiapos() {
  await Promise.all(ORDRE.map(k => S.ct[k] && S.ct[k].etat === 'ok' ? null : lit(k)));
  await Promise.all(ORDRE.map(k => vignettes(k)));
  const l = ORDRE.flatMap(k => { const d = (S.ct[k] || {}).data; return d ? diapos(k, d).map(x => x[1]) : []; });
  if (!l.length) return dit('Aucune fiche n\'a encore de contenu.', { mal: 1 });
  let z = document.getElementById('ct-print'); if (!z) { z = document.createElement('div'); z.id = 'ct-print'; document.body.appendChild(z); }
  z.innerHTML = l.join(''); document.body.classList.add('ct-imprime');
  setTimeout(() => { window.print(); setTimeout(() => { document.body.classList.remove('ct-imprime'); z.innerHTML = ''; }, 500); }, 400);
}

/* ---------- Saisie : enregistrement automatique ---------- */
const num = (s, d) => { const m = String(s).replace(/\u202f/g, ' ').match(/-?\d[\d\s]*(?:[.,]\d+)?/g); return m ? String(+m[m.length - 1].replace(/\s/g, '').replace(',', '.')) : d; };
// Totaux lus dans l'export : lignes « Total produits », « Total charges », « Résultat »
function litTotaux(rows) {
  const t = {}, n = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  for (const r of rows) { const lab = n(r.find(x => /[a-z]/i.test(String(x || ''))) || ''), v = [...r].reverse().find(x => /\d/.test(String(x || '')) && !/[a-z]/i.test(String(x)));
    if (!v) continue; if (/total.*produit/.test(lab) && !t.produits) t.produits = num(v); else if (/total.*charge/.test(lab) && !t.charges) t.charges = num(v); else if (/^resultat|resultat (net|de l.exercice)|excedent|deficit/.test(lab) && !t.resultat) t.resultat = num(v); }
  if (t.produits && t.charges && !t.resultat) t.resultat = String(Math.round((+t.produits - +t.charges) * 100) / 100);
  return t;
}
async function depose(k, f, quoi) {
  const x = S.ct[k]; if (!x || x.etat !== 'ok') return;
  if (f.size > 250e6) return dit(f.name + ' dépasse 250 Mo.', { mal: 1 });
  dit('Envoi de ' + f.name + '…');
  const it = await K.deposeContrib(k, f.name, f);
  if (quoi === 'media') { change(k, d => { d.medias.push({ id: it.id, nom: it.nom || f.name, type: /^video/.test(f.type) ? 'video' : 'image', droit: false }); }, true); vignettes(k); return; }
  const info = { id: it.id, nom: it.nom || f.name, le: today(), par: S.moi.nom };
  if (quoi === 'budget') return change(k, d => { d.budget = info; }, true);
  let tot = {};
  try { if (/\.csv$/i.test(f.name)) { const t = await f.text(), sep = (t.split('\n')[0].match(/;/g) || []).length >= (t.split('\n')[0].match(/,/g) || []).length ? ';' : ','; tot = litTotaux(t.split(/\r?\n/).map(l => l.split(sep).map(y => y.replace(/^"|"$/g, '')))); }
    else if (window.LIRE_XLSX) tot = litTotaux(await window.LIRE_XLSX(await f.arrayBuffer())); } catch (e) { /* lecture impossible : saisie à la main */ }
  change(k, d => { d.export = info; d.exacts = false; Object.keys(tot).forEach(c2 => { if (tot[c2]) d.totaux[c2] = tot[c2]; }); }, true);
  dit(Object.keys(tot).length ? 'Export déposé. Vérifiez les totaux lus.' : 'Export déposé. Les totaux n\'ont pas pu être lus : saisissez-les.');
}
document.addEventListener('input', e => {
  const t = e.target, a = t.dataset && t.dataset.ct, k = t.dataset && t.dataset.k; if (!a || !k || !S.ct[k]) return; const i = +t.dataset.i, v = t.value;
  const f = { cv: d => { d.chiffres[i].v = v; }, cl: d => { d.chiffres[i].l = v; }, fait: d => { d.faits[i] = v; }, obj: d => { d.objectifs[i] = v; }, tot: d => { d.totaux[t.dataset.c] = v; d.exacts = false; }, an: d => { d.activites[i].nom = v; }, ap: d => { d.activites[i].produits = v; }, ac: d => { d.activites[i].charges = v; }, com: d => { d.commentaire = v; } }[a];
  if (f) change(k, f);
});
document.addEventListener('change', e => {
  const t = e.target, a = t.dataset && t.dataset.ct, k = t.dataset && t.dataset.k; if (!a || !k || !S.ct[k]) return;
  if (a === 'droit') change(k, d => { d.medias[+t.dataset.i].droit = t.checked; }, true);
  if (a === 'exacts') change(k, d => { d.exacts = t.checked; }, true);
  if (['media', 'export', 'budget'].includes(a) && t.files.length) { const l = [...t.files]; t.value = ''; fais(async () => { for (const f of l) await depose(k, f, a); }); }
  if (['cv', 'cl', 'fait', 'obj', 'tot', 'an', 'ap', 'ac', 'com'].includes(a)) { clearTimeout(minuterie[k]); sauve(k); }
});
document.addEventListener('submit', e => {
  const f = e.target.dataset && e.target.dataset.ctf; if (f !== 'msg') return; e.preventDefault();
  const k = e.target.dataset.k, inp = e.target.querySelector('input'), t = inp.value.trim(); if (!t) return;
  try { sain(t); } catch (x) { return dit(x.msg, { mal: 1 }); }
  inp.value = ''; change(k, d => { d.echanges.push({ par: S.moi.nom, le: new Date().toISOString(), t }); }, true);
});

/* ---------- Actions ---------- */
const kv = v => { const i = v.indexOf('|'); return [v.slice(0, i), v.slice(i + 1)]; };
const actions = {
  ctLit: k => { S.ct[k] = null; lit(k); },
  ctAjCh: k => change(k, d => { d.chiffres.push({ v: '', l: '' }); }, true),
  ctOteCh: v => { const [k, i] = kv(v); change(k, d => { d.chiffres.splice(+i, 1); }, true); },
  ctAjA: k => change(k, d => { d.activites.push({ nom: '', produits: '', charges: '' }); }, true),
  ctOteA: v => { const [k, i] = kv(v); change(k, d => { d.activites.splice(+i, 1); }, true); },
  ctOteM: async v => { const [k, i] = kv(v), m = S.ct[k].data.medias[+i]; if (!await demandeOui('Retirer ce fichier ?', '« ' + m.nom + ' » est supprimé de SharePoint.', 'Retirer')) return; await fais(async () => { await K.oteContrib(m.id).catch(() => {}); change(k, d => { d.medias.splice(+i, 1); }, true); }, 'Fichier retiré.'); },
  ctRend: async k => { const d = S.ct[k].data, [n, t] = parties(k, d); if (n < t && !await demandeOui('Rendre une fiche incomplète ?', (t - n) + ' partie' + (t - n > 1 ? 's' : '') + ' sur ' + t + ' reste' + (t - n > 1 ? 'nt' : '') + ' à remplir. Vous pourrez encore la modifier.', 'Rendre quand même')) return; change(k, x => { x.rendu = { le: new Date().toISOString(), par: S.moi.nom }; }, true); dit('Fiche rendue. Merci ! Le président est prévenu dans l\'Espace.'); },
  ctReouvre: k => change(k, d => { d.rendu = null; }, true),
  ctAjR: k => ajouteResp(k),
  ctOteR: async v => { const [k, email] = kv(v), p = S.acces.personnes.find(x => x.email === email); if (await demandeOui('Retirer ce responsable ?', p.nom + ' ne verra plus la fiche « ' + CH[k].nom + ' ».', 'Retirer')) await poseResp(k, email, p.nom, false); },
  ctLien: v => { const [k, email] = kv(v); envoieLien(k, email); },
  ctRelance: k => { const r = resp(k); if (r.length === 1) return envoieLien(k, r[0].email); va('contrib', 'responsables'); },
  ctEch: () => { fenetre(`<h2>Date limite des fiches</h2>${champ('cte', 'À rendre au plus tard le', echeance(), { t: 'date' })}${fin2('Enregistrer')}`, { ok: async x => { const v = val(x, 'cte'); if (!/^\d{4}-\d\d-\d\d$/.test(v)) return err(x, 'Choisissez une date.'); await c.changeAcces(a => { a.contribEcheance = v; }, 'a fixé la date limite des contributions au ' + dateL(v)); dit('Date limite enregistrée.'); } }); },
  ctDiapos: () => fais(prepareDiapos)
};
// Retrait d'une personne : ses dossiers de champ ne lui sont plus partagés
async function ferme(email) { const ko = []; for (const k of ORDRE) { try { if (!await K.partageContrib(k, email, false)) ko.push('Contributions/' + k); } catch (e) { ko.push('Contributions/' + k); } } return ko; }

return { peut, vue, nb, actions, mesChamps, ferme, assure, ORDRE, CH, lit, vide: () => { S.ct = {}; } };
};
})();
