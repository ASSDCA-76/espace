# Sommaires des rubriques chargées : téléphone, tablette, ordinateur, droits limités
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8790/'
def ok(n,c): print(('ok    ' if c else 'ECHEC ')+n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def page(w,h,role=None):
        c=b.new_context(viewport={'width':w,'height':h}); c.clock.install(time='2026-12-29T18:00:00Z'); g=c.new_page(); g.set_default_timeout(6000)
        g.route('**/config.js*',lambda r:r.fulfill(body=open('../config.js').read().replace('f747388f-cced-4925-bf99-811e2e030b56',''),content_type='text/javascript'))
        if role is not None: g.route('**/js/demo.js*',lambda r:r.fulfill(body=open('../js/demo.js').read().replace("acces: 'admin', boites: [], projets: true","acces: 'membre', boites: [], "+role+"projets: true",1),content_type='text/javascript'))
        g.on('pageerror',lambda e:print('PAGE '+str(e))); g.goto(U); g.wait_for_selector('.li'); return g
    large=lambda g: g.evaluate('document.documentElement.scrollWidth<=innerWidth')
    for w,h in ((390,780),(344,740)):
        g=page(w,h); T=f'{w} : '
        g.click('#bot >> text=Association'); g.wait_for_selector('.som-ml'); ok(T+'sept pages, deux groupes', g.locator('.som-ml').count()==7 and g.locator('.som-mt').all_inner_texts()==['Gouvernance','Suivi'])
        ok(T+'aucune bulle', g.locator('#onglets .chip').count()==0); ok(T+'tient en largeur', large(g)); ok(T+'rubrique active', g.locator('#bot a.on').inner_text().endswith('Association')); ok(T+'titre', g.title().startswith('Association'))
        n=sum(int(x) for x in g.locator('.som-mn').all_inner_texts()); ok(T+'compteurs identiques au menu', str(n)==g.locator('#bot a.on .n').inner_text())
        for t in ('Conseil','Assemblée','CAP 2031','Réunions','Décisions','Échéances','Subventions'):
            g.locator('.som-ml',has_text=t).first.click(); g.wait_for_selector('.som-rv'); ok(T+t+' : ouvre, sans bulle, avec retour', g.locator('#onglets .chip').count()==0 and g.locator('.som-ml').count()==0 and g.title().startswith(t)); g.click('.som-rv'); g.wait_for_selector('.som-ml')
        g.click('#bot >> text=Échanges'); g.wait_for_timeout(150); ok(T+'Échanges garde ses trois bulles', g.locator('#onglets .chip').count()==3)
        g.click('[data-a=pop][data-v=compte]'); ok(T+'une seule ligne Réglages', g.locator('#pop a.gr').count()==1); g.click('#pop >> text=Réglages'); g.wait_for_selector('.som-ml'); ok(T+'réglages en trois groupes', g.locator('.som-ml').count()==7 and g.locator('.som-mt').count()==3)
        for t in ('Dossiers','Signature','Expéditeurs','Bilan','Alertes','Annuaire','Accès'):
            g.locator('.som-ml',has=g.locator('b',has_text=t)).click(); g.wait_for_selector('.som-rv >> text=Réglages'); g.click('.som-rv'); g.wait_for_selector('.som-ml')
        ok(T+'sept réglages ouverts',True)
        g.goto(U+'#menu-inconnu'); g.wait_for_timeout(200); ok(T+'adresse inconnue : accueil', g.title().startswith('Accueil'))
        g.goto(U+'#menu-echanges'); g.wait_for_timeout(200); ok(T+'rubrique courte : sa première page', g.title().startswith('Messages'))
        # Personne limitée au conseil et à CAP 2031, puis sans aucun écran de l'association
        g=page(w,h,'conseil: true, cap: true, '); g.goto(U+'#menu-asso'); g.wait_for_timeout(300); ok(T+'droits limités : deux bulles, rien d autre', g.locator('.som-ml').count()==0 and g.locator('#onglets .chip').all_inner_texts()[0].startswith('Conseil') and g.locator('#onglets .chip').count()==2)
        g=page(w,h,'bureau: true, cap: true, '); g.goto(U+'#menu-asso'); g.wait_for_timeout(300); x=' '.join(g.locator('.som-ml b').all_inner_texts()); ok(T+'droits limités : cinq pages permises seulement', x=='CAP 2031 Réunions Décisions Échéances Subventions')
        g=page(w,h,''); g.goto(U+'#menu-asso'); g.wait_for_timeout(300); ok(T+'sans droit : ni sommaire ni rubrique', g.locator('.som-ml').count()==0 and g.locator('#bot >> text=Association').count()==0 and g.title().startswith('Accueil'))
    g=page(900,1000); g.click('#nav [data-v=asso]'); g.wait_for_selector('.som-ml'); ok('tablette : sommaire', g.locator('.som-ml').count()==7 and large(g)); g.screenshot(path='m1-900.png'); g.locator('.som-ml',has_text='CAP').click(); g.wait_for_timeout(200); ok('tablette : retour', g.locator('.som-rv').is_visible())
    g=page(1440,900); g.click('#nav [data-v=asso]'); g.wait_for_timeout(200); ok('ordinateur : sept pages et deux titres', g.locator('#nav .sous:not([hidden]) .pa').count()==7 and g.locator('#nav .sous:not([hidden]) .som-mt0').count()==2); ok('ordinateur : ouvre une page', g.locator('.som-ml').count()==0); g.locator('#nav .pa',has_text='Subventions').click(); g.wait_for_timeout(150); ok('ordinateur : page choisie', g.title().startswith('Subventions'))
    b.close()
