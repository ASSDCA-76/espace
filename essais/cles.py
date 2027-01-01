# Rappel des clés Facebook : date lue dans le fichier du relais, pour les administrateurs, remise à jour seule
import json,datetime
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8790/index.html'; errs=[]
def ok(n,c,x=''): print('ok' if c else 'ECHEC',n,x)
J=lambda n:(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(days=n)).strftime('%Y-%m-%dT08:05:21.000Z')
with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':840,'height':1000},permissions=['clipboard-read','clipboard-write']); g=cx.new_page(); g.route('**/config.js*',lambda r:r.fulfill(content_type='text/javascript',body='window.APP_CONFIG={clientId:""}')); g.on('pageerror',lambda e:errs.append(str(e)))
    entre=lambda:g.wait_for_timeout(1500)
    g.goto(U); entre()
    k=[0]
    def pose(r,h='accueil'):
        g.evaluate('r=>{const d=JSON.parse(localStorage.getItem("assdca_espace_demo"))||window.DEMO.db();if(r)d.relais=r;else delete d.relais;localStorage.setItem("assdca_espace_demo",JSON.stringify(d))}',r); k[0]+=1; g.goto(U+f'?t={k[0]}#'+h); entre()
    T='Renouveler les clés Facebook et Instagram'
    pose(None); ok('sans relais, pas de rappel',T not in g.inner_text('body'))
    pose({'v':1,'fin':J(80),'etat':{'fb_1':{'ok':True}}}); ok('loin de la date, rien sur l accueil',T not in g.inner_text('body'))
    g.goto(U+'#reunions-echeances'); g.wait_for_timeout(600); ok('visible dans Échéances',T in g.inner_text('body')); g.screenshot(path='/tmp/es_ech.png')
    g.click('.li >> text='+T); g.wait_for_timeout(300); t=g.locator('dialog').inner_text(); ok('marche à suivre',all(x in t for x in ['Generate Access Token','Mettre à jour le secret','Exécuter le workflow','read_insights'])); g.click('#kc'); ok('ligne copiée',g.evaluate('navigator.clipboard.readText()')=='me/accounts?limit=100&fields=name,access_token,instagram_business_account'); g.screenshot(path='/tmp/es_cle.png')
    ok('trois liens sûrs',g.locator('dialog a').evaluate_all('l=>l.length===3&&l.every(a=>/^https:\\/\\/(developers\\.facebook|github)\\.com\\//.test(a.href))'))
    g.keyboard.press('Escape'); pose({'v':1,'fin':J(12),'etat':{}}); ok('à l approche, sur l accueil',T in g.inner_text('body')); g.screenshot(path='/tmp/es_acc.png')
    pose({'v':1,'fin':J(85),'etat':{}}); ok('nouvelle clé : rappel parti seul',T not in g.inner_text('body'))
    pose({'v':1,'fin':J(60),'etat':{'fb_1':{'err':'cle'}}}); ok('clé coupée signalée tout de suite','Clés Facebook coupées' in g.inner_text('body'))
    pose({'v':1,'fin':'n importe quoi','etat':None}); ok('fichier abîmé sans effet',T not in g.inner_text('body'))
    g.set_viewport_size({'width':390,'height':844}); pose({'v':1,'fin':J(12),'etat':{}},'reunions-echeances'); g.click('.li >> text='+T); g.wait_for_timeout(300); ok('téléphone sans débordement',not g.evaluate('document.documentElement.scrollWidth>innerWidth||document.querySelector("dialog").scrollWidth>document.querySelector("dialog").clientWidth+1')); g.screenshot(path='/tmp/es_m.png')
    b.close()
print('PAGE '+str(errs) if errs else 'sans erreur')
