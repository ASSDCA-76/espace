from nav import nav
import json,re,base64,urllib.parse as up
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8790/'
MSAL='''window.msal={PublicClientApplication:class{constructor(c){this.c=c}async initialize(){}async handleRedirectPromise(){return null}getAllAccounts(){return [{username:"x",localAccountId:"U1"}]}setActiveAccount(){}async acquireTokenSilent(r){if(r.scopes.some(x=>x.startsWith("Chat"))&&!sessionStorage.okT)throw {errorCode:"interaction_required"};return{accessToken:"T:"+r.scopes.join(",")}}async acquireTokenRedirect(r){sessionStorage.dem=r.scopes.join(",");if(r.scopes.includes("Chat.Read"))sessionStorage.okT=1;location.reload()}loginRedirect(){}logoutRedirect(){window.PARTI=1}}}'''
cfg=open('../config.js').read().replace(__import__('re').search(r'admins: \["([^"]+)"',open('../config.js').read())[1],'admin.test@assdca.fr').replace('window.APP_CONFIG = {','window.APP_CONFIG = { visite: false, delaiEnvoi: 0,')
class Srv:
    def __init__(s):
        s.files={}; s.v={}; s.n=0; s.msgs={'me':[], 'com@assdca.fr':[]}; s.fold={'me':{},'com@assdca.fr':{}}; s.interdit={'sol@assdca.fr'}; s.sent=[]; s.log=[]; s.dehors=[]; s.moi=('Morgan Test','admin.test@assdca.fr'); s.refus=False; s.conflit=0
        for b in s.msgs:
            for i in range(3): s.add(b,'inbox',f'Sujet {b[:3]} {i}',f'exp{i}@exemple.fr')
        s.put("Direction Générale ASSDCA/Instances/Conseil d'administration/Projets ASSDCA/annuaire.json",{'personnes':[{'id':'P1','nom':'Morgan Test','email':s.moi[1],'acces':'admin'}],'index':['PRJ']})
        s.prj={'ref':'1','nom':'Projet test','statut':'actif','piloteId':'P1','equipe':[],'taches':[],'inconnu':{'garde':1}}; s.pv=1
        s.put('Direction communication/Application communication/communication.json',{'version':1,'reglages':{'marques':[{'id':'assdca','nom':'ASSDCA','couleur':'#1C1C68','fond':'#E8E8F3','approbateurs':[],'regle':'un'}],'autre':5},'personnes':[{'id':'C1','nom':'M','email':s.moi[1],'role':'admin'}],'publications':[],'historique':[],'medias':[{'id':'z'}]})
    def id(s): s.n+=1; return f'ID{s.n}'
    def put(s,p,d): s.files[p]=json.dumps(d); s.v[p]=s.v.get(p,0)+1
    def add(s,b,f,sub,de,**k):
        i=s.id(); s.msgs[b].append(dict(id=i,_f=f,subject=sub,body={'contentType':'html','content':'<p>Texte</p>'},**{'from':{'emailAddress':{'name':de,'address':de}}},toRecipients=[{'emailAddress':{'address':'a@assdca.fr'}}],ccRecipients=[],receivedDateTime='2026-12-28T0%d:00:00Z'%(s.n%9),sentDateTime='2026-12-28T05:00:00Z',lastModifiedDateTime='2026-12-28T05:00:00Z',isRead=False,isDraft=f=='drafts',hasAttachments=False,conversationId='c'+i,internetMessageId=f'<{i}@x>',bodyPreview='Texte',categories=[],webLink='https://outlook.office365.com/x',_a=[],**k)); return s.msgs[b][-1]
    def rep(s,r,d=None,st=200):
        r.fulfill(status=st,headers={'Access-Control-Allow-Origin':'*'},content_type='application/json',body='' if d is None else json.dumps(d))
    def go(s,r):
        q=r.request; u=up.urlparse(q.url); m=q.method; p=up.unquote(u.path)[5:]; qs=up.parse_qs(u.query); tok=q.headers.get('authorization',''); 
        try: body=json.loads(q.post_data) if q.post_data else {}
        except Exception: body={}
        s.log.append((m,p,tok))
        E=lambda st,msg='': s.rep(r,{'error':{'message':msg}},st)
        if p=='/me': return s.rep(r,{'displayName':s.moi[0],'mail':s.moi[1]})
        if p=='/users': return E(403,'consentement')
        if p.startswith('/sites/') and p.endswith('/drives'): return s.rep(r,{'value':[{'id':'DR','webUrl':'https://assdca76200.sharepoint.com/sites/intradoc/Documents%20partages'}]})
        if p.startswith('/sites/'): return s.rep(r,{'id':'SITE'})
        if p.startswith('/drives/DR'):
            p=p[10:]
            if ':/Documents/' in p: s.docs=getattr(s,'docs',[])+[p]; return s.rep(r,{'id':'DOC'},201)
            if p.startswith('/items/PRJ:/projet.json'):
                if m=='PUT':
                    if q.headers.get('if-match')!=f'e{s.pv}': return E(412)
                    s.prj=body; s.pv+=1
                return s.rep(r,{'id':'PRJF','eTag':f'e{s.pv}'})
            if p=='/items/PRJF/content': return s.rep(r,s.prj)
            g=re.match(r'/items/F:(.+)/content$',p)
            if g: return r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},body=s.files[g[1]])
            g=re.match(r'/root:/(.+?)(:/(content|children|invite|permissions).*)?$',p); f=g[1]; a=g[3]
            if s.refus and 'Application Espace' in f: return E(403,'Access denied')
            if a=='children': return s.rep(r,{'value':[{'id':'PRJ','name':'x','folder':{}}]} if f.endswith('/Projets') else {'value':[{'id':'D'+k,'name':k.split('/')[-1],'createdBy':{'user':{'displayName':'Vrai Nom','email':'vrai@assdca.fr'}},'createdDateTime':'2026-12-28T08:00:00Z'} for k in s.files if '/Demandes/' in k]})
            if a=='invite': s.inv=getattr(s,'inv',[])+[(f,body)]; return s.rep(r,{'value':[]})
            if a=='permissions': return s.rep(r,{'value':[]})
            if m=='PUT':
                im=q.headers.get('if-match')
                if im and im!=f'e{s.v.get(f)}': return E(412)
                if not im and f in s.files: return E(409)
                if s.conflit and f.endswith('acces.json'): s.conflit-=1; s.v[f]+=1; return E(412)
                s.put(f,body); return s.rep(r,{'id':'F:'+f,'eTag':f'e{s.v[f]}'})
            if f not in s.files: return E(404)
            return s.rep(r,{'id':'F:'+f,'eTag':f'e{s.v[f]}'})
        if p=='/search/query': s.rech=body; return s.rep(r,{'value':[{'hitsContainers':[{'hits':[{'resource':{'name':'Convention.docx','webUrl':'https://assdca76200.sharepoint.com/sites/ecole/Documents%20partages/Conv/Convention.docx','lastModifiedDateTime':'2026-12-01T00:00:00Z'}},{'resource':{'name':'acces.json','webUrl':'https://assdca76200.sharepoint.com/a.json'}}]}]}]})
        if p=='/me/chats': return s.rep(r,{'value':[{'id':'19:x@thread','chatType':'oneOnOne','topic':None,'members':[{'displayName':'Morgan','email':s.moi[1],'userId':'U1'},{'displayName':'Zoé Test','email':'Zoe@assdca.fr','userId':'U2'}],'lastMessagePreview':{'createdDateTime':'2026-12-28T06:00:00Z'}}]}) if 'Chat.Read' in tok else E(403)
        if p=='/chats/19:x@thread/messages':
            if m=='POST': s.chat=body; return s.rep(r,{'id':'9'},201)
            return s.rep(r,{'value':[{'id':'1','messageType':'message','createdDateTime':'2026-12-28T06:00:00Z','from':{'user':{'id':'U2','displayName':'Zoé Test'}},'body':{'contentType':'html','content':'<p>Salut<br>toi <emoji alt="🙂"></emoji></p><img src=x onerror="window.PIRATE=1"><script>window.PIRATE=1</script>'}},{'id':'2','messageType':'systemEventMessage','createdDateTime':'2026-12-28T05:00:00Z','from':None,'body':{'content':'SYSTEME'}}]})
        if p=='/me/calendarView': return s.rep(r,{'value':[{'id':'e1','subject':'Bureau','start':{'dateTime':'2026-12-28T18:00:00.0000000'},'end':{'dateTime':'2026-12-28T19:00:00.0000000'},'location':{'displayName':'Siège'},'isAllDay':False,'isCancelled':False,'webLink':'https://outlook.office365.com/e'}]}) if 'Calendars' in tok else E(403)
        if p=='/me/events': s.ev=body; return s.rep(r,{'id':'e2'},201)
        g=re.match(r'/(me|users/([^/]+))(/.*)$',p); b='me' if g[1]=='me' else g[2]; p=g[3]
        att='Mail.' in tok and (('.Shared' in tok)==(b!='me'))
        if not att: return E(401,'mauvais jeton '+tok+p)
        if b in s.interdit: return E(403,'ErrorAccessDenied')
        M=s.msgs[b]; F=s.fold[b]
        vue=lambda x:{**{k:v for k,v in x.items() if k[0]!='_'},'parentFolderId':x['_f']}
        if not hasattr(s,'dirs'): s.dirs={k:{'DOS1':('Partenaires','inbox')} for k in s.fold}; s.otes=[]
        D=s.dirs[b]; SY={'inbox':'Boîte de réception','deleteditems':'Éléments supprimés','sentitems':'Éléments envoyés','drafts':'Brouillons','archive':'Archive'}
        nb=lambda i:sum(y['_f']==i for y in M); en=lambda i:sum(v[1]==i for v in D.values())
        fo=lambda i,nom:{'id':i,'displayName':nom,'childFolderCount':en(i),'totalItemCount':nb(i)}
        if p=='/mailFolders':
            if m=='POST':
                i=s.id()
                if body.get('isHidden'): F[i]=body
                else:
                    if any(v==(body['displayName'],'') for v in D.values()): return E(409,'existe')
                    D[i]=(body['displayName'],'')
                return s.rep(r,{'id':i},201)
            return s.rep(r,{'value':[{'id':i,'displayName':x['displayName'],'childFolderCount':0,'totalItemCount':1} for i,x in F.items()]+[fo(i,n) for i,n in SY.items()]+[fo(i,v[0]) for i,v in D.items() if v[1]=='']})
        g=re.match(r'/mailFolders/([^/]+)/childFolders$',p)
        if g: return s.rep(r,{'value':[fo(i,v[0]) for i,v in D.items() if v[1]==g[1]]})
        g=re.match(r'/mailFolders/([^/]+)$',p)
        if g and g[1] in D:
            if m=='DELETE':
                assert not nb(g[1]) and not en(g[1]); s.otes.append(D.pop(g[1])[0]); return s.rep(r,None,204)
            return s.rep(r,fo(g[1],D[g[1]][0]))
        if g and g[1] in SY: return s.rep(r,{'id':g[1]})
        if g and g[1] not in F: return E(404)
        g=re.match(r'/mailFolders/([^/]+)/messages$',p)
        if g:
            if m=='POST': x=s.add(b,g[1],body['subject'],'x'); x['body']=body['body']; x['isDraft']=True; return s.rep(r,vue(x),201)
            l=[x for x in M if x['_f']==g[1]]
            if '$filter' in qs: l=[x for x in l if f"subject eq '{x['subject']}'"==qs['$filter'][0]]
            if '$search' in qs: l=[x for x in l if qs['$search'][0].strip('"') in x['subject']]
            return s.rep(r,{'value':[vue(x) for x in l]})
        if p in('/mailFolders/deleteditems','/mailFolders/junkemail','/mailFolders/drafts','/mailFolders/sentitems'): return s.rep(r,{'id':p.split('/')[-1]})
        if p=='/messages' and m=='GET' and '$filter' in qs: return s.rep(r,{'value':[vue(x) for x in M]})
        if p=='/messages' and m=='GET':
            s.q=getattr(s,'q',[])+[qs['$search'][0]]
            l=[x for x in M if qs['$search'][0].strip('"') in x['subject'] or x['_f'] in F]; return s.rep(r,{'value':[vue(x) for x in l]})
        if p=='/messages' and m=='POST': x=s.add(b,'drafts',body['subject'],'moi'); x.update(body); return s.rep(r,vue(x),201)
        g=re.match(r'/messages/([^/]+)(/.*)?$',p); x=next((y for y in M if y['id']==g[1]),None); a=g[2]
        if not x: return E(404)
        if a is None:
            if m=='PATCH':
                if not x['isDraft'] and set(body)-{'isRead','categories'}: return E(403,'sensible')
                x.update(body)
            return s.rep(r,vue(x))
        if a=='/move': x['_f']=body['destinationId']; return s.rep(r,vue(x),201)
        if a in('/createReply','/createReplyAll','/createForward'): y=s.add(b,'drafts','Re','moi'); y['body']={'contentType':'html','content':'<html><body><hr>CITATION</body></html>'}; return s.rep(r,vue(y),201)
        if a=='/attachments':
            if m=='POST': x['_a'].append(body); return s.rep(r,{},201)
            return s.rep(r,{'value':[dict(id=str(i),name=y.get('name'),size=100,contentType=y.get('contentType'),isInline=y.get('isInline',False)) for i,y in enumerate(x['_a'])]})
        if re.match(r'/attachments/\d+$',a): return s.rep(r,x['_a'][int(a.split('/')[-1])])
        if a=='/attachments/0/$value': return r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},body=b'PDF')
        if a=='/attachments/createUploadSession': return s.rep(r,{'uploadUrl':'https://outlook.office.com/up?authtoken=z'},201)
        if a=='/send': x['_f']='sentitems'; x['isDraft']=False; s.sent.append((b,x)); return s.rep(r,None,202)
        E(400,p)
errs=[]
def ok(n,c): print(('ok    ' if c else 'ECHEC ')+n)
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    S=Srv(); up_=[]
    IMG=base64.b64encode(b'\x89PNG fausse image').decode()
    for t in ('<p>Bonsoir,</p><p>Documents.</p>','<p>Pour info</p>'):
        y=S.add('me','sentitems','Envoi','moi'); y['_a'].append({'name':'image001.png','contentType':'image/png','isInline':True,'contentId':'image001.png@01DC','contentBytes':IMG})
        y['body']['content']='<html><body>'+t+'<div><p class=MsoNormal>Je reste à votre entière disposition.<o:p></o:p></p><p>Bien à vous,</p><p>&nbsp;</p><p><img width=466 src="cid:image001.png@01DC"></p><table><tr><td><a href="https://outlook.office.com/bookwithme/x?a=1&amp;b=2"><img src="https://loin.exemple/i.png"></a></td><td><a href="https://outlook.office.com/bookwithme/x?a=1&amp;b=2">Réservez une heure.</a></td></tr></table></div><div><p>De : A</p><p>Cité '+t[3:7]+'</p></div></body></html>'
    def page():
        c=br.new_context(viewport={'width':1440,'height':900}); c.clock.install(time='2026-12-29T18:00:00Z'); g=c.new_page(); g.set_default_timeout(7000)
        g.on('pageerror',lambda e:errs.append('PAGE '+str(e))); g.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' else None)
        def r(x):
            u=x.request.url
            if u.startswith(U+'config.js'): return x.fulfill(body=cfg,content_type='text/javascript')
            if 'msal-browser' in u: return x.fulfill(body=MSAL,content_type='text/javascript')
            if u.startswith(U): return x.continue_()
            H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*, authorization','Access-Control-Allow-Methods':'*'}
            if x.request.method=='OPTIONS': return x.fulfill(status=204,headers=H)
            if u.startswith('https://graph.microsoft.com/v1.0/'): return S.go(x)
            if u.startswith('https://outlook.office.com/up'): up_.append((x.request.headers.get('content-range'),x.request.headers.get('authorization'))); return x.fulfill(status=201,headers=H,body='{}')
            # Application de vote : informations publiques seulement, lues avec la clé publique et sans aucun jeton de l'Espace
            if '.supabase.co/' in u:
                h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
                if x.request.method=='OPTIONS': return x.fulfill(status=204,headers=h)
                S.votes=getattr(S,'votes',[])+[(u,x.request.post_data,dict(x.request.headers))]; v=getattr(S,'voteR',None); return x.fulfill(status=200 if v else 503,headers=h,content_type='application/json',body=json.dumps(v or {}))
            S.dehors.append(u); x.abort()
        g.route('**/*',r); return g

    B='Direction Générale ASSDCA/Application Espace/reunions.json'; bu=lambda: json.loads(S.files[B])
    g=page(); g.goto(U); g.wait_for_selector('text=Projet test'); g.wait_for_timeout(500)
    ok('rien créé avant usage', B not in S.files)
    g.fill('#nv','Note tres privee'); g.press('#nv','Enter'); g.wait_for_selector('.nt'); g.wait_for_timeout(300); ok('note dans la boite, pas dans SharePoint', 'tres privee' not in ''.join(S.files.values()) and any(x['subject']=='notes' for x in S.msgs['me'])); g.reload(); g.wait_for_selector('.nt'); ok('note relue',True)
    g.goto(U+'#reunions'); g.click('text=Nouvelle réunion'); g.fill('#u1','CA'); g.fill('#u7','Un\nDeux'); g.click('dialog button[type=submit]'); g.wait_for_selector('text=1. Un'); ok('réunion enregistrée', bu()['reunions'][0]['points'][1]['t']=='Deux')
    g.click('text=Démarrer la réunion'); g.wait_for_selector('textarea'); d=bu(); d['echeances'].append({'id':'z','titre':'Ajout collègue','type':'Autre','date':'2027-01-05','rappel':'60'}); S.put(B,d)
    g.locator('textarea').nth(0).fill('Texte'); g.locator('[data-a=rdec]').nth(0).click(); g.fill('#d1','On décide.'); g.click('dialog button[type=submit]'); g.wait_for_selector('.dc'); g.wait_for_timeout(700); d=bu(); ok('notes et décision, ajout du collègue gardé', d['reunions'][0]['points'][0]['notes']=='Texte' and d['decisions'][0]['texte']=='On décide.' and d['echeances'][0]['titre']=='Ajout collègue')
    g.goto(U+'#chercher'); g.fill('#gq','Convention'); g.wait_for_selector('.li >> text=Convention.docx'); ok('documents de tous les SharePoint, fichiers internes masqués', 'ecole' in g.inner_text('.pg') and 'acces.json' not in g.inner_text('.pg'))
    g.goto(U+'#gens'); g.click('text=Autoriser Teams'); g.wait_for_selector('.gl >> text=Zoé Test'); ok('bonne autorisation Teams', g.evaluate('sessionStorage.dem')=='Chat.Read,ChatMessage.Send')
    g.click('.gl >> text=Zoé Test'); g.wait_for_selector('.bul'); t=g.inner_text('.fils'); ok('Teams en texte simple, rien exécuté', 'Salut' in t and '🙂' in t and 'SYSTEME' not in t and g.evaluate('window.PIRATE')==None)
    ok('recherche par participant', '"participants:zoe@assdca.fr"' in S.q); g.fill('#tz','Bonjour <b>'); g.click('[data-bf=teams] button'); g.wait_for_selector('#toast >> text=envoyé dans Teams'); ok('message Teams envoyé en texte', S.chat=={'body':{'contentType':'text','content':'Bonjour <b>'}})
    # accès d'une collègue
    g.goto(U+'#acces'); g.click("text=Choisir dans l'annuaire"); g.click('text=Ajouter avec son adresse'); g.fill('#an','Zoé'); g.fill('#ae','zoe@assdca.fr'); g.click('dialog button[type=submit]'); g.wait_for_selector('#ga'); g.click('dialog button[type=submit]'); g.wait_for_selector('#toast >> text=Accès de Zoé enregistrés'); g.wait_for_selector('.card >> text=zoe@assdca.fr'); ok('réunions non partagées à l approbation', not any('reunions' in f for f,_ in S.inv)); g.locator('.card',has_text='zoe@assdca.fr').locator('text=Réunions et échéances').click(); g.locator('dialog button[type=submit]').click(); g.wait_for_selector('#toast >> text=Écran ouvert'); ok('partage limité à ce fichier', [f.split('/')[-1] for f,_ in S.inv][-1]=='reunions.json')
    ok('aucune adresse extérieure contactée', not S.dehors); br.close()
print('erreurs:',[e for e in errs if '412' not in e and '404' not in e])
