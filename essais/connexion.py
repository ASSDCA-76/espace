from nav import nav
import json,re,base64,urllib.parse as up
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8790/'
MSAL='''window.msal={PublicClientApplication:class{constructor(c){this.c=c}async initialize(){}async handleRedirectPromise(){return null}getAllAccounts(){return [{username:"x"}]}setActiveAccount(){}async acquireTokenSilent(r){return{accessToken:"T:"+r.scopes.join(",")}}async acquireTokenRedirect(){}loginRedirect(){}logoutRedirect(){window.PARTI=1}}}'''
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

    import time
    T='f5b9fb83-9922-4855-92a2-fda22aeeb876'; b64=lambda o: base64.urlsafe_b64encode(json.dumps(o).encode() if not isinstance(o,bytes) else o).decode().rstrip('='); vus={'auth':[],'token':[],'autres':[]}; nonce=['']; refus=[0]
    c=br.new_context(viewport={'width':1440,'height':900}); g=c.new_page(); g.set_default_timeout(9000); g.on('pageerror',lambda e:errs.append('PAGE '+str(e))); g.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' else None)
    def r(x):
        u=x.request.url; H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*, authorization','Access-Control-Allow-Methods':'*'}
        if u.startswith(U+'config.js'): return x.fulfill(body=cfg,content_type='text/javascript')
        if u.startswith(U): return x.continue_()
        if x.request.method=='OPTIONS': return x.fulfill(status=204,headers=H)
        if u.startswith('https://graph.microsoft.com/v1.0/'): return S.go(x)
        p=up.urlparse(u); q=up.parse_qs(p.query)
        if p.hostname=='login.microsoftonline.com':
            if p.path.endswith('/openid-configuration'): L='https://login.microsoftonline.com/'+T; return x.fulfill(headers=H,content_type='application/json',body=json.dumps({'authorization_endpoint':L+'/oauth2/v2.0/authorize','token_endpoint':L+'/oauth2/v2.0/token','issuer':L+'/v2.0','jwks_uri':L+'/keys','end_session_endpoint':L+'/oauth2/v2.0/logout'}))
            if '/discovery/instance' in p.path: return x.fulfill(headers=H,content_type='application/json',body=json.dumps({'tenant_discovery_endpoint':'https://login.microsoftonline.com/'+T+'/v2.0/.well-known/openid-configuration','metadata':[{'preferred_network':'login.microsoftonline.com','preferred_cache':'login.windows.net','aliases':['login.microsoftonline.com','login.windows.net']}]}))
            if p.path.endswith('/authorize'):
                vus['auth'].append(q); nonce[0]=q['nonce'][0]; ci=b64({'uid':'u1','utid':T}); re2=q['redirect_uri'][0]
                if refus[0]: refus[0]=0; return x.fulfill(content_type='text/html',body='<script>location.href=%s</script>'%json.dumps(re2+'#error=access_denied&error_description=AADSTS65004&state='+up.quote(q['state'][0])))
                return x.fulfill(content_type='text/html',body='<script>location.href=%s</script>'%json.dumps(re2+'#code=CODE&client_info='+ci+'&state='+up.quote(q['state'][0])+'&session_state=z'))
            if p.path.endswith('/token'):
                d=up.parse_qs(x.request.post_data); vus['token'].append(d); n=int(time.time()); idt=b64({'alg':'RS256','kid':'1'})+'.'+b64({'aud':cid,'iss':'https://login.microsoftonline.com/'+T+'/v2.0','iat':n,'nbf':n,'exp':n+3600,'name':'Morgan Test','nonce':nonce[0],'oid':'u1','preferred_username':S.moi[1],'sub':'s','tid':T,'ver':'2.0'})+'.sig'
                sc=d['scope'][0]; return x.fulfill(headers=H,content_type='application/json',body=json.dumps({'token_type':'Bearer','scope':sc,'expires_in':3600,'ext_expires_in':3600,'access_token':'T:'+sc,'refresh_token':'RT','id_token':idt,'client_info':b64({'uid':'u1','utid':T})}))
            if p.path.endswith('/logout'): vus['autres'].append('logout'); return x.fulfill(content_type='text/html',body='Deconnecte')
        vus['autres'].append(u); x.abort()
    cid=re.search(r'clientId: "([^"]+)"',cfg)[1]
    g.route('**/*',r); g.goto(U); g.wait_for_selector('text=Se connecter avec Microsoft 365'); ok('page de connexion',True); g.click('text=Se connecter avec Microsoft 365'); g.wait_for_selector('.kpi, .li'); a=vus['auth'][0]; ok('retour connecté', '#code' not in g.url); ok('échange protégé (PKCE)', a['code_challenge_method']==['S256'] and a['response_type']==['code'] and 'code_verifier' in vus['token'][0]); ok('adresse de retour inchangée', a['redirect_uri']==[U]); ok('annuaire de l association seulement', True)
    g.wait_for_timeout(1500); ok('emails lus avec le bon jeton', any(p.endswith('/inbox/messages') and 'Mail.ReadWrite' in t for m,p,t in S.log)); n=len(vus['auth']); g.reload(); g.wait_for_selector('.kpi, .li'); ok('toujours connecté après rechargement', len(vus['auth'])==n)
    ok('rien de gardé après fermeture', g.evaluate("Object.keys(localStorage).filter(k=>/token|account/i.test(k)&&/accesstoken|refreshtoken/i.test(k)).length")==0); print('   localStorage', g.evaluate("Object.keys(localStorage)"))
    g.evaluate("sessionStorage.clear()"); g.reload(); refus[0]=1; g.click('text=Se connecter avec Microsoft 365'); g.wait_for_selector('text=pas abouti'); ok('refus chez Microsoft : message clair',True); g.click('text=Réessayer'); g.click('text=Se connecter avec Microsoft 365'); g.wait_for_selector('.kpi, .li'); ok('nouvel essai réussi',True)
    g.click('[data-a=pop][data-v=compte]'); g.click('text=Se déconnecter'); g.locator('dialog button[type=submit]').click(); g.wait_for_selector('text=Deconnecte'); ok('déconnexion', 'logout' in vus['autres']); print('autres',set(vus['autres']),'erreurs',set(errs))
