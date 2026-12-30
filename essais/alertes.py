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
    hid=lambda g: g.evaluate("document.querySelector('#toast').className=''"); al=lambda g:(g.evaluate("JSON.parse(localStorage.getItem('assdca_espace_demo'))").get('al') or {}).get('camille',[]); env=lambda g: g.locator('dialog').last.locator('button[type=submit]').click()
    for w,h in ((390,844),(884,1104),(1440,900)):
        g=nouvelle(w,h); g.goto(U+'#alertes'); g.wait_for_selector('text=Alertes arrêtées'); g.wait_for_timeout(400); ok('rien sans accord', al(g)==[]); hid(g); g.click('[data-a=alOn]'); g.wait_for_selector('#toast >> text=Alertes actives'); l=al(g); ok('rappels posés, à venir, à 10 h', len(l)>3 and all(x['q']>'2026-12-29T' and x['q'].endswith('10:00') for x in l)); ks={x['k'].split(':')[0] for x in l}; ok('échéances et réunions', {'ech','reu'}<=ks); g.wait_for_timeout(100); hid(g); g.screenshot(path=f'h1-{w}.png',full_page=False); n=len(l); g.reload(); g.wait_for_timeout(3600); ok('aucun doublon après réouverture', len(al(g))==n)
        g.fill('#alh','18:00'); g.dispatch_event('#alh','change'); g.wait_for_selector('#toast >> text=Heure enregistrée'); ok('heure changée, mêmes rappels', len(al(g))>=n and all(x['q'].endswith('18:00') for x in al(g))); hid(g); g.locator('[data-v=reu]').uncheck(); g.wait_for_selector('#toast >> text=Réglage enregistré'); ok('réunions retirées', not any(x['k'].startswith('reu') for x in al(g)))
        g.locator('text=Prochaines alertes').scroll_into_view_if_needed(); hid(g); g.screenshot(path=f'h2-{w}.png')
        hid(g); g.click('[data-a=alTest]'); g.wait_for_selector('#toast >> text=Alerte posée'); ok('alerte d essai dans 10 minutes', any(x['k'].startswith('test:') and '2026-12-29T' in x['q'] for x in al(g)))
        hid(g); g.click('[data-a=alConge]'); g.wait_for_selector('#toast >> text=deux dates'); g.fill('#acd','2027-01-02'); g.fill('#aca','2027-01-15'); g.locator('#acd').scroll_into_view_if_needed(); hid(g); g.screenshot(path=f'i1-{w}.png'); g.click('[data-a=alConge]'); g.wait_for_selector('#toast >> text=Aucune alerte du'); q=[x for x in al(g) if not x['k'].startswith('test')]; print(sorted((x['q'],x['t']) for x in q)[:6]); ok('aucune alerte pendant les vacances', q and not any('2027-01-02'<=x['q'][:10]<='2027-01-15' for x in q)); ok('échéance pendant l absence : prévenu avant', any(x['q'][:10] in ('2026-12-30','2027-01-01') and 'Assurance des locaux' in x['t'] and x['t'].startswith('Dans ') for x in q)); hid(g); g.screenshot(path=f'i2-{w}.png'); g.click('[data-a=alCongeX]'); g.wait_for_selector('#toast >> text=reprennent'); ok('reprise', any('2027-01-02'<=x['q'][:10]<='2027-01-15' for x in al(g)))
        hid(g); g.locator('[data-c=alW]').check(); g.wait_for_selector('#toast >> text=Réglage enregistré'); import datetime as D; ok('rien le week-end', not any(D.date.fromisoformat(x['q'][:10]).weekday()>4 for x in al(g) if not x['k'].startswith('test')))
        g.goto(U+'#messages'); hid(g); g.click('#liste >> text=Convention à signer'); g.click('#actions >> text=Plus tard'); g.click('dialog >> text=Lundi,'); g.wait_for_timeout(3600); ok('email à reprendre ajouté seul', any(x['k'].startswith('plus:') and '2027-01-04T18:00'==x['q'] for x in al(g)))
        g.goto(U+'#alertes'); hid(g); g.click('[data-a=alOn]'); g.wait_for_selector('#toast >> text=Alertes arrêtées'); ok('arrêt : agenda nettoyé', al(g)==[]); ok('sans débordement', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    b.close()
print('erreurs:',errs)
