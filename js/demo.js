/* Espace ASSDCA : mode démonstration. Personnes, adresses et messages fictifs, enregistrés dans ce navigateur seulement. */
(function () {
'use strict';
const { today, addDays, uid, clone, texteHtml } = window.O;
const CLE = 'assdca_espace_demo';
const T = today(), j = n => addDays(T, n), h = n => addDays(T, n) + 'T09:12:00Z';
const P = [['camille', 'Camille Roy', 'camille@exemple.fr'], ['claire', 'Claire Martin', 'claire@exemple.fr'], ['hugo', 'Hugo Bernard', 'hugo@exemple.fr'], ['ines', 'Inès Moreau', 'ines@exemple.fr'], ['lucas', 'Lucas Petit', 'lucas@exemple.fr']];
const m = (id, box, nom, email, n, sujet, corps, o) => Object.assign({ id: 'm' + id, cle: '<m' + id + '@exemple.fr>', box, dossier: 'inbox', de: { nom, email }, a: [], sujet, date: h(n), lu: n < -2, pj: false, conv: 'c' + id, apercu: corps.replace(/\n+/g, ' ').slice(0, 120), cats: [], lien: '', html: texteHtml(corps), pjs: [] }, o);
const CARTE = 'data:image/png;base64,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';
const FIN = '<p>Je reste à votre disposition.</p><p>Bien à vous,</p><p><img src="cid:carte"></p><p><a href="https://outlook.office.com/bookwithme/exemple">Réservez une heure pour me rencontrer.</a></p>';
function graine() {
  const t = (id, titre, respId, echeance, statut, o) => Object.assign({ id, titre, respId, echeance, statut, lotId: '', creeLe: j(-20), termineLe: statut === 'termine' ? j(-5) : '' }, o);
  const eq = ids => ids.map(personId => ({ personId, role: 'Membre', droit: 'write' }));
  const pub = (id, titre, marque, date, statut, canaux, texte, o) => Object.assign({ id, titre, marque, date, heure: '10:00', statut, canaux, cibles: [], textes: Object.fromEntries(canaux.map(k => [k, texte])), medias: [], checklist: {}, comments: [], creeLe: j(-6), creePar: 'Claire Martin' }, o);
  return {
    acces: { version: 1, creeLe: j(-30), personnes: [{ id: 'camille', nom: P[0][1], email: P[0][2], acces: 'admin', boites: [], projets: true, com: true }, { id: 'claire', nom: P[1][1], email: P[1][2], acces: 'membre', boites: ['com'], projets: true, com: true }, { id: 'hugo', nom: P[2][1], email: P[2][2], acces: 'membre', boites: ['sol'], projets: true, com: false }], boites: [{ id: 'com', nom: 'Communication', adresse: 'communication@exemple.fr', signature: 'assdca' }, { id: 'sol', nom: 'Les Solidaires', adresse: 'solidaires@exemple.fr', signature: 'solidaires' }], historique: [] },
    modeles: null, demandes: [{ id: 'd1', nom: P[3][1], email: P[3][2], le: h(-1) }],
    mails: [
      m(1, 'moi', 'Mairie de Valmer', 'mairie@valmer.exemple.fr', -1, 'Convention à signer avant lundi', 'Bonjour,\n\nVous trouverez ci-joint la convention de mise à disposition du local. Pourriez-vous nous la retourner signée avant lundi ?\n\nCordialement,\nLe secrétariat', { pj: true, pjs: [{ id: 'a', nom: 'Convention_local.txt', taille: 21000, type: 'text/plain' }] }),
      m(2, 'com', 'Courrier du Littoral', 'redaction@littoral.exemple.fr', -1, 'Demande d\'interview', 'Bonjour,\n\nNous préparons un article sur l\'engagement bénévole. Une personne de votre association serait-elle disponible pour un court entretien ?\n\nBien à vous', { cats: ['Presse'] }),
      m(3, 'com', 'Sophie Lemaire', 'sophie@exemple.fr', -2, 'Inscription de mon fils de 14 ans', 'Bonjour,\n\nMon fils aimerait rejoindre l\'école de secourisme à la rentrée. Comment faire pour l\'inscrire ?\n\nMerci'),
      m(4, 'sol', 'Paul Renard', 'paul@exemple.fr', -2, 'Don de meubles, enlèvement possible ?', 'Bonjour,\n\nJe souhaite donner une armoire et deux chaises en bon état. Pouvez-vous venir les chercher ?\n\nMerci d\'avance'),
      m(5, 'com', 'Julien Fabre', 'julien@exemple.fr', -3, 'Je voudrais devenir bénévole', 'Bonjour,\n\nDisponible le week-end, je souhaite rejoindre votre équipe. Quelles sont les étapes ?', { cats: ['Bénévoles'] }),
      m(6, 'moi', 'Organisation de la course', 'course@exemple.fr', -5, 'Point sur le dispositif de secours', 'Bonjour,\n\nPouvons-nous fixer un point sur le dispositif de secours ? Nous vous enverrons le plan du parcours.\n\nSportivement', { cats: ['DPS'] }),
      m(7, 'sol', 'Nadia Colin', 'nadia@exemple.fr', -6, 'Horaires de la boutique', 'Bonjour,\n\nLa boutique est-elle ouverte la semaine prochaine ?'),
      m(8, 'moi', 'Assurances du Port', 'contact@assurances.exemple.fr', -7, 'Attestation d\'assurance', 'Bonjour,\n\nIl nous manque un document pour établir votre attestation. Merci de nous l\'envoyer dès que possible.'),
      m(9, 'moi', 'Service informatique', 'alerte@inconnu.exemple.net', -1, 'Votre compte va expirer', '', { html: '<p>Votre compte expire aujourd\'hui. Connectez-vous vite :</p><p><a href="https://connexion.inconnu.exemple.net/x">https://www.microsoft.com/compte</a></p><script>document.title="PIRATE"</script><img src="https://pistage.exemple.net/i.png" onerror="alert(1)">', apercu: 'Votre compte expire aujourd\'hui.' }),
      m(10, 'moi', 'Club nautique', 'club@exemple.fr', -45, 'Merci pour votre présence', 'Bonjour,\n\nMerci pour votre présence à notre journée.'),
      m(11, 'moi', 'Département', 'contact@departement.exemple.fr', -300, 'Compte rendu de la réunion', 'Bonjour,\n\nVous trouverez ici le compte rendu.', { dossier: 'autre', parent: 'vieux' }),
      m(12, 'moi', P[0][1], P[0][2], -20, 'Documents de réunion', 'Bonjour,', { dossier: 'sentitems', a: [{ nom: 'Équipe', email: 'equipe@exemple.fr' }], html: '<p>Bonjour,</p><p>Voici les documents.</p>' + FIN, images: { carte: CARTE } }),
      m(13, 'moi', P[0][1], P[0][2], -25, 'Réservation', 'Pour info', { dossier: 'sentitems', a: [{ nom: 'Équipe', email: 'equipe@exemple.fr' }], html: '<p>Pour info</p>' + FIN + '<div><p>De : Quelqu\'un</p><p>Texte cité</p></div>', images: { carte: CARTE } })
    ],
    vieux: 1,
    suivi: { moi: { '<m1@exemple.fr>': { proj: 'p1', urgent: true }, '<m6@exemple.fr>': { proj: 'p2' }, '<m8@exemple.fr>': { st: 'attente', rel: T } }, com: { '<m2@exemple.fr>': { urgent: true, resp: 'claire@exemple.fr', rep: { nom: 'Claire Martin', email: 'claire@exemple.fr', le: new Date().toISOString() }, notes: [{ par: 'Claire Martin', le: h(-1), t: 'Je propose un créneau vendredi matin.' }] } }, sol: {} },
    annuaire: { personnes: P.slice(0, 3).map(([id, nom, email]) => ({ id, nom, email, acces: id === 'camille' ? 'admin' : 'membre' })) },
    projets: {
      p1: { ref: 'EX-001', nom: 'Ouverture d\'une ressourcerie', pole: 'Solidaires', statut: 'actif', piloteId: 'camille', equipe: eq(['hugo']), cible: j(120), taches: [t('t1', 'Relire la convention du local', 'camille', T, 'afaire', { mail: { box: 'moi', cle: '<m1@exemple.fr>' } }), t('t2', 'Lister le matériel nécessaire', 'hugo', j(14), 'encours'), t('t3', 'Visiter le local', 'camille', j(-14), 'termine')] },
      p2: { ref: 'EX-002', nom: 'Course nature', pole: 'Sécurité civile', statut: 'actif', piloteId: 'camille', equipe: eq(['hugo']), cible: j(40), taches: [t('t4', 'Confirmer les équipes de secours', 'camille', j(-2), 'encours'), t('t5', 'Préparer le plan radio', 'hugo', j(18), 'afaire')] },
      p3: { ref: 'EX-003', nom: 'Assemblée générale', pole: 'Direction', statut: 'actif', piloteId: 'camille', equipe: eq(['claire']), cible: j(46), taches: [t('t6', 'Valider l\'ordre du jour', 'camille', j(5), 'afaire'), t('t7', 'Réserver la salle', 'claire', j(-19), 'termine')] }
    },
    com: { version: 1, reglages: { marques: [['assdca', 'ASSDCA', '#1C1C68', '#E8E8F3'], ['solidaires', 'Les Solidaires', '#0F766E', '#E0F2F1'], ['cadets', 'Les Cadets de l\'ASSDCA', '#B54708', '#FEF0E1'], ['geosecours', 'Geosecours', '#B42318', '#FDECEA']].map(([id, nom, couleur, fond]) => ({ id, nom, couleur, fond, approbateurs: ['camille'], regle: 'un' })) }, personnes: [{ id: 'camille', nom: P[0][1], email: P[0][2], role: 'admin' }, { id: 'claire', nom: P[1][1], email: P[1][2], role: 'com' }], publications: [pub('b1', 'Horaires de la semaine', 'solidaires', T, 'valid', ['facebook'], 'Vos boutiques solidaires vous accueillent cette semaine.'), pub('b2', 'Vœux de la présidence', 'assdca', j(5), 'valid', ['site', 'email'], 'Merci aux bénévoles, aux salariés et aux partenaires.'), pub('b3', 'Ouverture des inscriptions', 'cadets', j(9), 'prog', ['facebook', 'instagram'], 'Dès 14 ans, apprends à secourir.'), pub('b4', 'Appel aux bénévoles', 'assdca', j(14), 'redac', ['facebook'], ''), pub('b5', 'Arrivage de vaisselle', 'solidaires', j(-3), 'pub', ['facebook'], 'Un nouvel arrivage vous attend.')], historique: [] },
    v: { acces: 1, modeles: 0, com: 1, p1: 1, p2: 1, p3: 1 }
  };
}
const BUREAU = () => ({ version: 1, historique: [], reunions: [{ id: 'u1', titre: 'Bureau de janvier', inst: 'Bureau', date: j(6), heure: '18:30', lieu: 'Siège', gens: 'Camille Roy, Claire Martin, Hugo Bernard', statut: 'prep', points: [['q1', 'Convention du local'], ['q2', 'Équipes pour la course nature'], ['q3', 'Questions diverses']].map(([id, t]) => ({ id, t, notes: '', fait: false })) }], decisions: [{ id: 'e1', texte: 'Le bureau se réunit le premier lundi de chaque mois.', date: j(-40), inst: 'Bureau', sujet: 'Organisation' }, { id: 'e2', texte: 'La boutique ouvre un samedi sur deux en hiver.', date: j(-70), inst: 'Conseil d\'administration', sujet: 'Boutique' }], echeances: [{ id: 'g1', titre: 'Assurance des locaux', type: 'Assurance', date: j(12), rappel: '60', resp: 'camille@exemple.fr', lien: '', note: '' }, { id: 'g2', titre: 'Convention avec la mairie', type: 'Convention', date: j(48), rappel: '60', resp: '', lien: '', note: '' }, { id: 'g3', titre: 'Contrôle du véhicule', type: 'Véhicule et matériel', date: j(200), rappel: '30', resp: '', lien: '', note: '' }] });
const D = {
  demo: true, qui: 'camille',
  db() { if (this._d) return this._d; try { this._d = JSON.parse(localStorage.getItem(CLE)); } catch (e) { /* stockage indisponible */ } return this._d || (this._d = graine()); },
  garde() { try { localStorage.setItem(CLE, JSON.stringify(this._d)); } catch (e) { /* en mémoire seulement */ } },
  efface() { try { localStorage.removeItem(CLE); } catch (e) { /* rien */ } this._d = null; },
  personnes: [P[0], P[1], P[4]],
  async init() { this.db(); const p = P.find(x => x[0] === this.qui); return { nom: p[1], email: p[2], fonction: 'Présidence', tels: '02 00 00 00 00 / 06 00 00 00 00' }; },
  login() {}, logout() { this.efface(); location.reload(); }, autoriser() {},
  l(k, x) { return { data: x ? clone(x) : null, etag: x ? String(this.db().v[k]) : null }; },
  e(k, etag, pose) { const v = this.db().v; if (etag && String(v[k]) !== String(etag)) throw { code: 412 }; pose(); v[k]++; this.garde(); return String(v[k]); },
  async lisAcces() { return this.l('acces', this.db().acces); },
  async ecrisAcces(d, t) { return this.e('acces', t, () => { this._d.acces = clone(d); }); },
  async lisModeles() { return this.l('modeles', this.db().modeles); },
  async ecrisModeles(d, t) { return this.e('modeles', t, () => { this._d.modeles = clone(d); }); },
  async demande(u) { const d = this.db(); if (!d.demandes.some(x => x.email === u.email)) d.demandes.push({ id: uid(), nom: u.nom, email: u.email, le: new Date().toISOString() }); this.garde(); return true; },
  async demandes() { return clone(this.db().demandes); },
  async lisBureau() { const d = this.db(); d.v.bureau = d.v.bureau || 1; d.bureau = d.bureau || BUREAU(); return this.l('bureau', d.bureau); },
  async ecrisBureau(d, t) { return this.e('bureau', t, () => { this._d.bureau = clone(d); }); },
  async partageBureau() {},
  async documents(q) { const s = q.toLowerCase(); return [['Convention local 2026.docx', 'Ressourcerie / Conventions', -4], ['Ordre du jour assemblée.docx', 'Direction / Assemblée générale', -9], ['Plan du parcours.pdf', 'Course nature / Documents', -12], ['Attestation assurance 2026.pdf', 'Direction / Assurances', -80]].filter(x => (x[0] + x[1]).toLowerCase().includes(s)).map(x => ({ nom: x[0], ou: x[1], date: h(x[2]), lien: 'https://www.office.com/' })); },
  ch() { const d = this.db(); return d.chats || (d.chats = [{ id: 'k1', type: 'oneOnOne', sujet: '', m: ['camille', 'claire'], l: [{ q: 'claire', d: h(-1), t: 'Bonjour Camille, tu as vu la demande du journal ?' }, { q: 'camille', d: T + 'T08:10:00Z', t: 'Oui, je peux vendredi matin.' }, { q: 'claire', d: T + 'T08:14:00Z', t: 'Parfait, je leur réponds.' }] }, { id: 'k2', type: 'group', sujet: 'Course nature', m: ['camille', 'hugo', 'claire'], l: [{ q: 'hugo', d: h(-2), t: 'Le plan radio sera prêt en janvier.' }] }]); },
  async chats() { return clone(this.ch()).filter(x => x.m.includes(this.qui)).map(x => ({ id: x.id, type: x.type, sujet: x.sujet, membres: x.m.map(i => { const p = P.find(y => y[0] === i); return { nom: p[1], email: p[2], id: i }; }), dernier: { date: x.l[x.l.length - 1].d } })); },
  async chatMessages(id) { return this.ch().find(x => x.id === id).l.map((y, i) => ({ id: String(i), date: y.d, de: P.find(p => p[0] === y.q)[1], moi: y.q === this.qui, texte: y.t })).reverse(); },
  async chatEnvoie(id, t) { this.ch().find(x => x.id === id).l.push({ q: this.qui, d: new Date().toISOString(), t }); this.garde(); },
  async oublieDemande(id) { this.db().demandes = this._d.demandes.filter(x => x.id !== id); this.garde(); },
  async ouvreDossier() {}, async fermeDossier() {},
  async lisProjets() { const d = this.db(); return { annuaire: clone(d.annuaire), projets: Object.keys(d.projets).map(k => ({ key: k, data: clone(d.projets[k]), etag: String(d.v[k]) })) }; },
  async lisProjet(k) { return { key: k, data: clone(this.db().projets[k]), etag: String(this._d.v[k]) }; },
  async ecrisProjet(k, d, t) { return this.e(k, t, () => { this._d.projets[k] = clone(d); }); },
  async lisCom() { return this.l('com', this.db().com); },
  async ecrisCom(d, t) { return this.e('com', t, () => { this._d.com = clone(d); }); },
  async depose(k, dossier, nom) { const d = this.db(); (d.docs = d.docs || []).push([k, dossier, nom]); this.garde(); },
  async agenda(de, a) { const d = this.db(); d.rdv = d.rdv || [{ id: 'r1', titre: 'Point avec la mairie', de: T + 'T14:00', a: T + 'T15:00', lieu: 'Mairie de Valmer' }, { id: 'r2', titre: 'Réunion du bureau', de: j(3) + 'T18:30', a: j(3) + 'T20:00', lieu: 'Siège' }]; return this.qui === 'camille' ? clone(d.rdv.filter(x => x.de >= de && x.de < a)).sort((x, y) => x.de < y.de ? -1 : 1) : []; },
  async rendezvous(o) { const d = this.db(); (d.rdv = d.rdv || []).push({ id: uid(), titre: o.titre, de: o.de, a: o.a, lieu: o.lieu }); this.garde(); },
  async releve(b, depuis) { return { l: this.db().mails.filter(x => this.mienne(x, b) && x.dossier !== 'drafts' && x.date >= depuis).map(x => ({ conv: x.conv, date: x.date, envoye: x.dossier === 'sentitems', cats: x.cats, cle: x.cle })), tronque: false }; },
  // La boîte personnelle n'appartient qu'à la présidence dans la démonstration
  mienne(x, b) { return x.box === b.id && (b.id !== 'moi' || (x.qui || 'camille') === this.qui); },
  async dossiers(b) { return b.id === 'moi' && this.qui === 'camille' ? [{ id: 'vieux', nom: 'Partenaires / 2025' }] : []; },
  async liste(b, dossier, o = {}) { const pq = /^participants:(.+)$/i.exec(o.cherche || ''), q = pq ? '' : (o.cherche || '').toLowerCase(); return { items: clone(this.db().mails.filter(x => this.mienne(x, b) && (dossier === 'tous' || x.dossier === dossier || (dossier === 'vieux' && x.parent === 'vieux')) && (!pq || x.de.email === pq[1] || x.a.some(y => y.email === pq[1])) && (!q || (x.sujet + x.de.nom + x.apercu).toLowerCase().includes(q))).sort((a, c) => a.date < c.date ? 1 : -1)), suite: null }; },
  x(id) { return this.db().mails.find(y => y.id === id); },
  async ouvre(b, id) { const x = this.x(id); return { html: x.html, a: x.a, cc: x.cc || [], pjs: x.pjs || [], images: x.images || {}, lien: '', texte: x.texte }; },
  async pieceJointe() { return new Blob(['Pièce jointe fictive de la démonstration.'], { type: 'text/plain' }); },
  async lu(b, id, v) { this.x(id).lu = v; this.garde(); },
  async categories(b, id, c) { this.x(id).cats = c; this.garde(); },
  async range(b, id, dossier) { this.x(id).dossier = dossier === 'vieux' ? 'autre' : dossier; this.garde(); },
  async pose(b, e, dossier) {
    const p = P.find(x => x[0] === this.qui), d = this.db(), r = e.ref && this.x(e.ref);
    d.mails = d.mails.filter(x => x.id !== e.brouillon);
    const id = e.brouillon || uid();
    d.mails.push({ id, cle: '<' + id + '@demo>', box: b.id, qui: this.qui, dossier, de: { nom: p[1], email: b.adresse || p[2] }, a: e.a.map(x => ({ nom: x, email: x })), cc: e.cc.map(x => ({ nom: x, email: x })), sujet: e.sujet || '(sans objet)', date: new Date().toISOString(), lu: true, pj: e.fichiers.length > 0, pjs: e.fichiers.map(f => ({ id: uid(), nom: f.name, taille: f.size, type: f.type })), conv: r ? r.conv : 'c' + id, apercu: e.texte.slice(0, 120), texte: e.texte, cats: [], lien: '', html: e.html, images: e.image ? { [e.image.cid]: e.image.data } : {} });
    this.garde(); return (e.brouillon = id);
  },
  async envoie(b, e) { await this.pose(b, e, 'sentitems'); }, brouillon(b, e) { return this.pose(b, e, 'drafts'); },
  async lisSuivi(b) { return b.id === 'moi' && this.qui !== 'camille' ? {} : clone(this.db().suivi[b.id] || {}); },
  async ecrisSuivi(b, cle, fn) { const s = this.db().suivi; const t = s[b.id] = s[b.id] || {}; const f = t[cle] || {}; fn(f); t[cle] = f; this.garde(); return clone(f); }
};
window.DEMO = D;
})();
