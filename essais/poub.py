s=open('demo.py').read(); i=s.index("    g=nouvelle(1440,900); g.goto(U)")
s=s[:i]+r'''
    for w,h in ((360,780),(884,1104),(1440,900)):
        g=nouvelle(w,h); g.goto(U+'#messages'); g.wait_for_selector('.mi'); n=lambda t:g.locator('#liste .mi',has_text=t).count(); T='Convention à signer'; D='Don de meubles'
        g.click('text=Sélectionner'); g.click(f'#liste >> text={T}'); g.click(f'#liste >> text={D}'); g.click('#choix [data-a=multiSuppr]'); g.locator('dialog button[type=submit]').click(); g.wait_for_selector('#toast >> text=2 emails mis'); g.reload(); g.wait_for_selector('.mi'); ok('partis', n(T)+n(D)==0)
        g.click('#choix >> text=Corbeille'); g.wait_for_selector(f'#liste >> text={T}'); g.wait_for_timeout(200); g.screenshot(path=f'60-{w}.png'); g.click(f'#liste >> text={T}'); g.wait_for_selector('#actions >> text=Remettre en place'); ok('pas de Supprimer dans la corbeille', g.locator('#actions >> text=Supprimer').count()==0); g.screenshot(path=f'61-{w}.png'); g.click('#actions >> text=Remettre en place'); g.wait_for_selector('#toast >> text=boîte de réception'); ok('sorti de la corbeille', n(T)==0)
        g.click('text=Sélectionner'); g.click('#choix >> text=Tous'); g.click('#choix >> text=Remettre'); g.wait_for_selector('text=La corbeille est vide'); g.click('text=Quitter la corbeille'); g.wait_for_selector(f'#liste >> text={T}'); ok('les deux revenus', n(T)==1 and n(D)==1); ok('sans débordement', g.evaluate('document.documentElement.scrollWidth<=innerWidth && document.querySelector(".ls").scrollWidth<=document.querySelector(".ls").clientWidth'))
    b.close()
print('erreurs:',errs)
'''
exec(compile(s,'poub','exec'))
