/* Espace ASSDCA : liaison avec Microsoft 365 (emails dans Outlook, données dans SharePoint).
   Chaque appel est fait au nom de la personne connectée : elle ne peut rien ouvrir de plus que dans Outlook et SharePoint. */
(function () {
'use strict';
const { uid } = window.O;
const CFG = window.APP_CONFIG || {};
const G = 'https://graph.microsoft.com/v1.0';
const FICHIERS = ['User.Read', 'Files.ReadWrite.All'];
const MAIL = ['Mail.ReadWrite', 'Mail.Send'];
const AGENDA = ['Calendars.ReadWrite'];
const TEAMS = ['Chat.Read', 'ChatMessage.Send'];
// Nom et adresse des comptes seulement, demandé quand un administrateur ouvre l'annuaire
const ANNUAIRE = ['User.ReadBasic.All'];
const PARTAGE = ['Mail.ReadWrite.Shared', 'Mail.Send.Shared'];
const DOSSIER_SUIVI = 'Espace ASSDCA - suivi';
const CHAMPS = 'id,subject,from,toRecipients,receivedDateTime,sentDateTime,lastModifiedDateTime,isRead,isDraft,hasAttachments,conversationId,internetMessageId,bodyPreview,categories,webLink,parentFolderId';
const J = { 'Content-Type': 'application/json' };
const REPERE = '<div id="espace-cite"><br></div>';
const FICH = ['acces.json', 'modeles.json', 'reunions.json', 'conseil.json', 'assemblee.json', 'cap2031.json'];
const PILOT = { assemblee: 'assemblee.json', cap: 'cap2031.json' };
const decode0 = t => { let c = t.replace(/&amp;/gi, '&'); try { c += decodeURIComponent(c.replace(/%(?![0-9a-f]{2})/gi, '%25')); } catch (e) { /* texte gardé tel quel */ } return c.toLowerCase(); };
const PERSO = ['signature', 'notes', 'engagements', 'habitudes', 'ecartes', 'programmes', 'facture', 'nouveaux', 'alertes', 'classement', 'visite'];
// Marque posée sur les rappels de l'Espace, pour ne jamais toucher aux autres rendez-vous
const MARQ = 'String {5d1a7c52-3b0e-4c7f-9a55-6e2f41c0a913} Name EspaceAlerte', CLEA = 'String {5d1a7c52-3b0e-4c7f-9a55-6e2f41c0a913} Name EspaceCle';
const LIMITE_PJ = 20e6, PETITE_PJ = 3e6;

// Le suivi est rangé en texte codé pour qu'Outlook ne le remette pas en forme
const code = o => { const b = new TextEncoder().encode(JSON.stringify(o)); let s = ''; b.forEach(x => { s += String.fromCharCode(x); }); return btoa(s); };
const decode = t => { const s = atob(String(t).replace(/[^A-Za-z0-9+/=]/g, '')); return JSON.parse(new TextDecoder().decode(Uint8Array.from(s, c => c.charCodeAt(0)))); };
const enc = p => p.split('/').map(x => encodeURIComponent(x).replace(/'/g, '%27')).join('/');
const gens = l => (l || []).map(r => ({ nom: (r.emailAddress || {}).name || (r.emailAddress || {}).address || '', email: ((r.emailAddress || {}).address || '').toLowerCase() }));
const vers = l => l.map(a => ({ emailAddress: { address: a } }));

const M = {
  demo: false, app: null, compte: null, drive: null, suiviDir: {}, suiviId: {}, fiches: {}, connus: {},

  /* Connexion */
  async init() {
    this.app = new msal.PublicClientApplication({
      auth: { clientId: CFG.clientId, authority: 'https://login.microsoftonline.com/' + CFG.tenantId, redirectUri: location.origin + location.pathname.replace(/index\.html$/, '') },
      cache: { cacheLocation: 'sessionStorage' }
    });
    await this.app.initialize();
    let r = null;
    // Autorisation refusée ou annulée chez Microsoft : l'Espace s'ouvre quand même avec ce qui est déjà permis
    try { r = await this.app.handleRedirectPromise(); } catch (e) { this.refus = ((/AADSTS\d+/.exec((e && (e.errorMessage || e.message)) || '') || [])[0]) || (e && e.errorCode) || 'inconnu'; if (!this.app.getAllAccounts().length) throw { msg: 'La connexion à Microsoft 365 n\'a pas abouti. Réessayez.' }; }
    this.compte = (r && r.account) || this.app.getAllAccounts()[0] || null;
    if (!this.compte) return null;
    this.app.setActiveAccount(this.compte);
    const me = await this.g('/me?$select=displayName,mail,userPrincipalName,jobTitle,businessPhones,mobilePhone');
    this.email = (me.mail || me.userPrincipalName || '').toLowerCase();
    return { nom: me.displayName, email: this.email, fonction: me.jobTitle || '', tels: [...(me.businessPhones || []), me.mobilePhone].filter(Boolean).join(' / ') };
  },
  login() { return this.app.loginRedirect({ scopes: FICHIERS }); },
  logout() { return this.app.logoutRedirect({ account: this.compte }); },
  async jeton(scopes) {
    const req = { scopes, account: this.compte };
    try { return (await this.app.acquireTokenSilent(req)).accessToken; }
    catch (e) {
      if (scopes === FICHIERS) { await this.app.acquireTokenRedirect(req); }
      throw { code: 'autorisation', scopes, msg: 'Microsoft 365 demande votre autorisation.', detail: ((/AADSTS\d+/.exec((e && (e.errorMessage || e.message)) || '') || [])[0]) || (e && (e.errorCode || e.name)) || '' };
    }
  },
  autoriser(quoi) { return this.app.acquireTokenRedirect({ scopes: quoi === 'a' ? AGENDA : quoi === 'u' ? ANNUAIRE : quoi === 't' ? TEAMS : quoi ? PARTAGE : MAIL, account: this.compte }); },
  async g(chemin, o = {}) {
    for (let essai = 0; ; essai++) {
      const t = await this.jeton(o.scopes || FICHIERS);
      const url = chemin.startsWith('http') ? chemin : G + chemin;
      if (!url.startsWith(G + '/')) throw { code: 'adresse', msg: 'Adresse refusée.' }; // le jeton ne part que vers Microsoft Graph
      let r;
      try { r = await fetch(url, { method: o.method || 'GET', headers: Object.assign({ Authorization: 'Bearer ' + t }, o.headers), body: o.body, cache: 'no-store' }); }
      catch (e) { throw { code: 'reseau', msg: 'Connexion à Microsoft 365 impossible. Vérifiez votre accès à internet.' }; }
      if ((r.status === 429 || r.status === 503) && essai < 3) { await new Promise(ok => setTimeout(ok, Math.min(20, +r.headers.get('Retry-After') || 2 * (essai + 1)) * 1000)); continue; }
      if (r.status === 404 && o.vide) return null;
      if (!r.ok) { let m = ''; try { m = (await r.json()).error.message; } catch (e) { /* réponse vide */ } throw { code: r.status, msg: r.status === 403 ? 'Vos droits Microsoft 365 ne permettent pas cette action.' : 'Microsoft 365 a refusé : ' + (m || 'erreur ' + r.status), detail: m }; }
      if (o.brut) return r;
      if (r.status === 204 || r.status === 202) return null;
      return r.json();
    }
  },

  /* SharePoint */
  async biblio() {
    if (this.drive) return this.drive;
    const site = await this.g('/sites/' + CFG.site.replace(':/', ':/').split('/').map((x, i) => i ? encodeURIComponent(x) : x).join('/'));
    const ds = (await this.g(`/sites/${site.id}/drives`)).value;
    const d = ds.find(x => decodeURIComponent(new URL(x.webUrl).pathname) === CFG.bibliotheque);
    if (!d) throw { code: 'config', msg: 'La bibliothèque SharePoint indiquée dans config.js est introuvable.' };
    return (this.drive = d.id);
  },
  async lis(chemin) {
    const d = await this.biblio();
    const meta = await this.g(`/drives/${d}/root:/${enc(chemin)}`, { vide: true });
    if (!meta) return { data: null, etag: null };
    const r = await this.g(`/drives/${d}/items/${meta.id}/content`, { brut: true });
    try { return { data: JSON.parse(await r.text()), etag: meta.eTag, id: meta.id }; }
    catch (e) { throw { code: 'json', msg: 'Le fichier ' + chemin.split('/').pop() + ' est illisible.' }; }
  },
  async ecris(chemin, data, etag) {
    const d = await this.biblio();
    // Sans version connue, le fichier ne doit pas déjà exister : on n'écrase jamais à l'aveugle
    const q = etag ? '' : '?@microsoft.graph.conflictBehavior=fail';
    try { return (await this.g(`/drives/${d}/root:/${enc(chemin)}:/content${q}`, { method: 'PUT', headers: Object.assign({}, J, etag ? { 'If-Match': etag } : {}), body: JSON.stringify(data, null, 1) })).eTag; }
    catch (e) { throw e.code === 409 ? { code: 412, msg: e.msg } : e; }
  },
  E: n => CFG.dossierEspace + '/' + n,
  lisAcces() { return this.lis(this.E('acces.json')); },
  ecrisAcces(d, t) { return this.ecris(this.E('acces.json'), d, t); },
  lisModeles() { return this.lis(this.E('modeles.json')); },
  ecrisModeles(d, t) { return this.ecris(this.E('modeles.json'), d, t); },
  lisBureau() { return this.lis(this.E('reunions.json')); },
  ecrisBureau(d, t) { return this.ecris(this.E('reunions.json'), d, t); },
  lisConseil() { return this.lis(this.E('conseil.json')); },
  ecrisConseil(d, t) { return this.ecris(this.E('conseil.json'), d, t); },
  // Informations publiques de l'application de vote : aucun adhérent, aucun mot de passe, rien n'y est écrit
  // Avec la clé de l'Espace (créée dans les réglages du vote), l'ordre du jour est aussi renvoyé ; sans elle, seules les informations de la page publique
  async lisVote(cle) {
    if (!CFG.voteBase || !CFG.voteCle) return null;
    const appel = async (fn, corps) => { const ct = new AbortController(), t = setTimeout(() => ct.abort(), 12000);
      try { const r = await fetch(CFG.voteBase + '/rest/v1/rpc/' + fn, { method: 'POST', headers: Object.assign({ apikey: CFG.voteCle }, J), body: JSON.stringify(corps), signal: ct.signal, credentials: 'omit' }); if (!r.ok) throw { code: r.status }; return await r.json(); } finally { clearTimeout(t); } };
    if (cle) { let v = null; try { v = await appel('config_espace', { k: cle }); } catch (e) { if (e.code !== 404) throw e; }
      if (v) return Object.assign(v, { _cle: 'ok' });
      const p = await appel('config_publique', {}); return p && Object.assign(p, { _cle: 'refusee' }); }
    const p = await appel('config_publique', {}); return p && Object.assign(p, { _cle: 'absente' });
  },
  lisPilotage(k) { return this.lis(this.E(PILOT[k])); },
  ecrisPilotage(k, d, t) { return this.ecris(this.E(PILOT[k]), d, t); },
  partagePilotage(k, email, ouvert) { return this.partageFichier(PILOT[k], email, ouvert); },
  // Réunions et conseil : chaque fichier n'est partagé qu'avec les personnes à qui l'écran est ouvert
  async partageFichier(n, email, ouvert) {
    if (!ouvert) return this.retirePartage(n, email);
    const d = await this.biblio(); return this.g(`/drives/${d}/root:/${enc(this.E(n))}:/invite`, { method: 'POST', headers: J, body: JSON.stringify({ recipients: [{ email }], roles: ['write'], requireSignIn: true, sendInvitation: false }) });
  },
  /* Contributions AG : un dossier par champ, partagé seulement avec ses responsables */
  C: k => 'Contributions/' + k,
  lisContrib(k) { return this.lis(this.E(this.C(k) + '/fiche.json')); },
  ecrisContrib(k, d, t) { return this.ecris(this.E(this.C(k) + '/fiche.json'), d, t); },
  partageContrib(k, email, ouvert) { return this.partageFichier(this.C(k), email, ouvert); },
  async deposeContrib(k, nom, blob) {
    const d = await this.biblio(), p = `/drives/${d}/root:/${enc(this.E(this.C(k) + '/Fichiers/' + nom))}`;
    if (blob.size < 4e6) { const r = await this.g(p + ':/content?@microsoft.graph.conflictBehavior=rename', { method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' }, body: blob }); return { id: r.id, nom: r.name }; }
    const s = await this.g(p + ':/createUploadSession', { method: 'POST', headers: J, body: JSON.stringify({ item: { '@microsoft.graph.conflictBehavior': 'rename' } }) }), L = 327680 * 16; let fin = null;
    for (let i = 0; i < blob.size; i += L) { const f = Math.min(i + L, blob.size), r = await fetch(s.uploadUrl, { method: 'PUT', headers: { 'Content-Range': `bytes ${i}-${f - 1}/${blob.size}` }, body: blob.slice(i, f) }); if (!r.ok) throw { msg: 'Le dépôt de ' + nom + ' a échoué.' }; if (r.status === 200 || r.status === 201) fin = await r.json(); }
    return { id: fin && fin.id, nom: (fin && fin.name) || nom };
  },
  // Vignette téléchargée avec le jeton, affichée en adresse locale (blob:) : rien n'est rendu public
  async vignetteContrib(id) { const d = await this.biblio(), r = await this.g(`/drives/${d}/items/${id}/thumbnails/0/large/content`, { brut: true, vide: true }); return r ? URL.createObjectURL(await r.blob()) : ''; },
  async oteContrib(id) { const d = await this.biblio(); await this.g(`/drives/${d}/items/${id}`, { method: 'DELETE', vide: true }); },
  partageBureau(email, ouvert) { return this.partageFichier('reunions.json', email, ouvert); },
  partageConseil(email, ouvert) { return this.partageFichier('conseil.json', email, ouvert); },
  async demande(u) {
    const n = 'Demandes/' + u.email.replace(/[^a-z0-9@._-]/gi, '_') + '.json';
    try { await this.ecris(this.E(n), { nom: u.nom, email: u.email, le: new Date().toISOString() }, null); return true; }
    catch (e) { return e.code === 412; }
  },
  async demandes() {
    const d = await this.biblio();
    const r = await this.g(`/drives/${d}/root:/${enc(this.E('Demandes'))}:/children?$top=200&$select=id,name,createdBy,createdDateTime`, { vide: true });
    // L'identité vient de SharePoint (auteur réel du fichier), pas du contenu écrit par le demandeur
    return ((r && r.value) || []).filter(f => /\.json$/.test(f.name)).map(f => { const u = (f.createdBy || {}).user || {}; return { id: f.id, nom: u.displayName || f.name, email: (u.email || f.name.replace(/\.json$/, '')).toLowerCase(), le: f.createdDateTime }; });
  },
  async oublieDemande(id) { const d = await this.biblio(); await this.g(`/drives/${d}/items/${id}`, { method: 'DELETE', vide: true }); },
  // Comptes Microsoft 365 de l'association. Les invités extérieurs ne sont pas repris
  async annuaire() {
    const l = []; let u = '/users?$select=id,displayName,mail,userPrincipalName&$top=999';
    for (let i = 0; u && i < 20; i++) { const r = await this.g(u, { scopes: ANNUAIRE }); l.push(...r.value); u = r['@odata.nextLink']; }
    return l.filter(x => !/#EXT#/i.test(x.userPrincipalName || '')).map(x => ({ nom: x.displayName || x.mail || x.userPrincipalName, email: (x.mail || x.userPrincipalName || '').toLowerCase(), adresse: !!x.mail })).filter(x => x.email).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  },
  // Un administrateur de l'Espace doit pouvoir modifier la liste des accès
  async ouvreAdmin(email) { const d = await this.biblio(); await this.g(`/drives/${d}/root:/${enc(CFG.dossierEspace)}:/invite`, { method: 'POST', headers: J, body: JSON.stringify({ recipients: [{ email }], roles: ['write'], requireSignIn: true, sendInvitation: false }) }); },
  // À l'approbation : lecture de l'Espace, modification des modèles seulement
  async ouvreDossier(email) {
    const d = await this.biblio();
    const inv = (chemin, role) => this.g(`/drives/${d}/root:/${enc(chemin)}:/invite`, { method: 'POST', headers: J, body: JSON.stringify({ recipients: [{ email }], roles: [role], requireSignIn: true, sendInvitation: false }) });
    await inv(this.E('acces.json'), 'read'); await inv(this.E('modeles.json'), 'write');
  },
  // Renvoie les fichiers dont le partage n'a pas pu être fermé
  async fermeDossier(email) {
    const reste = [];
    for (const n of ['', ...FICH]) { try { if (!await this.retirePartage(n, email)) reste.push(n); } catch (e) { reste.push(n); } }
    return reste;
  },
  async droits(n, projet) {
    const d = await this.biblio(), l = []; let u = projet ? `/drives/${d}/items/${projet}/permissions` : `/drives/${d}/root:/${enc(n ? this.E(n) : CFG.dossierEspace)}:/permissions`;
    while (u) { const r = await this.g(u, { vide: true }); if (!r) break; l.push(...r.value); u = r['@odata.nextLink']; }
    const mail = x => (x.email || (/\|([^|\s]+@[^|\s]+)$/.exec(x.loginName || '') || [])[1] || '').toLowerCase();
    return l.flatMap(p => { const v = p.grantedToV2 || {}, base = { id: p.id, herite: !!p.inheritedFrom, proprio: (p.roles || []).includes('owner'), ecrit: (p.roles || []).some(x => x !== 'read'), lien: !!p.link }, q = [v, ...(p.grantedToIdentitiesV2 || [])].filter(x => x.user || x.siteUser || x.group || x.siteGroup);
      if (!q.length) return p.link ? [Object.assign(base, { nom: p.link.scope === 'anonymous' ? 'Toute personne qui a le lien' : p.link.scope === 'organization' ? 'Tous les comptes de l\'association qui ont le lien' : 'Lien de partage', email: '', groupe: true })] : [];
      return q.map(x => { const o = Object.assign({}, x.siteUser, x.user), g = x.group || x.siteGroup; return Object.assign({}, base, g ? { nom: g.displayName || 'Groupe', email: '', groupe: true } : { nom: o.displayName || mail(o), email: mail(o), groupe: !mail(o) }); }); });
  },
  // Vrai si la personne n'a plus aucun partage à son nom sur ce fichier
  async retirePartage(n, email) {
    const d = await this.biblio(), siens = async () => (await this.droits(n)).filter(p => p.email === email);
    for (const p of await siens()) if (!p.herite && !p.proprio && !p.lien) await this.g(`/drives/${d}/root:/${enc(n ? this.E(n) : CFG.dossierEspace)}:/permissions/${p.id}`, { method: 'DELETE' });
    return !(await siens()).length;
  },
  async partages() { const o = {}; for (const n of ['', ...FICH]) o[n] = await this.droits(n); return o; },

  /* Copies de sécurité : un fichier daté dans « Sauvegardes » */
  async copies() { const d = await this.biblio(), r = await this.g(`/drives/${d}/root:/${enc(this.E('Sauvegardes'))}:/children?$top=999&$select=id,name,createdDateTime`, { vide: true }); return ((r && r.value) || []).filter(x => /^sauvegarde-.*\.json$/.test(x.name)).map(x => ({ id: x.id, nom: x.name, le: x.createdDateTime })).sort((p, q) => p.le < q.le ? 1 : -1); },
  async lisCopie(id) { const d = await this.biblio(); return JSON.parse(await (await this.g(`/drives/${d}/items/${id}/content`, { brut: true })).text()); },
  ecrisCopie(nom, data) { return this.ecris(this.E('Sauvegardes/' + nom), data, null); },

  /* Projets et communication : mêmes fichiers que les applications existantes */
  // Une personne sans accès aux projets n'en lit aucun ; les projets des autres équipes ne sont pas gardés
  async lisProjets() {
    const d = await this.biblio();
    const ann = await this.lis(CFG.dossierProjets + '/annuaire.json'), p = ((ann.data || {}).personnes || []).find(x => (x.email || '').toLowerCase() === this.email);
    if (!p || !p.acces) return { annuaire: ann.data || { personnes: [] }, projets: [] };
    const dirs = await this.g(`/drives/${d}/root:/${enc(CFG.dossierProjets + '/Projets')}:/children?$select=id,name,folder&$top=999`, { vide: true });
    const ids = dirs ? dirs.value.filter(x => x.folder).map(x => x.id) : ((ann.data || {}).index || []), sien = x => p.acces === 'admin' || x.piloteId === p.id || (x.equipe || []).some(e => e.personId === p.id);
    const l = await Promise.all(ids.map(id => this.lisProjet(id).then(x => x && x.data && sien(x.data) ? x : null).catch(() => null)));
    return { annuaire: ann.data, projets: l.filter(Boolean) };
  },
  async lisProjet(id) {
    const d = await this.biblio();
    const meta = await this.g(`/drives/${d}/items/${id}:/projet.json`, { vide: true });
    if (!meta) return null;
    return { key: id, data: await (await this.g(`/drives/${d}/items/${meta.id}/content`, { brut: true })).json(), etag: meta.eTag };
  },
  async ecrisProjet(id, data, etag) { const d = await this.biblio(); return (await this.g(`/drives/${d}/items/${id}:/projet.json:/content`, { method: 'PUT', headers: Object.assign({ 'If-Match': etag }, J), body: JSON.stringify(data, null, 1) })).eTag; },
  lisCom() { return this.lis(CFG.dossierCom + '/communication.json'); },
  // Fichier déposé par le relais Facebook et Instagram : seule la date de fin des clés est utilisée ici
  lisRelais() { return this.lis(CFG.dossierCom + '/Relais/relais.json'); },
  ecrisCom(d, t) { return this.ecris(CFG.dossierCom + '/communication.json', d, t); },

  // Dépôt d'un document dans le dossier du projet, au même endroit que Suivi des projets
  async depose(projet, dossier, nom, blob) {
    const d = await this.biblio(), p = `/drives/${d}/items/${projet}:/${enc('Documents/' + dossier + '/' + nom)}`;
    if (blob.size < 4e6) { await this.g(p + ':/content?@microsoft.graph.conflictBehavior=rename', { method: 'PUT', headers: { 'Content-Type': 'application/octet-stream' }, body: blob }); return; }
    const s = await this.g(p + ':/createUploadSession', { method: 'POST', headers: J, body: JSON.stringify({ item: { '@microsoft.graph.conflictBehavior': 'rename' } }) }), L = 327680 * 16;
    for (let i = 0; i < blob.size; i += L) { const fin = Math.min(i + L, blob.size), r = await fetch(s.uploadUrl, { method: 'PUT', headers: { 'Content-Range': `bytes ${i}-${fin - 1}/${blob.size}` }, body: blob.slice(i, fin) }); if (!r.ok) throw { msg: 'Le dépôt du document a été interrompu.' }; }
  },

  // Documents de tous les SharePoint et du OneDrive que la personne a le droit d'ouvrir
  async documents(q) {
    const r = await this.g('/search/query', { method: 'POST', headers: J, body: JSON.stringify({ requests: [{ entityTypes: ['driveItem'], query: { queryString: q.replace(/["\\:()]/g, ' ') }, from: 0, size: 25 }] }) });
    return (((((r.value || [])[0] || {}).hitsContainers || [])[0] || {}).hits || []).map(h => h.resource || {}).filter(x => x.webUrl && !/\.json$/i.test(x.name || '')).slice(0, 20).map(x => { let ou = ''; try { const p = decodeURIComponent(new URL(x.webUrl).pathname).split('/').filter(Boolean); ou = p.slice(p[0] === 'sites' ? 1 : 0, -1).slice(0, 1).concat(p.slice(-3, -1)).filter((y, i, l) => l.indexOf(y) === i).join(' / '); } catch (e) { /* sans emplacement */ } return { nom: x.name, lien: x.webUrl, date: x.lastModifiedDateTime || '', ou: ou || 'SharePoint' }; });
  },

  /* Teams */
  async chats() {
    const r = await this.g('/me/chats?$expand=members,lastMessagePreview&$top=50&$orderby=lastMessagePreview/createdDateTime%20desc', { scopes: TEAMS });
    return r.value.map(x => ({ id: x.id, type: x.chatType, sujet: x.topic || '', membres: (x.members || []).map(m => ({ nom: m.displayName || m.email || '', email: (m.email || '').toLowerCase(), id: m.userId })), dernier: x.lastMessagePreview ? { date: x.lastMessagePreview.createdDateTime } : null }));
  },
  async chatMessages(id) {
    const r = await this.g(`/chats/${encodeURIComponent(id)}/messages?$top=50`, { scopes: TEAMS });
    // Le contenu est réduit à du texte : rien de ce qui vient de Teams n'est exécuté
    const texte = b => { if (b.contentType !== 'html') return b.content || ''; const d = new DOMParser().parseFromString((b.content || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li)>/gi, '\n$&'), 'text/html'); d.querySelectorAll('script,style').forEach(n => n.remove()); d.querySelectorAll('emoji,img').forEach(n => n.replaceWith(n.getAttribute('alt') || '[image]')); d.querySelectorAll('attachment').forEach(n => n.replaceWith('')); return d.body.textContent.replace(/\n{3,}/g, '\n\n').trim(); };
    return r.value.filter(x => x.messageType === 'message' && !x.deletedDateTime).map(x => { const u = (x.from || {}).user || {}, pj = (x.attachments || []).filter(a => a.name).map(a => '[' + a.name + ']').join(' '); return { id: x.id, date: x.createdDateTime, de: u.displayName || 'Teams', moi: !!u.id && u.id === this.compteId(), texte: [texte(x.body || {}), pj].filter(Boolean).join('\n') || '[contenu à voir dans Teams]' }; });
  },
  compteId() { return (this.compte && (this.compte.localAccountId || (this.compte.idTokenClaims || {}).oid)) || ''; },
  chatEnvoie(id, t) { return this.g(`/chats/${encodeURIComponent(id)}/messages`, { method: 'POST', scopes: TEAMS, headers: J, body: JSON.stringify({ body: { contentType: 'text', content: t } }) }); },

  /* Agenda de la personne connectée */
  async agenda(de, a) {
    const r = await this.g(`/me/calendarView?startDateTime=${de}T00:00:00&endDateTime=${a}T00:00:00&$top=100&$orderby=start/dateTime&$select=id,subject,start,end,location,isAllDay,isCancelled,webLink,categories`, { scopes: AGENDA, headers: { Prefer: 'outlook.timezone="Europe/Paris"' } });
    return r.value.filter(x => !x.isCancelled && !(x.categories || []).includes('Espace ASSDCA')).map(x => ({ id: x.id, titre: x.subject || '(sans titre)', de: x.start.dateTime.slice(0, 16), a: x.end.dateTime.slice(0, 16), jour: x.isAllDay, lieu: (x.location || {}).displayName || '', lien: x.webLink || '' }));
  },
  rendezvous(o) { const z = 'Europe/Paris'; return this.g('/me/events', { method: 'POST', scopes: AGENDA, headers: J, body: JSON.stringify({ subject: o.titre, start: { dateTime: o.de + ':00', timeZone: z }, end: { dateTime: o.a + ':00', timeZone: z }, location: { displayName: o.lieu }, body: { contentType: 'text', content: o.note || '' }, attendees: o.invites.map(x => ({ emailAddress: { address: x }, type: 'required' })) }) }); },

  /* Alertes : rappels courts dans l'agenda principal, le seul qui fait sonner le téléphone */
  forA(x) { const z = 'Europe/Paris', f = new Date(new Date(x.q + ':00Z').getTime() + 15 * 60000).toISOString().slice(0, 16); return { subject: x.t, body: { contentType: 'text', content: x.b }, start: { dateTime: x.q + ':00', timeZone: z }, end: { dateTime: f + ':00', timeZone: z }, isReminderOn: true, reminderMinutesBeforeStart: 0, showAs: 'free', sensitivity: 'private', categories: ['Espace ASSDCA'] }; },
  async alertesLis() {
    const l = []; let u = `/me/events?$top=100&$select=id,subject,start&$filter=${encodeURIComponent(`singleValueExtendedProperties/Any(ep: ep/id eq '${MARQ}' and ep/value eq 'oui')`)}&$expand=${encodeURIComponent(`singleValueExtendedProperties($filter=id eq '${CLEA}')`)}`;
    for (let i = 0; u && i < 10; i++) { const r = await this.g(u, { scopes: AGENDA, headers: { Prefer: 'outlook.timezone="Europe/Paris"' } }); l.push(...r.value); u = r['@odata.nextLink']; }
    return l.map(x => ({ id: x.id, t: x.subject || '', q: x.start.dateTime.slice(0, 16), k: ((x.singleValueExtendedProperties || [])[0] || {}).value || '' })).filter(x => x.k);
  },
  alertePose(x) { return this.g('/me/events', { method: 'POST', scopes: AGENDA, headers: J, body: JSON.stringify(Object.assign(this.forA(x), { transactionId: ('espace-' + x.k + '-' + x.q).slice(0, 200), singleValueExtendedProperties: [{ id: MARQ, value: 'oui' }, { id: CLEA, value: x.k }] })) }); },
  alerteMaj(id, x) { return this.g('/me/events/' + encodeURIComponent(id), { method: 'PATCH', scopes: AGENDA, headers: J, body: JSON.stringify(this.forA(x)) }); },
  alerteOte(id) { return this.g('/me/events/' + encodeURIComponent(id), { method: 'DELETE', scopes: AGENDA, vide: true }); },

  // Relevé pour le bilan : dates et expéditeurs seulement, ni objet ni contenu
  async releve(b, depuis) {
    const hors = new Set(this.suiviDir[b.id] ? [this.suiviDir[b.id]] : []);
    for (const n of ['deleteditems', 'junkemail', 'drafts']) { const f = await this.m(b, `/mailFolders/${n}?$select=id`, { vide: true }); if (f) hors.add(f.id); }
    const env = ((await this.m(b, '/mailFolders/sentitems?$select=id', { vide: true })) || {}).id, moi = (b.adresse || this.email).toLowerCase(), out = [];
    let u = `/messages?$filter=${encodeURIComponent('receivedDateTime ge ' + depuis + 'T00:00:00Z')}&$select=conversationId,receivedDateTime,from,categories,parentFolderId,internetMessageId&$orderby=receivedDateTime%20desc&$top=250`;
    for (let i = 0; u && i < 16; i++) { const r = await this.m(b, u); for (const x of r.value) if (!hors.has(x.parentFolderId)) out.push({ conv: x.conversationId, date: x.receivedDateTime, envoye: x.parentFolderId === env || (gens([x.from || {}])[0].email === moi), cats: window.CLASSEMENT.neuf(x.categories), cle: x.internetMessageId }); u = r['@odata.nextLink']; }
    return { l: out, tronque: !!u };
  },

  /* Emails */
  base: b => b.id === 'moi' ? '/me' : '/users/' + encodeURIComponent(b.adresse),
  m(b, chemin, o = {}) { return this.g(chemin.startsWith('http') ? chemin : this.base(b) + chemin, Object.assign({}, o, { scopes: b.id === 'moi' ? MAIL : PARTAGE, headers: Object.assign({ Prefer: 'IdType="ImmutableId"' }, o.headers) })); },
  forme(b, x, dossier) {
    const f = gens([x.from || {}])[0];
    if (dossier === 'tous') dossier = x.isDraft ? 'drafts' : x.parentFolderId && x.parentFolderId === (this.connus[b.id] || {}).inbox ? 'inbox' : f.email && f.email === (b.adresse || this.email || '').toLowerCase() ? 'sentitems' : 'autre';
    else if (!['inbox', 'sentitems', 'drafts', 'archive', 'deleteditems'].includes(dossier)) dossier = 'autre';
    return { id: x.id, parent: x.parentFolderId || '', cle: x.internetMessageId || x.id, box: b.id, dossier, brouillon: !!x.isDraft, de: f, a: gens(x.toRecipients), sujet: x.subject || '(sans objet)', date: dossier === 'drafts' ? x.lastModifiedDateTime : (dossier === 'sentitems' ? x.sentDateTime : x.receivedDateTime) || x.receivedDateTime, lu: x.isRead, pj: x.hasAttachments, conv: x.conversationId, apercu: x.bodyPreview || '', cats: window.CLASSEMENT.neuf(x.categories), lien: x.webLink || '' };
  },
  async liste(b, dossier, o = {}) {
    let u = o.suite;
    if (!u) u = `${dossier === 'tous' ? '' : '/mailFolders/' + encodeURIComponent(dossier)}/messages?$top=${o.n || 50}&$select=${CHAMPS}` + (o.cherche ? '&$search=' + encodeURIComponent('"' + o.cherche.replace(/["\\]/g, ' ') + '"') : '&$orderby=' + (dossier === 'drafts' ? 'lastModifiedDateTime' : dossier === 'sentitems' ? 'sentDateTime' : 'receivedDateTime') + '%20desc');
    const r = await this.m(b, u);
    if (dossier === 'inbox' && r.value[0]) this.connus[b.id] = { inbox: r.value[0].parentFolderId };
    // Les fiches de suivi internes ne sont jamais montrées comme des messages
    return { items: r.value.filter(x => !this.suiviDir[b.id] || x.parentFolderId !== this.suiviDir[b.id]).map(x => this.forme(b, x, dossier)), suite: r['@odata.nextLink'] || null };
  },
  // Dossiers rangés dans Outlook, sous-dossiers compris
  async dossiers(b, sys) {
    const S = '$top=200&$select=id,displayName,childFolderCount,totalItemCount', out = [];
    // Les dossiers d'Outlook lui-même sont reconnus par leur identité, pas par leur nom : il reste souvent d'anciens dossiers qui portent le même
    const noms = ['deleteditems', 'sentitems', 'drafts', 'archive', 'outbox', 'junkemail', ...(sys ? ['conversationhistory', 'syncissues', 'conflicts', 'localfailures', 'serverfailures', 'clutter', 'scheduled', 'searchfolders'] : [])];
    const lus = []; for (const n of ['inbox', ...noms]) lus.push(await this.m(b, `/mailFolders/${n}?$select=id`, { vide: true }).catch(e => { if (e.code === 400) return null; throw e; }));
    const [boite, ...x] = lus;
    if (!boite || !x[0]) throw { msg: 'La liste des dossiers Outlook est incomplète. Réessayez.' };
    const hors = new Set(x.filter(Boolean).map(f => f.id));
    const lis = async (u, avant, n, pere) => {
      for (let v = u; v;) {
        const r = await this.m(b, v);
        for (const f of r.value) {
          if (f.displayName === DOSSIER_SUIVI || hors.has(f.id) || (!n && /^(historique des conversations|conversation history|probl[eè]mes de synchronisation|sync issues|flux rss|rss feeds|contacts?\b.*)$/i.test(f.displayName))) continue;
          const rec = f.id === boite.id, nom = rec ? '' : avant + f.displayName;
          if (!rec) out.push({ id: f.id, nom, court: f.displayName, n: f.totalItemCount || 0, pere, haut: !n });
          if (f.childFolderCount && n < 9) await lis(`/mailFolders/${encodeURIComponent(f.id)}/childFolders?${S}`, nom ? nom + ' / ' : '', n + 1, rec ? '' : f.id);
        }
        v = r['@odata.nextLink'];
      }
    };
    await lis('/mailFolders?' + S, '', 0, '');
    return out.sort((p, q) => p.nom.localeCompare(q.nom, 'fr'));
  },
  async creeDossier(b, nom) { return (await this.m(b, '/mailFolders', { method: 'POST', headers: J, body: JSON.stringify({ displayName: nom }) })).id; },
  async contenu(b, id) { const l = []; for (let u = `/mailFolders/${encodeURIComponent(id)}/messages?$top=500&$select=id`; u;) { const r = await this.m(b, u); l.push(...r.value.map(x => x.id)); u = r['@odata.nextLink']; } return l; },
  // Tous les emails d'un dossier, sans leur contenu
  async leger(b, dossier, max, suivi) {
    const l = []; let u = `/mailFolders/${dossier}/messages?$top=250&$select=id,subject,from,receivedDateTime,isRead,categories,internetMessageId&$orderby=receivedDateTime%20desc`;
    while (u && l.length < max) { const r = await this.m(b, u); l.push(...r.value.map(x => ({ id: x.id, cle: x.internetMessageId || x.id, sujet: x.subject || '(sans objet)', de: gens([x.from || {}])[0], date: x.receivedDateTime, lu: x.isRead, cats: window.CLASSEMENT.neuf(x.categories) }))); u = r['@odata.nextLink']; if (suivi) suivi(l.length); }
    return l.slice(0, max);
  },
  // Relu juste avant : un dossier qui contient encore un email ou un sous-dossier n'est jamais supprimé
  async oteDossier(b, id) {
    const c = `/mailFolders/${encodeURIComponent(id)}`, f = await this.m(b, c + '?$select=id,childFolderCount,totalItemCount', { vide: true }); if (!f) return true;
    if (f.childFolderCount || f.totalItemCount) return false;
    await this.m(b, c, { method: 'DELETE', vide: true }); return true;
  },
  async ouvre(b, id) {
    const x = await this.m(b, `/messages/${encodeURIComponent(id)}?$select=body,toRecipients,ccRecipients,replyTo,subject,from,internetMessageId,webLink,isDraft`);
    const as = await this.m(b, `/messages/${encodeURIComponent(id)}/attachments?$select=id,name,size,contentType,isInline`);
    const pjs = [], images = {}, corps = decode0(x.body.content || '');
    for (const a of as.value) {
      const genre = a['@odata.type'] || '', item = genre.endsWith('itemAttachment'), pj = { id: a.id, nom: (a.name || 'fichier') + (item && !/\.eml$/i.test(a.name || '') ? '.eml' : ''), taille: a.size, type: item ? 'message/rfc822' : a.contentType || '', lien: genre.endsWith('referenceAttachment') };
      // Une image placée dans le texte s'affiche dans le texte. Tout le reste est montré, même si l'expéditeur l'a déclaré « incorporé »
      if (a.isInline && /^image\/(png|jpe?g|gif|webp)$/i.test(a.contentType || '') && a.size < 3e6) {
        try { const c = await this.m(b, `/messages/${encodeURIComponent(id)}/attachments/${encodeURIComponent(a.id)}`); if (c.contentId && c.contentBytes) { images[c.contentId] = `data:${a.contentType};base64,${c.contentBytes}`; if (corps.includes('cid:' + c.contentId.toLowerCase())) continue; } } catch (e) { /* image proposée en pièce jointe */ }
      }
      pjs.push(pj);
    }
    return { html: x.body.contentType === 'html' ? x.body.content : window.O.texteHtml(x.body.content), a: gens(x.toRecipients), cc: gens(x.ccRecipients), pjs, images, lien: x.webLink || '' };
  },
  // Tous les emails d'un même échange, sauf brouillons, corbeille et indésirables
  async conversation(b, conv) {
    this.exclus = this.exclus || {}; if (!this.exclus[b.id]) { const l = []; for (const n of ['deleteditems', 'junkemail', 'outbox']) { const x = await this.m(b, `/mailFolders/${n}?$select=id`, { vide: true }); if (x) l.push(x.id); } this.exclus[b.id] = l; l.env = ((await this.m(b, '/mailFolders/sentitems?$select=id', { vide: true })) || {}).id; }
    const l = []; let u = `/messages?$top=50&$select=${CHAMPS}&$filter=${encodeURIComponent(`conversationId eq '${conv.replace(/'/g, "''")}'`)}`;
    for (let i = 0; u && i < 4; i++) { const r = await this.m(b, u); l.push(...r.value); u = r['@odata.nextLink']; }
    return l.filter(x => !x.isDraft && !this.exclus[b.id].includes(x.parentFolderId) && x.parentFolderId !== this.suiviDir[b.id]).map(x => this.forme(b, x, x.parentFolderId === this.exclus[b.id].env ? 'sentitems' : 'tous'));
  },
  // Ce que la personne a écrit, sans l'historique recopié en dessous
  async propre(b, id) { const x = await this.m(b, `/messages/${encodeURIComponent(id)}?$select=uniqueBody`, { headers: { Prefer: 'IdType="ImmutableId", outlook.body-content-type="text"' } }); return (x.uniqueBody || {}).content || ''; },
  async pieceJointe(b, id, a) { return (await this.m(b, `/messages/${encodeURIComponent(id)}/attachments/${encodeURIComponent(a)}/$value`, { brut: true })).blob(); },
  maj(b, id, p) { return this.m(b, '/messages/' + encodeURIComponent(id), { method: 'PATCH', headers: J, body: JSON.stringify(p) }); },
  lu(b, id, v) { return this.maj(b, id, { isRead: v }); },
  categories(b, id, c) { return this.maj(b, id, { categories: c }); },
  range(b, id, dossier) { return this.m(b, `/messages/${encodeURIComponent(id)}/move`, { method: 'POST', headers: J, body: JSON.stringify({ destinationId: dossier }) }); },

  /* Écriture : on prépare toujours un brouillon, puis on l'envoie */
  async prepare(b, e) {
    let id = e.brouillon, corps = e.html;
    if (e.mode !== 'nouveau' && !id) {
      const action = e.mode === 'transferer' ? 'createForward' : e.mode === 'repondreTous' ? 'createReplyAll' : 'createReply';
      const d = await this.m(b, `/messages/${encodeURIComponent(e.ref)}/${action}`, { method: 'POST', headers: J, body: '{}' });
      id = e.brouillon = d.id; e.cite = d.body.content;
    }
    if (e.cite) {
      const cite = e.cite, pos = /<body[^>]*>/i.exec(cite);
      corps = pos ? cite.slice(0, pos.index + pos[0].length) + e.html + REPERE + cite.slice(pos.index + pos[0].length) : e.html + REPERE + cite;
    }
    const msg = { subject: e.sujet, body: { contentType: 'HTML', content: corps }, toRecipients: vers(e.a), ccRecipients: vers(e.cc) };
    if (b.id !== 'moi') msg.from = { emailAddress: { address: b.adresse } };
    if (id) await this.maj(b, id, msg);
    else id = (await this.m(b, '/messages', { method: 'POST', headers: J, body: JSON.stringify(msg) })).id;
    e.brouillon = id; // en cas d'échec ensuite, on reprend ce brouillon au lieu d'en créer un second
    if (e.image && e.imageFaite !== id) {
      const x = /^data:([^;]+);base64,(.+)$/.exec(e.image.data);
      await this.m(b, `/messages/${encodeURIComponent(id)}/attachments`, { method: 'POST', headers: J, body: JSON.stringify({ '@odata.type': '#microsoft.graph.fileAttachment', name: 'signature.' + x[1].split('/')[1], contentType: x[1], contentId: e.image.cid, isInline: true, contentBytes: x[2] }) });
      e.imageFaite = id;
    }
    while (e.fichiers.length) { await this.joint(b, id, e.fichiers[0]); e.fichiers.shift(); e.pjPosee = 1; }
    return id;
  },
  async joint(b, id, f) {
    if (f.size > LIMITE_PJ) throw { msg: `« ${f.name} » dépasse 20 Mo. Déposez-le dans SharePoint et envoyez le lien.` };
    const p = `/messages/${encodeURIComponent(id)}/attachments`;
    if (f.size <= PETITE_PJ) {
      const o = new Uint8Array(await f.arrayBuffer()); let s = '';
      for (let i = 0; i < o.length; i += 32768) s += String.fromCharCode.apply(null, o.subarray(i, i + 32768));
      await this.m(b, p, { method: 'POST', headers: J, body: JSON.stringify({ '@odata.type': '#microsoft.graph.fileAttachment', name: f.name, contentType: f.type || 'application/octet-stream', contentBytes: btoa(s) }) });
      return;
    }
    const s = await this.m(b, p + '/createUploadSession', { method: 'POST', headers: J, body: JSON.stringify({ AttachmentItem: { attachmentType: 'file', name: f.name, size: f.size } }) });
    const L = 327680 * 9;
    for (let i = 0; i < f.size; i += L) {
      const fin = Math.min(i + L, f.size);
      const r = await fetch(s.uploadUrl, { method: 'PUT', headers: { 'Content-Range': `bytes ${i}-${fin - 1}/${f.size}`, 'Content-Type': 'application/octet-stream' }, body: f.slice(i, fin) });
      if (!r.ok) throw { msg: `L'envoi de « ${f.name} » a été interrompu.` };
    }
  },
  // Conversation notée avant le départ, pour savoir ensuite si quelqu'un a répondu
  async noteConv(b, e, id) { if (e.suivre) e.conv = (await this.m(b, `/messages/${encodeURIComponent(id)}?$select=conversationId`)).conversationId; },
  // Expéditeur déjà connu : un email plus ancien, ou un email que je lui ai envoyé
  async connu(b, email, depuis) { const r = await this.m(b, `/messages?$top=25&$select=id,from,receivedDateTime,isDraft&$search=${encodeURIComponent('"participants:' + email.replace(/["\\]/g, '') + '"')}`), moi = (this.email || '').toLowerCase(); return r.value.some(x => !x.isDraft && (x.receivedDateTime < depuis || gens([x.from || {}])[0].email.toLowerCase() === moi)); },
  async envoie(b, e) { const id = await this.prepare(b, e); await this.noteConv(b, e, id); await this.m(b, `/messages/${encodeURIComponent(id)}/send`, { method: 'POST' }); },
  brouillon(b, e) { return this.prepare(b, e); },
  // Brouillon automatique abandonné. Un email déjà parti n'est jamais touché
  async oteBrouillon(b, id) { const x = await this.m(b, `/messages/${encodeURIComponent(id)}?$select=id,isDraft`, { vide: true }); if (x && x.isDraft) await this.m(b, `/messages/${encodeURIComponent(id)}`, { method: 'DELETE', vide: true }); },
  // Envoi programmé : l'email est remis à Exchange avec une heure de départ. Il part même si l'Espace est fermé
  heure(b, id, quand) { return this.maj(b, id, { singleValueExtendedProperties: [{ id: 'SystemTime 0x3FEF', value: quand }] }); },
  async programme(b, e, quand) { const id = await this.prepare(b, e); await this.noteConv(b, e, id); await this.heure(b, id, quand); await this.m(b, `/messages/${encodeURIComponent(id)}/send`, { method: 'POST' }); return id; },
  async etatProgramme(b, id) {
    const x = await this.m(b, `/messages/${encodeURIComponent(id)}?$select=id,parentFolderId`, { vide: true }); if (!x) return 'absent';
    const env = await this.m(b, '/mailFolders/sentitems?$select=id', { vide: true }), sup = await this.m(b, '/mailFolders/deleteditems?$select=id', { vide: true });
    return env && env.id === x.parentFolderId ? 'parti' : sup && sup.id === x.parentFolderId ? 'absent' : 'attend';
  },
  // Annulation : une copie modifiable est gardée en brouillon avant de retirer l'envoi
  async annuleProgramme(b, id) {
    if (await this.etatProgramme(b, id) !== 'attend') return { parti: true };
    const c = await this.m(b, `/messages/${encodeURIComponent(id)}/copy`, { method: 'POST', headers: J, body: JSON.stringify({ destinationId: 'drafts' }) });
    try { await this.m(b, `/messages/${encodeURIComponent(id)}`, { method: 'DELETE' }); }
    catch (e) { await this.m(b, `/messages/${encodeURIComponent(c.id)}`, { method: 'DELETE', vide: true }).catch(() => {}); throw e; }
    if (c.isDraft === false) return { copie: false };
    await this.heure(b, c.id, new Date().toISOString()); // une heure passée : le prochain envoi sera immédiat
    return { copie: c.id };
  },

  /* Suivi : une fiche par message, rangée dans un dossier masqué de la boîte elle-même.
     Seules les personnes qui ont accès à la boîte dans Outlook peuvent donc le lire. */
  async dirSuivi(b, creer) {
    if (this.suiviDir[b.id]) return this.suiviDir[b.id];
    const r = await this.m(b, `/mailFolders?includeHiddenFolders=true&$top=200&$select=id,displayName`);
    let d = r.value.find(x => x.displayName === DOSSIER_SUIVI);
    if (!d && creer) d = await this.m(b, '/mailFolders', { method: 'POST', headers: J, body: JSON.stringify({ displayName: DOSSIER_SUIVI, isHidden: true }) });
    return d ? (this.suiviDir[b.id] = d.id) : null;
  },
  // Première lecture : toutes les fiches. Ensuite, seulement celles qui ont changé
  async lisSuivi(b) {
    const d = await this.dirSuivi(b, false); if (!d) { this.suiviId[b.id] = {}; return {}; }
    const H = { headers: { Prefer: 'IdType="ImmutableId", outlook.body-content-type="text"' } }, ids = this.suiviId[b.id] = this.suiviId[b.id] || {}, av = this.fiches[b.id];
    const base = `/mailFolders/${d}/messages?$top=250&$select=id,subject,body,lastModifiedDateTime`, tri = '&$orderby=lastModifiedDateTime%20desc';
    const pose = (c, x) => { if ((x.lastModifiedDateTime || '') > c.vu) c.vu = x.lastModifiedDateTime; let f; try { f = decode(x.body.content); } catch (e) { return; /* fiche illisible ignorée */ } const y = c.f[x.subject]; if (y && (y.maj || '') >= (f.maj || '')) return; c.f[x.subject] = f; ids[x.subject] = x.id; };
    const pages = async (c, u, max) => { for (let i = 0; u && i < max; i++) { const r = await this.m(b, u, H); r.value.forEach(x => pose(c, x)); u = r['@odata.nextLink']; } return !u; };
    if (av && av.vu) { try { if (await pages(av, base + '&$filter=' + encodeURIComponent('lastModifiedDateTime ge ' + av.vu) + tri, 40)) return av.f; } catch (e) { if (e.code !== 400) throw e; } }
    const c = { f: {}, vu: '' };
    // Réglages personnels et validations : lus à part s'il y a trop de fiches pour tout lire
    if (!await pages(c, base + tri, 40)) await pages(c, base + '&$filter=' + encodeURIComponent(b.id === 'moi' ? PERSO.map(k => `subject eq '${k}'`).join(' or ') : "startswith(subject,'valid:')"), 10);
    if (av) for (const [k, f] of Object.entries(av.f)) if ((f.maj || '') > ((c.f[k] || {}).maj || '') && c.f[k]) c.f[k] = f; // une écriture faite pendant la lecture n'est pas perdue
    this.fiches[b.id] = c; return c.f;
  },
  // On relit la fiche juste avant d'écrire pour garder ce qu'un collègue vient d'ajouter
  async ecrisSuivi(b, cle, fn) {
    const d = await this.dirSuivi(b, true), ids = this.suiviId[b.id] = this.suiviId[b.id] || {};
    let f = {}, x = null;
    const P = { Prefer: 'IdType="ImmutableId", outlook.body-content-type="text"' };
    if (ids[cle]) x = await this.m(b, `/messages/${encodeURIComponent(ids[cle])}?$select=id,body`, { headers: P, vide: true });
    if (!x) x = (await this.m(b, `/mailFolders/${d}/messages?$top=1&$select=id,body&$filter=${encodeURIComponent(`subject eq '${cle.replace(/'/g, "''")}'`)}`, { headers: P })).value[0] || null;
    if (x) { ids[cle] = x.id; try { f = decode(x.body.content); } catch (e) { /* fiche refaite */ } }
    fn(f); f.maj = new Date().toISOString();
    const c = { subject: cle, body: { contentType: 'text', content: code(f) } };
    if (x) await this.maj(b, x.id, c); else ids[cle] = (await this.m(b, `/mailFolders/${d}/messages`, { method: 'POST', headers: J, body: JSON.stringify(c) })).id;
    if (this.fiches[b.id]) this.fiches[b.id].f[cle] = f;
    return f;
  }
};
window.MICROSOFT = M;
})();
