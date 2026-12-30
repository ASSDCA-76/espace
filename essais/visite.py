from nav import nav
s=open('demo.py').read(); i=s.index("    g=nouvelle(1440,900); g.goto(U)")
s=s[:i]+r'''
    for w,h in ((390,844),(884,1104),(1440,900)):
        g=nouvelle(w,h); g.goto(U); g.wait_for_selector('.li'); ok('pas de visite imposée en démonstration', g.locator('#visite').count()==0)
        for qui in ('camille','claire'):
            if qui=='claire': g.click('.demo >> text=Claire'); g.wait_for_timeout(500)
            g.click('.haut .moi'); g.click('.pan >> text=Revoir la visite guidée'); g.wait_for_selector('#visite'); T=[]; k=0
            while True:
                T.append(g.inner_text('#visite h2').strip()); g.wait_for_timeout(120); k+=1
                bb=g.locator('#visite').bounding_box(); bt=g.locator('#bot').bounding_box() if w==390 else None
                if not(bb['x']>=0 and bb['x']+bb['width']<=w and bb['y']>=0 and bb['y']+bb['height']<=(bt['y'] if bt else h)): ok('encadré visible '+T[-1],False)
                if not g.locator('#visite h2 svg path').first.get_attribute('d'): ok('icône '+T[-1],False)
                if qui=='camille': g.screenshot(path=f'v{k}-{w}.png')
                if g.locator('#visite [data-a=visSuite]').count()==0: break
                g.click('#visite [data-a=visSuite]')
            print('   ',T); ok('étapes selon les accès, '+qui, ('Les accès' in T)==(qui=='camille') and 'Vos dossiers' in T and T[-1]=='À vous' and len(T)>7)
            g.click('#visite [data-a=visAvant]'); ok('retour en arrière', g.inner_text('#visite h2').strip()==T[-2]); g.click('#visite [data-a=visFin]'); ok('visite fermée', g.locator('#visite').count()==0)
        g.click('.haut .moi'); g.click('.pan >> text=Revoir la visite'); g.keyboard.press('Escape'); ok('Échap ferme', g.locator('#visite').count()==0)
        ok('sans débordement', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    b.close()
print('erreurs:',errs)
'''
exec(s)
