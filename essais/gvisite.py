# Visite proposée une fois à une nouvelle personne, jamais à quelqu'un qui utilise déjà l'Espace
s=open('gvingt.py').read().replace('visite: false, ',''); i=s.index("    S.perms={}; E='Direction"); s=s[:i]+r'''
    n=len(S.sent); g=page(); g.goto(U); g.wait_for_selector('#visite h2 >> text=Bienvenue, Morgan'); ok('visite proposée à la première ouverture',True)
    g.click('#visite >> text=Commencer'); g.wait_for_selector('#visite h2 >> text=Vos emails'); ok('page ouverte derrière', g.url.endswith('#messages')); g.click('#visite >> text=Passer la visite'); g.wait_for_timeout(800)
    g.goto(U); g.reload(); g.wait_for_selector('#nav'); g.wait_for_timeout(2500); ok('pas reproposée ensuite', g.locator('#visite').count()==0)
    ok('rien envoyé ni déplacé', len(S.sent)==n and all(m['_f'] in ('inbox','sentitems') or m['_f'] in S.fold['me'] for m in S.msgs['me']))
    f=[k for k in S.fold['me']]; S.msgs['me']=[m for m in S.msgs['me'] if m['subject']!='visite']; g=page(); g.goto(U+'#ecartes'); g.wait_for_timeout(2000); ok('une page demandée n est pas quittée', g.locator('#visite').count()==0); g.click('[data-a=neufOn]'); g.wait_for_timeout(800); S.msgs['me']=[m for m in S.msgs['me'] if m['subject']!='visite']
    h=page(); h.goto(U); h.wait_for_selector('#nav'); h.wait_for_timeout(2500); ok('jamais imposée à qui utilise déjà l Espace', h.locator('#visite').count()==0)
    br.close()
print('erreurs:',[e for e in errs if '404' not in e])
'''
exec(s)
