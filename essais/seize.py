from nav import nav
s=open('demo.py').read(); i=s.index("    g=nouvelle(1440,900); g.goto(U)")
s=s[:i]+r'''
    hid=lambda g: g.evaluate("document.querySelector('#toast').className=''")
    for w,h in ((390,844),(884,1104),(1440,900)):
        g=nouvelle(w,h); g.goto(U+'#messages'); g.wait_for_selector('.mi'); g.click('#liste >> text=Convention à signer'); g.wait_for_selector('#conv >> text=3 emails'); g.wait_for_timeout(300); hid(g); t=g.inner_text('#conv'); ok('ordre et bandeau', t.index('rue du Port')<t.index('nous convient')<t.index('affiché au-dessus') and 'ATTENTION' not in t); g.locator('#conv').scroll_into_view_if_needed(); g.evaluate("document.querySelector('#lecture').scrollTop=9999"); g.wait_for_timeout(100); g.screenshot(path=f'b1-{w}.png')
        g.locator('.bul.moi >> text=Ouvrir').click(); g.wait_for_timeout(400); ok('autre email ouvert', 'Envoyé' in g.inner_text('#entete') and '3 emails' in g.inner_text('#conv')); 
        if w<701: g.click('text=Retour')
        g.click('#liste >> text=Point sur le dispositif'); g.wait_for_selector('#feuille iframe'); g.wait_for_timeout(300); ok('email seul : pas de conversation', g.inner_text('#conv')=='')
        if w<701: g.click('text=Retour')
        g.click('text=Nouvel email'); g.fill('#ea','paul@gmial.com'); g.fill('#es','Devis'); g.fill('#et','Bonjour {nom},\n\nVous trouverez ci-joint le devis.'); g.click('#ev'); g.wait_for_selector('text=À vérifier avant'); g.wait_for_timeout(150); g.screenshot(path=f'b2-{w}.png'); ok('trois alertes', g.locator('dialog').last.locator('.avis').count()==3); g.click('text=Corriger'); g.wait_for_timeout(250); ok('adresse corrigée', g.input_value('#ea')=='paul@gmail.com'); g.fill('#et','Bonjour,\n\nVous trouverez ci-joint le devis.'); g.set_input_files('#ef',{'name':'devis.pdf','mimeType':'application/pdf','buffer':b'abc'}); g.click('#ev'); g.wait_for_selector('text=Envoyer ce message ?'); ok('plus d alerte', g.locator('text=À vérifier avant').count()==0); g.locator('dialog').last.locator('button[type=submit]').click(); g.wait_for_selector('#toast >> text=Envoi simulé')
        ok('sans débordement', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    b.close()
print('erreurs:',errs)
'''
exec(compile(s,'seize','exec'))
