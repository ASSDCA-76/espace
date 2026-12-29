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
        c=b.new_context(viewport={'width':w,'height':h},accept_downloads=True); c.clock.install(time='2026-12-29T18:00:00Z'); g=c.new_page(); g.route('**/config.js*',lambda r:r.fulfill(body=open('../config.js').read().replace('window.APP_CONFIG = {','window.APP_CONFIG = { delaiBrouillon: 1,').replace('f747388f-cced-4925-bf99-811e2e030b56','').replace('window.APP_CONFIG = {','window.APP_CONFIG = { delaiEnvoi: %d,'%DELAI[0]),content_type='text/javascript')); g.set_default_timeout(6000)
        g.on('pageerror',lambda e:errs.append('PAGE '+str(e))); g.on('console',lambda m:errs.append(m.text) if m.type=='error' else None); return g

    hid=lambda g: g.evaluate("document.querySelector('#toast').className=''"); env=lambda g: g.locator('dialog').last.locator('button[type=submit]').click(); db=lambda g:g.evaluate("JSON.parse(localStorage.getItem('assdca_espace_demo'))")
    br=lambda g:[m for m in db(g)['mails'] if m['dossier']=='drafts' and 'Essai auto' in m['sujet']]
    for w,h in ((390,844),(884,1104),(1440,900)):
        g=nouvelle(w,h); g.goto(U+'#messages'); g.wait_for_selector('.mi')
        g.click('text=Nouvel email'); g.fill('#ea','incomplet'); g.fill('#es','Essai auto'); g.fill('#et','Texte un'); g.wait_for_selector('#eauto >> text=Gardé en brouillon'); ok('gardé, adresse incomplète', br(g)[0]['texte']=='Texte un'); g.fill('#et','Texte deux'); g.wait_for_timeout(1400); ok('un seul brouillon, à jour', len(br(g))==1 and br(g)[0]['texte']=='Texte deux'); g.locator('#eauto').scroll_into_view_if_needed(); g.screenshot(path=f'e1-{w}.png')
        g.select_option('#eb','com'); g.fill('#et','Texte trois'); g.wait_for_timeout(1400); ok('suit la boîte choisie', len(br(g))==1 and br(g)[0]['box']=='com')
        g.click('dialog >> text=Fermer'); env(g); g.wait_for_selector('dialog',state='detached'); g.wait_for_timeout(200); ok('abandon : brouillon retiré', not br(g))
        g.click('text=Nouvel email'); g.fill('#ea','x@exemple.fr'); g.fill('#es','Essai auto'); g.fill('#et','Départ'); g.click('#eq'); g.wait_for_selector('dialog',state='detached'); g.select_option('#filtre','drafts'); g.click('#liste >> text=Essai auto'); g.fill('#et','Autre'); g.wait_for_timeout(1400); ok('brouillon existant à jour', br(g)[0]['texte']=='Autre'); g.click('dialog >> text=Fermer'); env(g); g.wait_for_timeout(400); ok('abandon : ancien texte retrouvé', br(g)[0]['texte']=='Départ')
        hid(g); g.click('#liste >> text=Essai auto'); g.fill('#et','Final'); g.wait_for_timeout(1300); g.click('#ev'); env(g); g.wait_for_selector('#toast >> text=Envoi simulé'); g.wait_for_timeout(300); ok('envoyé, plus de brouillon', not br(g)); g.select_option('#filtre','tout')
        # sauvegarde et partages
        g.goto(U+'#acces'); g.wait_for_selector('text=Copies de sécurité'); g.wait_for_selector('text=Revenir à cette copie'); ok('copie faite à l ouverture', len(db(g)['copies'])==1); g.reload(); g.wait_for_selector('text=Copies de sécurité'); g.wait_for_timeout(300); ok('pas de seconde copie la même semaine', len(db(g)['copies'])==1)
        g.goto(U+'#reunions-echeances'); g.wait_for_selector('.li >> text=Assurance des locaux'); hid(g); g.click('.li >> text=Assurance des locaux'); g.wait_for_selector('dialog'); g.evaluate("(()=>{const k='assdca_espace_demo',d=JSON.parse(localStorage.getItem(k));d.bureau.echeances=d.bureau.echeances.filter(x=>x.id!=='g1');d.v.bureau++;localStorage.setItem(k,JSON.stringify(d))})()"); g.reload(); g.wait_for_selector('[data-a=ech]'); g.wait_for_timeout(500); ok('échéance supprimée', g.locator('.li >> text=Assurance des locaux').count()==0)
        g.goto(U+'#acces'); hid(g); g.click('text=Revenir à cette copie'); g.wait_for_selector('#rc-bureau'); env(g); g.wait_for_selector('.err >> text=Cochez'); g.check('#rc-bureau'); g.check('#rc-acces'); g.screenshot(path=f'e2-{w}.png'); env(g); g.wait_for_selector('#toast >> text=Retour à la copie'); ok('état d avant copié', len(db(g)['copies'])==2); g.locator('text=Sécurité et sauvegarde').scroll_into_view_if_needed(); hid(g); g.screenshot(path=f'e3-{w}.png'); g.goto(U+'#reunions-echeances'); g.wait_for_selector('.li >> text=Assurance des locaux'); ok('échéance revenue', True)
        g.goto(U+'#acces'); g.click('[data-a=partages]'); g.wait_for_selector('dialog >> text=Paul Ancien'); hid(g); g.screenshot(path=f'e4-{w}.png'); g.click('text=Fermer le partage'); g.wait_for_selector('#toast >> text=Partage fermé'); ok('partage fermé', g.locator('dialog >> text=Paul Ancien').count()==0); g.click('dialog >> text=Fermer >> nth=-1'); ok('sans débordement', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    b.close()
print('erreurs:',errs)
