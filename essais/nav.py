G={'Messages':'echanges','Personnes':'echanges','Modèles':'echanges','Projets':'actions','Communication':'actions','Qui attend':'actions','Réunions':'asso','Décisions':'asso','Échéances':'asso','Bilan':'reglages','Accès':'reglages','Signature':'reglages','Dossiers':'reglages'}
def nav(g,t):
    if t in('Ma journée','Accueil'): return g.click('#nav >> text=Accueil')
    k=[v for x,v in G.items() if t.startswith(x)][0]; l=g.locator('#nav .pa',has_text=t).first
    if not l.is_visible(): g.click(f'#nav [data-v={k}]')
    l.click()
