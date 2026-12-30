# Échanges regroupés dans la liste, et boutons toujours visibles même sur un email très long
import time
s=open('gvingt.py').read(); i=s.index("    S.perms={}; E='Direction"); s=s[:i]+r'''
    hid=lambda g: g.evaluate("document.querySelector('#toast').className=''")
    def fil():
        S.msgs['me']=[x for x in S.msgs['me'] if x.get('conversationId')!='CV']; L=[]
        for z in range(4):
            x=S.add('me','inbox',('RE: ' if z else '')+'Réservation de la salle','salle@casino.exemple.fr' if z!=1 else 'compta@casino.exemple.fr'); x.update(receivedDateTime=f'2026-12-2{4+z}T16:00:00Z',conversationId='CV',isRead=z<2,hasAttachments=z==1); x['body']['content']='<p>Bonjour</p>'+'<p>Ligne citée du message précédent.</p>'*200; L.append(x)
        e=S.add('me','sentitems','RE: Réservation de la salle','admin.test@assdca.fr'); e.update(conversationId='CV'); return L,e
    def swipe(g,b,dx):
        c=g.context.new_cdp_session(g); r=b.bounding_box(); x=r['x']+r['width']/2; y=r['y']+r['height']/2; P=lambda k:[{'x':x+dx*k,'y':y}]
        c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':P(0)}); [c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':P(k/6)}) for k in range(1,7)]; c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    for w,h in ((390,844),(884,1104),(1440,900)):
        L,e=fil(); g=page(); g.set_viewport_size({'width':w,'height':h}); g.goto(U+'#messages'); lig=g.locator('.ln',has_text='Réservation de la salle'); lig.first.wait_for(); g.wait_for_timeout(1500); hid(g)
        ok('une ligne pour quatre emails', lig.count()==1 and g.locator('.nbf').inner_text().strip()=='4'); ok('non lu et trombone de tout l échange', 'nl' in lig.locator('.mi').get_attribute('class') and lig.locator('.tro').count()==1 and 'compta@' in lig.inner_text()); ok('les autres restent seuls', g.locator('.ln',has_text='Sujet me').count()==3); g.screenshot(path=f'k1-{w}.png')
        g.click('.nbf'); ok('déplié', lig.count()==4 and g.locator('.ln.sl').count()==3); g.screenshot(path=f'k2-{w}.png'); g.click('.nbf'); ok('replié', lig.count()==1)
        lig.locator('.mi').click(); g.wait_for_selector('#feuille iframe'); g.wait_for_timeout(1200); hid(g); b=g.locator('#barre').bounding_box(); bas=g.locator('#lecture').bounding_box(); ok('barre visible sans descendre', b and b['height']>50 and abs(b['y']+b['height']-bas['y']-bas['height'])<2); g.screenshot(path=f'k3-{w}.png')
        ok('email réellement long', g.locator('#feuille').bounding_box()['height']>3000); ok('échange entier marqué lu', all(x['isRead'] for x in L)); t=g.inner_text('#barre'); ok('boutons de la barre', all(x in t for x in ('Répondre','Classer','Non lu','Supprimer','Plus')))
        g.click('#barre >> text=Plus'); g.wait_for_timeout(300); a=g.locator('#actions >> text=Toujours à la corbeille').bounding_box(); ok('Plus mène à toutes les actions', bas['y']<=a['y']<b['y']); g.evaluate("document.querySelector('#lecture').scrollTop=1e6"); g.wait_for_timeout(200); c=g.locator('#conv').bounding_box(); b=g.locator('#barre').bounding_box(); ok('rien de caché en bas', c['y']+c['height']<=b['y']+1)
        g.click("#actions >> text=Tout l'échange (4)"); g.wait_for_selector('dialog >> text=Les 4 emails'); g.screenshot(path=f'k4-{w}.png'); g.click('dialog >> text=Tout mettre à la corbeille'); g.wait_for_selector('#toast >> text=4 emails mis à la corbeille'); ok('tout l échange à la corbeille, pas l email envoyé', all(x['_f']=='deleteditems' for x in L) and e['_f']=='sentitems'); g.click('#toast >> text=Annuler'); g.wait_for_selector('#toast >> text=remis en place'); ok('annulé', all(x['_f']=='inbox' for x in L))
        lig.first.wait_for(); lig.locator('.mi').click(); g.wait_for_selector('#feuille iframe'); g.wait_for_timeout(500); g.click('#barre >> text=Supprimer'); g.locator('dialog button[type=submit]').click(); g.wait_for_timeout(1200); ok('la barre ne vise que l email affiché', [x['_f'] for x in L]==['inbox']*3+['deleteditems']); g.wait_for_timeout(300); hid(g)
        ok('trois restants', g.locator('.nbf').inner_text().strip()=='3'); g.click('#choix >> text=Sélectionner'); lig.locator('.mi').click(); ok('sélection de l échange', '3 choisis' in g.inner_text('#choix')); lig.locator('.mi').click(); ok('désélection', 'Touchez' in g.inner_text('#choix')); g.click('#choix [data-a=multi]')
        if w==390:
            swipe(g,lig.locator('.mi'),-250); g.wait_for_selector('#toast >> text=3 emails mis à la corbeille'); ok('glissé : tout l échange', all(x['_f']=='deleteditems' for x in L)); g.click('#toast >> text=Annuler'); g.wait_for_selector('#toast >> text=remis en place'); lig.first.wait_for(); hid(g); g.wait_for_timeout(900); g.click('.nbf'); g.wait_for_timeout(300); g.locator('.ln.sl .mi').first.evaluate("e=>e.scrollIntoView({block:'center'})"); swipe(g,g.locator('.ln.sl .mi').first,-250); g.wait_for_selector('#toast >> text=Email mis à la corbeille'); ok('déplié : un seul email', sum(x['_f']=='deleteditems' for x in L)==2)
        ok('sans débordement', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    S.dirs['me']['ZZ']=('Dossier lent',''); S.add('me','ZZ','Autre','a@b.fr'); g=page(); g.route('**/mailFolders?*',lambda r:(time.sleep(1.2),r.fallback())); g.goto(U+'#messages'); g.click('#q'); g.keyboard.type('mot tapé'); avant=g.locator('#filtre option').count(); g.locator('#filtre option',has_text='Dossier lent').wait_for(state='attached'); ok('mot tapé gardé pendant la mise à jour', avant<g.locator('#filtre option').count() and g.input_value('#q')=='mot tapé'); g.keyboard.type(' ici'); ok('la frappe continue', g.input_value('#q')=='mot tapé ici')
    br.close()
print('erreurs:',[e for e in errs if '404' not in e])
'''
exec(s)
