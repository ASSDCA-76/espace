# Fichier du conseil : créé une seule fois, partagé seulement avec les personnes autorisées, jamais lu par les autres
s=open('gvingt.py').read(); i=s.index("    S.perms={}; E='Direction"); s=s[:i]+r'''
    S.perms={}; S.annuOk=1; F='Direction Générale ASSDCA/Application Espace/conseil.json'; env=lambda g: g.locator('dialog').last.locator('button[type=submit]').click(); co=lambda: json.loads(S.files[F])
    def ajoute(g,nom,mail,fonc=''): g.click('[data-a=coNeuf]'); g.click('#n2'); g.fill('#m1',nom); g.fill('#m2',mail); g.fill('#m3','2026-02-14'); g.locator('#m3').dispatch_event('change'); g.select_option('#m5',fonc); env(g); g.wait_for_url('**#conseil-m-*'); g.goto(U+'#conseil')
    g=page(); g.goto(U+'#conseil'); g.wait_for_selector('text=Aucun membre enregistré'); ok('rien n est créé à la lecture', F not in S.files)
    ajoute(g,'Morgan Test','admin.test@assdca.fr','president'); ajoute(g,'Compte 007','c007@assdca.fr'); ok('fichier créé, deux membres', len(co()['membres'])==2 and co()['membres'][0]['fin']=='2030-02-14' and co()['interets'] is False)
    S.files[F]=json.dumps(dict(co(),interets=True)); S.v[F]+=1; ajoute(g,'Compte 008','c008@assdca.fr','secretaire'); ok('modification d un collègue gardée', co()['interets'] is True and len(co()['membres'])==3)
    ok('aucun partage sans accès', not [x for x in getattr(S,'inv',[]) if x[0]=='conseil.json']); g.click('.li >> text=Compte 007'); g.click("text=Ouvrir l'accès"); g.wait_for_selector('#gs'); g.uncheck('#gi'); g.check('#gs'); env(g); g.wait_for_timeout(1500); ok('partagé avec cette personne seulement', [x for x in S.inv if x[0]=='conseil.json']==[('conseil.json','c007@assdca.fr','write')] and not [x for x in S.inv if x[0]=='reunions.json'])
    ac=json.loads(S.files[F.replace('conseil','acces')]); ac['personnes'].append({'id':'zz','nom':'Compte 009','email':'c009@assdca.fr','acces':'membre','boites':[]}); S.files[F.replace('conseil','acces')]=json.dumps(ac); S.v[F.replace('conseil','acces')]+=1
    S.moi=('Compte 007','c007@assdca.fr'); n=len(S.log); h=page(); h.goto(U+'#conseil'); h.wait_for_selector('h2 >> text=Mes premiers pas'); h.locator('.pas',has_text='Lire les statuts').locator("text=C'est fait").click(); h.wait_for_selector('#toast >> text=Étape enregistrée'); m=[x for x in co()['membres'] if x['nom']=='Compte 007'][0]; ok('la personne élue note son étape', 'statuts' in m['lus'] and len(co()['membres'])==3); ok('réunions non lues sans ce droit', not any('reunions.json' in p for _,p,_ in S.log[n:]))
    S.moi=('Compte 009','c009@assdca.fr'); n=len(S.log); h=page(); h.goto(U+'#conseil'); h.wait_for_timeout(3000); ok('sans ce droit : fichier jamais demandé, page absente', not any('conseil.json' in p for _,p,_ in S.log[n:]) and 'Membres du conseil' not in h.inner_text('body'))
    ok('aucune donnée envoyée ailleurs', not S.dehors); br.close()
print('erreurs:',[e for e in errs if '404' not in e])
'''
exec(s)
