from nav import nav
s=open('demo.py').read(); i=s.index("    g=nouvelle(1440,900); g.goto(U)"); h=s[:i].replace("accept_downloads=True)","accept_downloads=True,has_touch=True,is_mobile=w<1000)")
s=h+r'''
    def glisse(g,t,dx,dy=0,fin=True):
        l=g.locator('#liste .mi',has_text=t).first; l.scroll_into_view_if_needed(); r=l.bounding_box(); x,y=r['x']+r['width']/2,r['y']+30; c=g.context.new_cdp_session(g)
        c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
        for k in range(1,9): c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx*k/8,'y':y+dy*k/8}]}); g.wait_for_timeout(15)
        if fin: c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); g.wait_for_timeout(450)
        return c
    n=lambda g,t:g.locator('#liste .mi',has_text=t).count()
    for w,hh in ((390,844),(884,1104)):
        g=nouvelle(w,hh); g.goto(U+'#messages'); g.wait_for_selector('.mi'); g.wait_for_timeout(300); T='Convention à signer'
        glisse(g,T,-60); ok(f'{w} petit glissement sans effet', n(g,T)==1 and g.locator('#feuille iframe').count()==0)
        glisse(g,T,0,-120); ok('défilement sans effet', n(g,T)==1)
        c=glisse(g,T,-150 if w>400 else -200,0,False); g.screenshot(path=f'50-{w}.png'); c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); g.wait_for_selector('#toast >> text=mis à la corbeille'); ok('glissé vers la gauche : supprimé', n(g,T)==0); g.screenshot(path=f'51-{w}.png')
        g.click('#toast >> text=Annuler'); g.wait_for_selector('#toast >> text=remis en place'); ok('annulé : revenu', n(g,T)==1)
        glisse(g,'Don de meubles',200); g.wait_for_selector('#toast >> text=archivé (Les Solidaires)'); ok('à droite, boîte partagée : archivé', n(g,'Don de meubles')==0)
        c=glisse(g,'Attestation d',200,0,False); g.screenshot(path=f'59-{w}.png'); c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); g.wait_for_selector('#toast >> text=Finances et contrats'); ok('à droite, ma boîte : classé', n(g,'Attestation d')==0); g.click('#toast >> text=Annuler'); g.wait_for_selector('#toast >> text=remis en place'); ok('classement annulé', n(g,'Attestation d')==1)
        g.wait_for_timeout(3500); glisse(g,'Merci pour votre',200); g.screenshot(path='x.png'); g.wait_for_selector('dialog >> text=Traité et classer'); g.click('dialog >> text=Annuler'); ok('sans proposition : question', n(g,'Merci pour votre')==1); g.evaluate("document.querySelector('.ls').scrollTop=0"); g.wait_for_timeout(600)
        l=g.locator('#liste .mi',has_text=T).first; l.scroll_into_view_if_needed(); r=l.bounding_box(); c=g.context.new_cdp_session(g); c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':r['x']+90,'y':r['y']+30}]}); g.wait_for_timeout(700); c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); g.wait_for_timeout(800); ok('appui long : sélection', '1 choisi' in g.inner_text('#choix'))
        g.locator('#liste .mi',has_text='Votre compte va expirer').tap(); g.wait_for_timeout(100); ok('deux choisis', '2 choisis' in g.inner_text('#choix')); g.screenshot(path=f'52-{w}.png')
        g.locator('#choix [data-a=multiSuppr]').tap(); g.wait_for_selector('dialog >> text=Mettre 2 emails'); g.locator('dialog button[type=submit]').tap(); g.wait_for_selector('#toast >> text=2 emails mis à la corbeille'); ok('deux supprimés ensemble', n(g,T)+n(g,'Votre compte')==0 and 'Sélectionner' in g.inner_text('#choix'))
        g.click('#toast >> text=Annuler'); g.wait_for_selector('#toast >> text=Emails remis'); ok('deux remis', n(g,T)+n(g,'Votre compte')==2)
        g.locator('#liste .mi',has_text=T).tap(); g.wait_for_selector('#feuille iframe'); ok('un simple toucher ouvre toujours', True)
        ok('sans débordement', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    g=nouvelle(1440,900); g.goto(U+'#messages'); g.wait_for_selector('.mi'); g.click('text=Sélectionner'); g.click('#choix >> text=Tous'); g.screenshot(path='53.png'); g.click('#choix >> text=Aucun'); g.wait_for_selector('text=Touchez les emails'); g.click('#choix [data-a=multi]'); g.goto(U+'#bilan'); 
    # menus
    g.goto(U); g.wait_for_selector('.li'); g.click('.haut .creer'); g.wait_for_timeout(100); g.screenshot(path='54.png'); g.keyboard.press('Escape'); ok('menu Créer fermé au clavier', g.locator('.pan').count()==0 and g.evaluate("document.activeElement.dataset.v")=='creer')
    g.click('.haut .moi'); g.click('.pan >> text=Réglages'); g.click('.som-ml >> text=Signature et classement'); g.wait_for_selector('h1 >> text=Signature'); ok('réglages par le compte', g.locator('.pan').count()==0)
    g.click('#nav [data-v=asso]'); g.wait_for_selector('h1 >> text=onseil'); g.click('#nav >> text=Échéances'); g.wait_for_selector('h1 >> text=Échéances'); g.screenshot(path='55.png')
    m=nouvelle(390,844); m.goto(U); m.wait_for_selector('.li'); m.locator('.plus').tap(); m.wait_for_timeout(150); m.screenshot(path='56.png'); m.click('.pan >> text=Tâche'); m.wait_for_selector('dialog'); m.wait_for_timeout(200); ok('créer une tâche au téléphone', m.locator('.pan').count()==0); m.click('dialog [data-x]'); m.locator('.moi').tap(); m.wait_for_timeout(100); m.screenshot(path='57.png'); m.mouse.click(100,700); m.wait_for_timeout(100); ok('toucher à côté ferme', m.locator('.pan').count()==0); m.fill('#gq','convention'); m.wait_for_selector('h1 >> text=Chercher'); ok('recherche du haut', m.input_value('#gq')=='convention'); m.wait_for_timeout(300); m.screenshot(path='58.png')
    b.close()
print('erreurs:',errs)
'''
exec(compile(s,'glisse','exec'))
