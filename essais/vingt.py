from nav import nav
import sys,os
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8790/'
errs=[]; DELAI=[0]
def ok(n,c):
    print(('ok    ' if c else 'ECHEC ')+n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def nouvelle(w,h):
        c=b.new_context(viewport={'width':w,'height':h},accept_downloads=True); c.clock.install(time='2026-12-29T18:00:00Z'); g=c.new_page(); g.route('**/config.js*',lambda r:r.fulfill(body=open('../config.js').read().replace('f747388f-cced-4925-bf99-811e2e030b56','').replace('window.APP_CONFIG = {','window.APP_CONFIG = { delaiEnvoi: %d,'%DELAI[0]),content_type='text/javascript')); g.set_default_timeout(6000)
        g.on('pageerror',lambda e:errs.append('PAGE '+str(e))); g.on('console',lambda m:errs.append(m.text) if m.type=='error' else None); return g
    hid=lambda g: g.evaluate("document.querySelector('#toast').className=''"); env=lambda g: g.locator('dialog').last.locator('button[type=submit]').click(); ac=lambda g:{p['email']:p for p in g.evaluate("JSON.parse(localStorage.getItem('assdca_espace_demo'))")['acces']['personnes']}
    for w,h in ((390,844),(884,1104),(1440,900)):
        g=nouvelle(w,h); g.goto(U+'#annuaire'); g.wait_for_selector('.li >> text=Zoé Garnier'); t=g.inner_text('.pg'); ok('boîte partagée cachée, comptes visibles', 'communication@exemple.fr' not in t and 'Copieur' in t and 'Tous (9)' in t); g.screenshot(path=f'f1-{w}.png')
        g.click('.li >> text=Copieur du siège'); g.click('#gq2'); g.wait_for_selector('#toast >> text=masqué'); ok('compte masqué', g.locator('.li >> text=Copieur').count()==0); g.click('.chip >> text=Masqués'); g.wait_for_selector('.li >> text=Copieur'); ok('retrouvé dans Masqués', g.locator('.li').count()==2); hid(g); g.click('.chip >> text=Tous')
        g.type('#aq','zoe'); g.wait_for_timeout(100); ok('recherche sans accent', g.locator('.li').count()==1 and g.input_value('#aq')=='zoe'); g.click('.li >> text=Zoé'); g.wait_for_selector('#ga'); ok('aucun accès coché au départ', g.locator('dialog #gm input:checked, dialog #gc input:checked').count()==0 and g.is_checked('#gi')); g.check('#gb0'); g.check('#gr'); g.check('#gp'); g.screenshot(path=f'f2-{w}.png'); g.click('summary'); t=g.input_value('#gt'); ok('email préparé selon les accès', 'Bonjour Zoé,' in t and 'boîte partagée Communication' in t and 'les projets' in t and 'la communication' not in t); g.locator('#gt').scroll_into_view_if_needed(); g.screenshot(path=f'f4-{w}.png'); g.fill('#gt',t+' Ajout.'); g.uncheck('#gp'); g.check('#gp'); ok('texte modifié conservé', g.input_value('#gt').endswith('Ajout.')); env(g); g.wait_for_selector('dialog >> text=il reste à faire'); t=g.inner_text('dialog'); ok('reste à faire', 'Communication' in t and 'Suivi des projets' in t); g.screenshot(path=f'f3-{w}.png'); ok('email annoncé', 'Envoi simulé' in t); g.click('text=Compris'); p=ac(g)['zoe@exemple.fr']; ms=[m for m in g.evaluate("JSON.parse(localStorage.getItem('assdca_espace_demo'))")['mails'] if m['a'] and m['a'][0]['email']=='zoe@exemple.fr']; ok('un seul email, texte relu', len(ms)==1 and ms[0]['dossier']=='sentitems' and ms[0]['texte'].endswith('Ajout.') and bool(p.get('prevenu'))); ok('accès donnés', p['acces']=='membre' and p['boites']==['com'] and p['projets'] and p['bureau'] and not p['com'])
        g.click('.li >> text=Zoé'); ok('pas de second email par défaut', not g.is_checked('#gi') and 'Déjà prévenu' in g.inner_text('dialog')); g.select_option('#ga','admin'); ok('boîtes repliées', not g.locator('#gb0').is_visible()); env(g); g.wait_for_selector('text=Nommer administrateur ?'); env(g); g.wait_for_timeout(300); ok('administrateur', ac(g)['zoe@exemple.fr']['acces']=='admin'); 
        if g.locator('text=Compris').count(): g.click('text=Compris')
        g.click('.li >> text=Zoé'); g.select_option('#ga','aucun'); env(g); env(g); g.wait_for_selector('#toast >> text=Accès retiré'); ok('retiré', 'zoe@exemple.fr' not in ac(g)); hid(g)
        g.fill('#aq','camille'); g.click('.li >> text=Camille'); g.wait_for_selector('#toast >> text=propres accès'); ok('pas sur soi-même', g.locator('dialog').count()==0)
        g.goto(U+'#acces'); g.click("text=Choisir dans l'annuaire"); g.wait_for_selector('h1 >> text=Annuaire'); ok('sans débordement', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        hid(g); g.click('.demo >> text=Claire'); g.wait_for_selector('.li'); g.goto(U+'#annuaire'); g.wait_for_timeout(300); ok('membre : ni annuaire ni accès', 'Annuaire' not in g.inner_text('#zone') and 'zoe@' not in g.content()); g.goto(U+'#acces'); g.wait_for_timeout(300); ok('page Accès fermée au membre', 'Personnes approuvées' not in g.inner_text('#zone'))
    b.close()
print('erreurs:',errs)
