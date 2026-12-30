from nav import nav
s=open('demo.py').read(); i=s.index("    g=nouvelle(1440,900); g.goto(U)")
s=s[:i]+r'''
    g=nouvelle(1440,900); g.goto(U); g.wait_for_selector('.li'); g.wait_for_timeout(300)
    ok('échéance dans la journée', g.locator('.li >> text=Assurance des locaux').count()==1)
    g.fill('#nv','Appeler la mairie pour les barrières'); g.press('#nv','Enter'); g.wait_for_selector('.nt >> text=barrières'); g.wait_for_timeout(200); ok('note, case vidée', g.input_value('#nv')==''); g.screenshot(path='30-jour.png')
    g.locator('.nt').locator('text=Tâche').click(); ok('note reprise en tâche', 'barrières' in g.input_value('#tt')); g.click('dialog button[type=submit]'); g.wait_for_selector('dialog',state='detached'); g.wait_for_timeout(200); ok('note retirée après', g.locator('.nt').count()==0)
    (g.click('.haut .creer'),g.click('.pan >> text=Note')); g.fill('#nn','<script>x'); g.click('dialog button[type=submit]'); g.wait_for_selector('.err'); ok('note piégée refusée',True); g.click('dialog [data-x]')
    nav(g,'Qui attend quoi'); g.wait_for_selector('text=On vous doit'); t=g.inner_text('.pg'); ok('attentes', 'Lister le matériel' in t and 'Attestation' in t and 'Hugo Bernard' in t); g.screenshot(path='31-attentes.png')
    g.click('.at:has-text("Lister le matériel") >> text=Relancer'); ok('relance préparée', g.input_value('#ea')=='hugo@exemple.fr'); g.click('dialog [data-x]') ; g.wait_for_timeout(200)
    g.locator('dialog').last.locator('button[type=submit]').click(); g.wait_for_selector('dialog',state='detached')
    g.click('.tete >> text=Ajouter'); g.fill('#es2','Paul'); g.fill('#es3','Le devis'); g.fill('#es4','2026-01-02'); g.click('dialog button[type=submit]'); g.wait_for_selector('.at >> text=Le devis'); g.click('.at:has-text("Le devis") >> text=fait'); g.wait_for_selector('.at >> text=Le devis',state='detached'); ok('attente ajoutée puis close',True)
    # réunions
    nav(g,'Réunions'); g.wait_for_selector('text=Bureau de janvier'); g.click('text=Nouvelle réunion'); g.fill('#u1','Point équipe'); g.select_option('#u2','Bureau'); g.fill('#u7','1. Planning\n- Matériel'); g.check('#u9'); g.click('dialog button[type=submit]'); g.wait_for_selector('h2 >> text=2. Matériel'); ok('ordre du jour découpé',True)
    g.fill('#np','Budget'); g.press('#np','Enter'); g.wait_for_selector('text=3. Budget'); g.locator('.card',has_text='3. Budget').locator('text=Monter').click(); g.wait_for_selector('text=2. Budget')
    g.click('text=Démarrer la réunion'); g.wait_for_selector('textarea'); g.locator('textarea').nth(0).fill('Notes du planning'); g.locator('textarea').nth(1).fill('En cours de frappe'); g.wait_for_timeout(300); ok('frappe gardée pendant un enregistrement', g.locator('textarea').nth(1).input_value()=='En cours de frappe')
    g.locator('.card',has_text='2. Budget').locator('text=Décision').click(); g.fill('#d1','Le budget est de 200 euros.'); g.click('dialog button[type=submit]'); g.wait_for_selector('.dc >> text=200 euros')
    g.locator('.card',has_text='1. Planning').locator('[data-a=rtache]').click(); g.click('dialog button[type=submit]'); g.wait_for_selector('.dc >> text=Planning'); g.locator('.card',has_text='1. Planning').locator('[data-a=rpt]').click(); g.wait_for_timeout(300); g.screenshot(path='32-reunion.png')
    g.click('text=Terminer la réunion'); g.locator('dialog button[type=submit]').click(); g.wait_for_selector('#cc'); c=g.input_value('#cc'); ok('compte rendu', all(x in c for x in ['Notes du planning','En cours de frappe','Décision : Le budget est de 200','À faire : Planning','(non traité)'])); g.screenshot(path='33-cr.png'); g.click('#c1'); g.wait_for_selector('#et'); ok('email préparé, pas envoyé', 'Compte rendu' in g.input_value('#es')); g.reload(); g.wait_for_selector('.card')
    g.goto(U+'#reunions-decisions'); g.fill('#dq','budget'); ok('décision retrouvée', g.locator('.pg .li').count()==1); g.goto(U+'#reunions-echeances'); ok('véhicule non affiché', g.locator('.li >> text=Contrôle du véhicule').count()==0); g.click('.li >> text=Assurance des locaux'); g.fill('#h3','2028-01-01'); g.click('dialog button[type=submit]'); g.wait_for_timeout(300); g.click('.li >> text=Assurance des locaux'); ok('ancienne date gardée','Dates précédentes' in g.inner_text('dialog')); g.click('dialog [data-x]'); g.screenshot(path='34-ech.png')
    # recherche
    g.keyboard.press('Control+k'); g.wait_for_selector('#gq'); g.wait_for_timeout(100); g.keyboard.type('convention'); g.wait_for_selector('.li >> text=Convention local 2026'); t=g.inner_text('.pg'); ok('recherche partout', 'Convention à signer' in t and 'Convention avec la mairie' in t and g.evaluate("document.activeElement.id")=='gq'); g.screenshot(path='35-chercher.png'); g.fill('#gq','zeus'); g.wait_for_selector('text=Ouvrir Zeus'); ok('accès à Zeus','zeus.assdca.fr' in g.get_attribute('a:has-text("Ouvrir Zeus")','href'))
    g.fill('#gq','convention'); g.click('.li >> text=Convention à signer'); g.wait_for_selector('#feuille iframe'); ok('email ouvert depuis la recherche',True)
    # personnes
    nav(g,'Personnes'); g.click('.gl >> text=Claire Martin'); g.wait_for_selector('.bul >> text=demande du journal'); g.fill('#tz','Merci !'); g.click('[data-bf=teams] button'); g.wait_for_selector('.bul.moi >> text=Merci !'); ok('Teams : lu et répondu', g.input_value('#tz')==''); g.screenshot(path='36-gens.png'); g.click('.gl >> text=Course nature'); g.wait_for_selector('.bul >> text=plan radio'); ok('groupe Teams',True); g.fill('#pq','mairie'); g.click('.gl .li >> nth=0'); g.wait_for_selector('.bul >> text=Convention à signer'); g.click('.bul >> text=Convention à signer'); g.wait_for_selector('#feuille iframe'); ok('email ouvert depuis le fil',True)
    # droits
    g.click('.demo >> text=Claire'); g.wait_for_selector('.li'); ok('réunions fermées par défaut', g.locator('#nav >> text=Réunions').count()==0); g.goto(U+'#reunions'); g.wait_for_timeout(200); ok('adresse directe sans effet','Bureau de janvier' not in g.content()); g.click('.demo >> text=Camille'); nav(g,'Accès'); g.locator('.card',has_text='claire@exemple.fr').locator('text=Réunions et échéances').click(); g.locator('dialog button[type=submit]').click(); g.wait_for_selector('#toast >> text=Écran ouvert'); g.click('.demo >> text=Claire'); nav(g,'Réunions'); g.wait_for_selector('text=Bureau de janvier'); ok('ouvertes après accord',True)
    for n,w,h in (('tel',390,844),('fold',884,1104)):
        m=nouvelle(w,h); m.goto(U); m.wait_for_selector('.li')
        for v in ('jour','tout','attentes','reunions','reunions-r-u1','reunions-echeances','chercher','gens','gens-claire@exemple.fr'):
            m.goto(U+'#'+v); m.wait_for_timeout(350); d=m.evaluate('''+"'''()=>{const p=document.querySelector('.pg');return document.documentElement.scrollWidth<=innerWidth&&p.scrollWidth<=p.clientWidth}'''"+r'''); 
            if not d: ok(n+' débordement '+v,False)
            m.screenshot(path=f'4-{n}-{v[:14]}.png')
        ok(n+' vérifié',True)
    b.close()
print('erreurs:',errs)
'''
exec(compile(s,'bdemo','exec'))
