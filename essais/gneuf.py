from nav import nav
import json,re,base64,urllib.parse as up
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8790/'
MSAL='''window.msal={PublicClientApplication:class{constructor(c){this.c=c}async initialize(){}async handleRedirectPromise(){return null}getAllAccounts(){return [{username:"x"}]}setActiveAccount(){}async acquireTokenSilent(r){return{accessToken:"T:"+r.scopes.join(",")}}async acquireTokenRedirect(){}loginRedirect(){}logoutRedirect(){window.PARTI=1}}}'''
cfg=open('../config.js').read().replace(__import__('re').search(r'admins: \["([^"]+)"',open('../config.js').read())[1],'admin.test@assdca.fr').replace('window.APP_CONFIG = {','window.APP_CONFIG = { visite: false, delaiEnvoi: 0, delaiLecture: 2,')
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
        i=s.id(); s.msgs[b].append(dict(id=i,_f=f,subject=sub,body={'contentType':'html','content':'<p>Texte</p>'},**{'from':{'emailAddress':{'name':de,'address':de}}},toRecipients=[{'emailAddress':{'address':'a@assdca.fr'}}],ccRecipients=[],receivedDateTime='2026-12-29T0%d:00:00Z'%(s.n%9),sentDateTime='2026-12-29T05:00:00Z',lastModifiedDateTime='2026-12-29T05:00:00Z',isRead=False,isDraft=f=='drafts',hasAttachments=False,conversationId='c'+i,internetMessageId=f'<{i}@x>',bodyPreview='Texte',categories=[],webLink='https://outlook.office365.com/x',_a=[],**k)); return s.msgs[b][-1]
    def rep(s,r,d=None,st=200):
        r.fulfill(status=st,headers={'Access-Control-Allow-Origin':'*'},content_type='application/json',body='' if d is None else json.dumps(d))
    def go(s,r):
        q=r.request; u=up.urlparse(q.url); m=q.method; p=up.unquote(u.path)[5:]; qs=up.parse_qs(u.query); tok=q.headers.get('authorization',''); 
        try: body=json.loads(q.post_data) if q.post_data else {}
        except Exception: body={}
        s.log.append((m,p,tok))
        E=lambda st,msg='': s.rep(r,{'error':{'message':msg}},st)
        if p=='/me': return s.rep(r,{'displayName':s.moi[0],'mail':s.moi[1]})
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
            if re.match(r'/items/[^/]+/permissions$',p): return s.rep(r,{'value':[{'id':'q','roles':['write'],'inheritedFrom':{},'grantedToV2':{'siteGroup':{'displayName':'Membres intradoc'}}}]})
            g=re.match(r'/items/F:(.+)/content$',p)
            if g: return r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},body=s.files[g[1]])
            g=re.match(r'/root:/(.+?)(:/(content|children|invite|permissions).*)?$',p); f=g[1]; a=g[3]
            if s.refus and 'Application Espace' in f: return E(403,'Access denied')
            if a=='children' and f.endswith('/Sauvegardes'): return s.rep(r,{'value':[{'id':'F:'+k,'name':k.split('/')[-1],'createdDateTime':'2026-12-29T'+re.search(r'(\d\d)h(\d\d)(\d\d)',k).expand(r'\1:\2:\3Z')} for k in s.files if '/Sauvegardes/' in k]})
            if a=='children': return s.rep(r,{'value':[{'id':'PRJ','name':'x','folder':{}}]} if f.endswith('/Projets') else {'value':[{'id':'D'+k,'name':k.split('/')[-1],'createdBy':{'user':{'displayName':'Vrai Nom','email':'vrai@assdca.fr'}},'createdDateTime':'2026-12-29T08:00:00Z'} for k in s.files if '/Demandes/' in k]})
            if a=='invite': return s.rep(r,{'value':[]})
            if a=='permissions':
                pm=getattr(s,'perms',{}).setdefault(f,[]) if hasattr(s,'perms') else []
                if m=='DELETE':
                    if getattr(s,'permKo',0): return E(403,'refus')
                    pm[:]=[y for y in pm if y['id']!=u.path.split('/')[-1]]; return s.rep(r,None,204)
                return s.rep(r,{'value':pm})
            if m=='PUT':
                im=q.headers.get('if-match')
                if im and im!=f'e{s.v.get(f)}': return E(412)
                if not im and f in s.files: return E(409)
                if s.conflit and f.endswith('acces.json'): s.conflit-=1; s.v[f]+=1; return E(412)
                s.put(f,body); return s.rep(r,{'id':'F:'+f,'eTag':f'e{s.v[f]}'})
            if f not in s.files: return E(404)
            return s.rep(r,{'id':'F:'+f,'eTag':f'e{s.v[f]}'})
        if p=='/me/calendarView': return s.rep(r,{'value':[{'id':'e1','subject':'Bureau','start':{'dateTime':'2026-12-29T18:00:00.0000000'},'end':{'dateTime':'2026-12-29T19:00:00.0000000'},'location':{'displayName':'Siège'},'isAllDay':False,'isCancelled':False,'webLink':'https://outlook.office365.com/e'}]}) if 'Calendars' in tok else E(403)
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
            if g[1] in F:
                for x in l: h=json.dumps(x['body'])+x['subject']; x.get('_h')!=h and (x.update(_h=h),setattr(s,'tic',getattr(s,'tic',0)+1),x.update(lastModifiedDateTime='2026-12-29T%02d:%02d:%02dZ'%(6+s.tic//3600,s.tic//60%60,s.tic%60)))
                fi=qs.get('$filter',[''])[0]
                if fi.startswith('lastModifiedDateTime ge '): l=[x for x in l if x['lastModifiedDateTime']>=fi[24:]]
                elif fi.startswith('startswith'): l=[x for x in l if x['subject'].startswith('valid:')]
                elif fi: l=[x for x in l if f"subject eq '{x['subject']}'" in fi]
                l=sorted(l,key=lambda x:x['lastModifiedDateTime'],reverse=True); n=min(int(qs.get('$top',['10'])[0]),getattr(s,'page',250)); k=int(qs.get('$skip',['0'])[0]); s.lus=getattr(s,'lus',0)+len(l[k:k+n])
                out={'value':[vue(x) for x in l[k:k+n]]}
                if len(l)>k+n: out['@odata.nextLink']=re.sub(r'&\$skip=\d+','',q.url)+'&$skip=%d'%(k+n)
                return s.rep(r,out)
            if '$filter' in qs: l=[x for x in l if f"subject eq '{x['subject']}'"==qs['$filter'][0]]
            if '$search' in qs: l=[x for x in l if qs['$search'][0].strip('"') in x['subject']]
            return s.rep(r,{'value':[vue(x) for x in l]})
        if p in('/mailFolders/deleteditems','/mailFolders/junkemail','/mailFolders/drafts','/mailFolders/sentitems'): return s.rep(r,{'id':p.split('/')[-1]})
        if p=='/messages' and m=='GET' and qs.get('$filter',[''])[0].startswith('conversationId'): return s.rep(r,{'value':[vue(x) for x in M if f"conversationId eq '{x['conversationId']}'"==qs['$filter'][0]]})
        if p=='/messages' and m=='GET' and '$filter' in qs: return s.rep(r,{'value':[vue(x) for x in M]})
        if p=='/messages' and m=='GET':
            l=[x for x in M if qs['$search'][0].strip('"') in x['subject'] or x['_f'] in F]; return s.rep(r,{'value':[vue(x) for x in l]})
        if p=='/messages' and m=='POST': x=s.add(b,'drafts',body['subject'],'moi'); x.update(body); return s.rep(r,vue(x),201)
        g=re.match(r'/messages/([^/]+)(/.*)?$',p); x=next((y for y in M if y['id']==g[1]),None); a=g[2]
        if not x: return E(404)
        if a is None:
            if m=='DELETE': M.remove(x); return s.rep(r,None,204)
            if m=='PATCH':
                if not x['isDraft'] and set(body)-{'isRead','categories'}: return E(403,'sensible')
                x.update(body)
            if 'uniqueBody' in qs.get('$select',[''])[0]: return s.rep(r,{'id':x['id'],'uniqueBody':{'content':'ATTENTION : Ce courriel provient d\'un expéditeur externe a l\'ASSDCA. contenu soit sûr.\r\n\r\nTexte propre '+x['subject']}})
            return s.rep(r,vue(x))
        if a=='/move': x['_f']=body['destinationId']; return s.rep(r,vue(x),201)
        if a=='/copy': y=json.loads(json.dumps(x)); y['id']=s.id(); y['_f']=body['destinationId']; y['isDraft']=True; M.append(y); return s.rep(r,vue(y),201)
        if a in('/createReply','/createReplyAll','/createForward'): y=s.add(b,'drafts','Re','moi'); y['body']={'contentType':'html','content':'<html><body><hr>CITATION</body></html>'}; return s.rep(r,vue(y),201)
        if a=='/attachments':
            if m=='POST': x['_a'].append(body); return s.rep(r,{},201)
            return s.rep(r,{'value':[dict(id=str(i),name=y.get('name'),size=100,contentType=y.get('contentType'),isInline=y.get('isInline',False)) for i,y in enumerate(x['_a'])]})
        if re.match(r'/attachments/\d+$',a): return s.rep(r,x['_a'][int(a.split('/')[-1])])
        if a=='/attachments/0/$value': return r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},body=b'PDF')
        if a=='/attachments/createUploadSession': return s.rep(r,{'uploadUrl':'https://outlook.office.com/up?authtoken=z'},201)
        if a=='/send' and any(v['id']=='SystemTime 0x3FEF' and v['value']>'2026-12-29T19' for v in x.get('singleValueExtendedProperties',[])): x['isDraft']=False; s.prog=getattr(s,'prog',[])+[x]; return s.rep(r,None,202)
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

    g=page(); g.goto(U); g.wait_for_selector('#nav'); g.wait_for_selector('#toast >> text=signature Outlook'); g.wait_for_timeout(1500); E='Direction Générale ASSDCA/Application Espace/'
    ok('copie de sécurité dans Sauvegardes', len([f for f in S.files if 'Sauvegardes/sauvegarde-' in f])>=1)
    # 4 500 fiches, la signature est la plus ancienne
    D=next(iter(S.fold['me'])); S.page=100; import base64 as b6
    lire=lambda x: json.loads(b6.b64decode(x['body']['content']))
    for k in range(4500):
        x=S.add('me',D,f'<vieux{k}@x>','x'); x['isDraft']=True; x['body']={'contentType':'text','content':b6.b64encode(json.dumps({'st':'traite','maj':'2026-12-28'}).encode()).decode()}
    S.lus=0; g.reload(); g.wait_for_selector('#nav'); g.wait_for_timeout(6000); nav(g,'Signature'); g.wait_for_selector('.apercu >> text=Réservez une heure.'); print('   fiches lues à l ouverture',S.lus); ok('signature retrouvée avec 4 500 fiches', S.lus<4500+300)
    S.lus=0; g.wait_for_timeout(5000); print('   fiches relues en 5 s',S.lus); ok('relecture légère', 0<S.lus<30)
    # actualisation automatique
    g.goto(U+'#ecartes'); g.click('[data-a=neufOn]'); g.wait_for_selector('text=Actif. Un inconnu'); w=S.add('me','inbox','Offre auto','vente@inconnu.fr'); w['receivedDateTime']='2026-12-31T10:00:00Z'; nav(g,'Messages'); g.wait_for_selector('.nf >> text=Offre auto',timeout=9000); ok('inconnu présenté sans actualiser',True)
    g.click('text=Nouvel email'); g.fill('#ea','x@y.fr'); g.fill('#es','Question'); g.fill('#et','Alors ?'); g.select_option('#es0','7'); g.click('#ev'); g.locator('dialog').last.locator('button[type=submit]').click(); g.wait_for_selector('#toast >> text=Message envoyé'); g.goto(U+'#attentes'); g.wait_for_selector('.at >> text=Question'); q=S.add('me','inbox','RE: Question','x@y.fr'); q['conversationId']=S.sent[-1][1]['conversationId']; q['receivedDateTime']='2026-12-31T11:00:00Z'; g.wait_for_selector('.at >> text=Question',state='detached',timeout=9000); ok('attente close sans actualiser',True)
    # réponse reprise depuis les brouillons
    nav(g,'Messages'); g.locator('#liste .mi',has_text='Sujet me').first.click(); g.click('#actions >> text=Répondre'); g.fill('#et','MA REPONSE'); g.click('#eq'); g.wait_for_selector('dialog',state='detached')
    y=[x for x in S.msgs['me'] if x['isDraft'] and 'MA REPONSE' in x['body']['content']][-1]; y['body']={'contentType':'html','content':y['body']['content'].replace('CITATION','<table><tr><td>CITATION</td></tr></table>')}
    g.select_option('#filtre','drafts'); g.locator('#liste .mi',has_text='Sujet me').first.click(); g.wait_for_selector('#et'); ok('texte seul dans la fenêtre', g.input_value('#et')=='MA REPONSE'); g.fill('#et','MA REPONSE CORRIGEE'); g.click('#ev'); g.locator('dialog').last.locator('button[type=submit]').click(); g.wait_for_timeout(700); c=S.sent[-1][1]['body']['content']; ok('ordre texte, signature, origine', c.index('CORRIGEE')<c.index('Réservez une heure')<c.index('<table><tbody><tr><td>CITATION') and c.count('espace-cite')==1)
    # retrait d'accès refusé par SharePoint
    A=E+'acces.json'; d=json.loads(S.files[A]); d['personnes']+=[{'id':'z1','nom':'Paul Test','email':'paul@assdca.fr','acces':'membre','boites':[],'projets':True},{'id':'z2','nom':'Luc Test','email':'luc@assdca.fr','acces':'membre','boites':[],'projets':False}]; S.put(A,d)
    S.perms={E+'acces.json':[{'id':'p1','roles':['read'],'grantedToV2':{'siteUser':{'displayName':'Paul Test','loginName':'i:0#.f|membership|paul@assdca.fr'}}},{'id':'g1','roles':['write'],'inheritedFrom':{},'grantedToV2':{'siteGroup':{'displayName':'Membres intradoc'}}}],E+'modeles.json':[{'id':'p2','roles':['write'],'grantedToV2':{'user':{'displayName':'Paul Test','email':'Paul@assdca.fr'}}}]}; S.permKo=1
    g.goto(U+'#acces'); g.reload(); g.wait_for_selector('.card >> text=paul@assdca.fr'); g.wait_for_timeout(2500); g.evaluate("document.querySelector('#toast').className=''"); g.locator('[data-a=retire][data-v="paul@assdca.fr"]').click(); g.locator('dialog button[type=submit]').click(); g.wait_for_selector('dialog >> text=Partage encore ouvert'); t=g.inner_text('dialog'); ok('fichiers restés ouverts nommés', 'acces.json' in t and 'modeles.json' in t and 'reunions.json' not in t)
    S.permKo=0; g.click('#pz'); g.wait_for_selector('dialog >> text=Non approuvé'); t=g.inner_text('dialog'); ok('groupe signalé', 'Membres intradoc' in t and 'Peut modifier les accès' in t); g.click('text=Fermer le partage'); g.wait_for_selector('#toast >> text=Partage fermé'); ok('partage fermé après coup', not S.perms[E+'modeles.json'] and len(S.perms[E+'acces.json'])==1)
    # retour à une copie
    g.click('dialog >> text=Fermer >> nth=-1'); g.click('[data-a=copie]'); g.wait_for_timeout(600); g.locator('[data-a=copieR]').first.click(); g.check('#rc-acces'); g.locator('dialog button[type=submit]').click(); g.wait_for_selector('#toast >> text=Retour à la copie'); d=json.loads(S.files[A]); ok('administrateur conservé', any(p['email']==S.moi[1] and p['acces']=='admin' for p in d['personnes']))
    # projets : personne sans accès aux projets
    d['personnes']=[p for p in d['personnes'] if p['email']!='luc@assdca.fr']+[{'id':'z2','nom':'Luc Test','email':'luc@assdca.fr','acces':'membre','boites':[],'projets':True}]; S.put(A,d); S.moi=('Luc Test','luc@assdca.fr'); S.log.clear(); h=page(); h.goto(U); h.wait_for_selector('#nav'); h.wait_for_timeout(1500); ok('aucun projet lu sans accès', not any('projet.json' in p or 'PRJF' in p for m,p,t in S.log)); ok('un membre ne fait pas de copie', not any('Sauvegardes' in p for m,p,t in S.log))
    ok('rien vers l extérieur', not [u for u in S.dehors if 'google' not in u])
    print('erreurs:',set(errs))
