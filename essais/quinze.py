from nav import nav
s=open('demo.py').read(); i=s.index("    g=nouvelle(1440,900); g.goto(U)")
s=s[:i]+r'''
    hid=lambda g: g.evaluate("document.querySelector('#toast').className=''")
    for w,h in ((390,844),(884,1104),(1440,900)):
        g=nouvelle(w,h); g.goto(U+'?faire=note'); g.wait_for_selector('#nn'); ok('raccourci note', '?' not in g.url); g.click('dialog [data-x]'); g.goto(U+'?faire=email'); g.wait_for_selector('#ea'); hid(g)
        g.fill('#ea','mairie@exemple.fr'); g.fill('#es','Pour plus tard'); g.fill('#et','Texte prévu'); g.select_option('#en','choix'); ok('date visible', g.locator('#enh').is_visible() and g.inner_text('#ev')=='Programmer'); g.fill('#enh','2026-01-01T08:00'); g.click('#ev'); g.wait_for_selector('.err >> text=plus de cinq'); g.fill('#enh','2027-01-04T07:30'); g.locator('#enh').scroll_into_view_if_needed(); g.screenshot(path=f'a1-{w}.png'); g.click('#ev'); g.wait_for_timeout(150); g.screenshot(path=f'a2-{w}.png'); g.locator('dialog').last.locator('button[type=submit]').click(); g.wait_for_selector('#toast >> text=4 janvier à 07:30'); hid(g)
        g.goto(U+'#messages'); g.wait_for_selector('.mi'); g.screenshot(path=f'a5-{w}.png'); g.click('[data-a=progVoir]'); g.wait_for_timeout(150); g.screenshot(path=f'a3-{w}.png'); g.click('text=Annuler et reprendre'); g.wait_for_selector('#et'); ok('repris', g.input_value('#et')=='Texte prévu'); g.click('dialog [data-x]'); g.wait_for_timeout(200); 
        if g.locator('dialog').count(): g.locator('dialog').last.locator('button[type=submit]').click()
        ok('plus de programmation', g.locator('[data-a=progVoir]').count()==0)
        g.click('#liste >> text=Attestation d'); g.wait_for_selector('#actions >> text=Transmettre la facture'); hid(g); g.click('#actions >> text=Transmettre la facture'); g.fill('#fa','rien'); g.click('dialog button[type=submit]'); g.wait_for_selector('.err'); g.fill('#fa','hugo@exemple.fr'); g.screenshot(path=f'a4-{w}.png'); g.click('dialog button[type=submit]'); g.wait_for_selector('#toast >> text=facture transmise'); g.goto(U+'#messages'); g.wait_for_selector('.mi'); ok('sortie de la réception', g.locator('#liste >> text=Attestation d').count()==0); g.select_option('#filtre',label='Finances et contrats'); g.wait_for_selector('#liste >> text=Transmise'); g.click('#liste >> text=Attestation d'); hid(g); g.click('#actions >> text=Transmettre la facture'); g.wait_for_selector('text=Déjà transmise'); ok('adresse retenue, doublon signalé', g.input_value('#fa')=='hugo@exemple.fr'); g.click('dialog [data-x]')
        ok('sans débordement', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    b.close()
print('erreurs:',errs)
'''
exec(compile(s,'quinze','exec'))
