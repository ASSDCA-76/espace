# Chacun garde son classement : une personne qui n'a pas les huit dossiers retrouve les siens, et rien n'est imposé
s=open('gvingt.py').read(); i=s.index("    S.perms={}; E='Direction"); s=s[:i]+r'''
    hid=lambda g: g.evaluate("document.querySelector('#toast').className=''")
    S.dirs={'me':{'Q1':('Fournisseurs',''),'Q2':('Devis','Q1'),'Q3':('À lire',''),'Q4':('Conversation History','')},'com@assdca.fr':{'DOS1':('Archives 2024','')}}; S.otes=[]
    a=S.add('me','inbox','Facture du loueur','compta@loueur.exemple.fr'); a['receivedDateTime']='2026-12-29T15:00:00Z'
    c=S.add('me','inbox','Revue de la semaine','media@journal.exemple.fr'); c['receivedDateTime']='2026-12-29T15:10:00Z'; c['categories']=['Presse','Rouge']
    n0=json.dumps(S.dirs['me']); ou=lambda x: S.dirs['me'].get(x['_f'],(x['_f'],))[0]; nav0=nav
    for w,h in ((1440,900),(884,1104),(390,844)):
        a['_f']=c['_f']='inbox'; g=page(); g.set_viewport_size({'width':w,'height':h}); g.goto(U); g.wait_for_selector('#nav',state='attached'); g.wait_for_timeout(2500)
        ok('aucun avis sur les huit dossiers', g.locator('.avis >> text=huit dossiers').count()==0)
        ok('aucune catégorie écrite', a['categories']==[] and c['categories']==['Presse','Rouge'])
        g.goto(U+'#dossiers'); g.wait_for_selector('h1 >> text=Mes dossiers'); g.wait_for_selector('.li >> text=Fournisseurs / Devis'); t=g.inner_text('.pg'); ok('ses dossiers, sans ceux d Outlook ni les huit', 'À lire' in t and 'Conversation' not in t and 'Gouvernance' not in t); hid(g); g.screenshot(path=f'p1-{w}.png')
        g.goto(U+'#reglages'); g.wait_for_selector('h1 >> text=Signature'); ok('pas de classement automatique', 'Classement automatique' not in g.inner_text('.pg'))
        g.goto(U+'#messages'); g.click('#liste >> text=Revue de la semaine'); g.wait_for_selector('#lc',state='attached'); ok('ses propres catégories', g.locator('#lc option').all_text_contents()==['Aucune','Presse','Rouge'] and g.input_value('#lc')=='Presse')
        g.click('#actions [data-a=classeAutre]'); g.wait_for_selector('.choixd'); L=g.locator('.choixd button').all_inner_texts(); ok('choix parmi ses dossiers', sorted(x.strip() for x in L)==sorted(v for v in ['Fournisseurs','Fournisseurs / Devis','À lire']+(['Veille'] if w!=1440 else []))); hid(g); g.screenshot(path=f'p2-{w}.png')
        if w==1440:
            g.fill('#cn','à LIRE'); g.click('#cnb'); g.wait_for_selector('#toast >> text=existe déjà'); g.fill('#cn','Veille'); g.click('#cnb')
        else: g.click('.choixd >> text=Veille')
        g.wait_for_selector('#toast >> text=Email classé dans « Veille »'); ok('classé dans son dossier', ou(c)=='Veille' and c['categories']==['Presse','Rouge'])
        g.goto(U+'#messages'); g.click('#liste >> text=Facture du loueur'); g.wait_for_selector('#actions >> text=Transmettre la facture')
        if w==1440: ok('rien de proposé la première fois', g.locator('[data-a=classeIci]').count()==0); g.click('#actions [data-a=classeAutre]'); hid(g); g.click('.choixd >> text=Fournisseurs / Devis')
        else: ok('son choix précédent est proposé', g.inner_text('[data-a=classeIci]').strip()=='Classer : Fournisseurs / Devis'); hid(g); g.click('[data-a=classeIci]')
        g.wait_for_selector('#toast >> text=Email classé dans « Fournisseurs / Devis »'); ok('sous-dossier respecté', a['_f']=='Q2')
        g.goto(U+'#dossiers'); g.click('.li >> text=Fournisseurs / Devis'); g.wait_for_selector('#liste >> text=Facture du loueur'); ok('dossier ouvert depuis la page',True)
        ok('sans débordement', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    noms=[v[0] for v in S.dirs['me'].values()]; ok('aucun des huit dossiers créé', noms.count('Veille')==1 and len(noms)==5 and S.otes==[])
    f=re.search(r'const recente = (v => .*);\n',open('../js/app.js').read())[1]; ok('23.10 plus récente que 23.9', g.evaluate("()=>{const T=(VERSION,v)=>("+f+")(v); return T('23.9','23.10')&&!T('23.1','23.1')&&T('23.10',24)&&!T('23.1',23)}"))
    ok('aucune donnée envoyée ailleurs', not S.dehors)
    br.close()
print('erreurs:',errs)
'''
exec(s)
