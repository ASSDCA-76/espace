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
        if not hasattr(s,'dirs'): s.dirs={k:{'DOS1':('Partenaires','inbox')} for k in s.fold}; s.otes=[]; s.dirs['me'].update({f'H{i}':(n,'') for i,n in enumerate(('Gouvernance','Sécurité civile','Solidarité - ESS','École et formation','Administration - RH','Partenaires et communication'))})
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
    g=page(); g.goto(U); g.wait_for_selector('#nav'); g.wait_for_selector('text=Projet test')
    A="Direction Générale ASSDCA/Application Espace/acces.json"; ac=lambda: json.loads(S.files[A])
    ok('premier lancement : Espace créé, administrateur', ac()['personnes'][0]['acces']=='admin')
    g.wait_for_selector('#toast >> text=signature Outlook'); nav(g,'Signature'); g.wait_for_selector('.apercu >> text=Réservez une heure.'); ok('signature Outlook reprise toute seule', g.locator('.apercu').first.locator('img').count()==1 and 'entière disposition' in g.locator('.apercu').first.inner_text() and 'Cité' not in g.locator('.apercu').first.inner_text())
    g.click('text=Passer à la signature classique'); g.fill('#xt','01 02 03 04 05 / 06 07 08 09 10'); g.screenshot(path='20-sig.png'); g.click('dialog button[type=submit]'); g.wait_for_selector('dialog',state='detached'); g.wait_for_selector('.apercu >> text=01 02 03 04 05'); ok('signature classique : lien Outlook repris', g.locator('.apercu a[href*=bookwithme]').count()==1)
    ok('signature absente de SharePoint', 'disposition' not in ''.join(S.files.values()))
    nav(g,'Messages'); g.click('text=Nouvel email'); g.fill('#ea','a@b.fr'); g.fill('#es','Essai'); g.select_option('#em','0'); ok('pas de double formule','Cordialement' not in g.input_value('#et')); g.click('#eq'); g.wait_for_selector('dialog',state='detached'); g.select_option('#filtre','drafts'); g.click('#liste >> text=Essai'); g.wait_for_selector('#et'); g.click('dialog button[type=submit]'); g.locator('dialog').last.locator('button[type=submit]').click(); g.wait_for_selector('dialog',state='detached'); g.wait_for_selector('#toast >> text=Message envoyé'); g.wait_for_timeout(300)
    m=S.sent.pop()[1]; h=m['body']['content']; im=[y for y in m['_a'] if y.get('isInline')]; ok('signature envoyée une seule fois, image jointe', h.count('06 07 08 09 10')==1 and len(im)==1 and 'cid:'+im[0]['contentId'] in h and 'data:' not in h and 'bookwithme/x?a=1&amp;b=2' in h); S.msgs['me'].remove(m); g.reload(); g.wait_for_selector('#nav')
    nav(g,'Accès'); g.click('text=Ajouter une boîte partagée'); g.fill('#bn','Communication'); g.fill('#ba','com@assdca.fr'); S.conflit=1; g.click('dialog button[type=submit]'); g.wait_for_selector('text=Ouverte'); ok('boîte partagée ouverte malgré un conflit', len(ac()['boites'])==1)
    g.click('text=Ajouter une boîte partagée'); g.fill('#bn','Solidaires'); g.fill('#ba','sol@assdca.fr'); g.click('dialog button[type=submit]'); g.wait_for_selector('.avis >> text=Droit Microsoft 365 manquant'); ok('droit manquant signalé',True)
    nav(g,'Messages'); g.wait_for_selector('.mi'); ok('6 messages, 2 boîtes', g.locator('.mi').count()==6)
    g.click('#liste >> text=Sujet com 1'); g.wait_for_selector('#feuille iframe'); g.wait_for_timeout(200)
    x=[m for m in S.msgs['com@assdca.fr'] if m['subject']=='Sujet com 1'][0]; ok('marqué lu dans Outlook', x['isRead'])
    g.fill('#note','Note privée'); g.click('text=Ajouter la note'); g.wait_for_selector('.note'); f=[k for k,v in S.fold['com@assdca.fr'].items()]; fi=[m for m in S.msgs['com@assdca.fr'] if m['_f'] in f]
    d=json.loads(base64.b64decode(fi[0]['body']['content'])); ok('suivi rangé dans la boîte, dossier masqué', len(fi)==1 and d['notes'][0]['t']=='Note privée' and S.fold['com@assdca.fr'][f[0]]['isHidden'])
    ok('aucune note ni email dans SharePoint', 'Note privée' not in ''.join(S.files.values()) and 'Sujet com' not in ''.join(S.files.values()))
    # un collègue ajoute une note entre-temps
    d['notes'].append({'par':'Claire','le':'2026-12-29T09:00:00Z','t':'Collègue'}); fi[0]['body']['content']=base64.b64encode(json.dumps(d).encode()).decode()+'\r\n'
    g.locator('#cote .chip',has_text='Urgent').click(); g.wait_for_selector('.note >> text=Collègue'); ok('note du collègue conservée',True)
    g.click('#actions >> text=Répondre'); g.wait_for_timeout(200); g.fill('#et','Ma <b>réponse</b>'); g.set_input_files('#ef',[{'name':'a.txt','mimeType':'text/plain','buffer':b'abc'},{'name':'gros.bin','mimeType':'application/octet-stream','buffer':b'0'*4000000}]); g.click('dialog button[type=submit]'); g.locator('dialog').last.locator('button[type=submit]').click(); g.wait_for_selector('dialog',state='detached'); g.wait_for_selector('#toast >> text=Message envoyé'); g.wait_for_timeout(300)
    b,m=S.sent[0]; c=m['body']['content']; ok('réponse envoyée depuis la boîte partagée', b=='com@assdca.fr' and m['from']['emailAddress']['address']=='com@assdca.fr' and m['toRecipients'][0]['emailAddress']['address']=='exp1@exemple.fr'); ok('texte protégé, citation gardée', 'Ma &lt;b&gt;' in c and c.index('Ma ')<c.index('CITATION')); ok('petite et grande pièces jointes', base64.b64decode(m['_a'][1]['contentBytes'])==b'abc' and len(up_)==2 and up_[-1][0].endswith('/4000000') and up_[0][1] is None)
    g.click('#liste >> text=Sujet me 0'); g.wait_for_selector('#feuille iframe'); g.click('text=Créer une tâche'); g.fill('#tt','Faire ceci'); g.click('dialog button[type=submit]'); g.wait_for_selector('text=Tâche : Faire ceci'); t=S.prj['taches'][0]; ok('tâche écrite dans le projet, reste intact', t['titre']=='Faire ceci' and t['respId']=='P1' and S.prj['inconnu']=={'garde':1}); ok('objet de l\'email privé absent du projet','Sujet me' not in json.dumps(S.prj))
    S.prj['verrou']={'nom':'Claire','email':'claire@assdca.fr','jusqua':'2099-01-01T00:00:00Z'}; S.pv+=1; nav(g,'Projets'); g.click('.pc'); g.click('text=Commencer'); g.wait_for_selector('#toast.mal'); ok('projet verrouillé respecté','Claire' in g.inner_text('#toast') and S.prj['taches'][0]['statut']=='afaire')
    nav(g,'Communication'); g.click('text=Nouvelle publication'); g.fill('#pt','Post'); g.fill('#px','Texte'); g.click('dialog button[type=submit]'); g.wait_for_selector('.kc >> text=Post'); co=json.loads(S.files['Direction communication/Application communication/communication.json']); ok('publication ajoutée, reste intact', co['publications'][0]['statut']=='redac' and co['medias']==[{'id':'z'}] and co['reglages']['autre']==5)
    nav(g,'Messages'); g.click('#liste >> text=Sujet me 1'); g.wait_for_selector('#actions >> text=Marquer'); g.click('#actions [data-a=classeAutre]'); g.click('dialog >> text=Numérique'); g.wait_for_selector('#toast >> text=Annuler'); ok('classé, dossier créé dans Outlook', S.dirs['me'][[m for m in S.msgs['me'] if m['subject']=='Sujet me 1'][0]['_f']]==('Numérique',''))
    nav(g,'Ma journée'); g.wait_for_selector('text=Bureau'); ok('agenda affiché',True)
    w=S.add('me','inbox','Facture de la mairie','compta@mairie.exemple.fr'); w['_a'].append({'name':'Convention.pdf','contentType':'application/pdf','isInline':False,'contentBytes':'UERG'}); w['receivedDateTime']='2026-12-29T14:30:00Z'
    g.click('[data-a=actualise] >> nth=0'); g.wait_for_selector('#toast >> text=À jour'); g.wait_for_timeout(400); ok('classement automatique écrit dans Outlook', len(w['categories'])==1); print('   ',w['categories'])
    nav(g,'Messages'); g.click('#liste >> text=Facture de la mairie'); g.click('text=Ranger dans un projet'); S.prj.pop('verrou',None); S.pv+=1; g.wait_for_selector('#kd'); ok('dossier proposé', g.input_value('#kd')=='Conventions'); g.click('dialog button[type=submit]'); g.wait_for_selector('#toast >> text=Document rangé'); ok('document déposé au bon endroit', S.docs[0].startswith('/items/PRJ:/Documents/Conventions/Convention.pdf'))
    g.click('text=Créer un rendez-vous'); g.fill('#vh','09:30'); g.click('dialog button[type=submit]'); g.wait_for_selector('#toast >> text=Rendez-vous ajouté'); ok('rendez-vous sans invitation non demandée', S.ev['attendees']==[] and S.ev['start']['dateTime'].endswith('T09:30:00') and S.ev['end']['dateTime'].endswith('T10:30:00'))
    g.select_option('#lc',''); g.wait_for_timeout(300); g.click('[data-a=actualise] >> nth=0'); g.wait_for_timeout(900); ok('classement manuel respecté', w['categories']==[])
    nav(g,'Messages'); g.select_option('#filtre','tout'); g.click('text=Sélectionner'); g.click('#liste >> text=Facture de la mairie'); g.click('#choix [data-a=multiSuppr]'); g.locator('dialog button[type=submit]').click(); g.wait_for_selector('#toast >> text=Email mis'); ok('à la corbeille Outlook', w['_f']=='deleteditems'); ok('corbeille absente des dossiers', g.locator('#filtre option',has_text='supprimés').count()==1); g.select_option('#filtre','deleteditems'); g.click('#liste >> text=Facture de la mairie'); g.click('text=Remettre en place'); g.wait_for_selector('#toast >> text=boîte de réception'); ok('revenu en réception', w['_f']=='inbox'); g.click('text=Quitter la corbeille')
    # envoi programmé
    nav(g,'Messages'); g.select_option('#filtre','tout'); n0=len(S.sent); g.click('text=Nouvel email'); g.fill('#ea','plus@tard.fr'); g.fill('#es','Programmé'); g.fill('#et','Demain matin'); g.select_option('#en','demain'); g.click('dialog button[type=submit]'); g.locator('dialog').last.locator('button[type=submit]').click(); g.wait_for_selector('#toast >> text=Envoi programmé'); x=S.prog[0]; v=x['singleValueExtendedProperties'][0]['value']; ok('heure de départ transmise à Exchange, pas envoyé', len(S.sent)==n0 and v==g.evaluate("new Date('2026-12-30T08:00').toISOString()") and v.endswith('Z'))
    g.select_option('#filtre','drafts'); g.wait_for_timeout(400); ok('absent des brouillons', g.locator('#liste >> text=Programmé').count()==0); g.click('[data-a=progVoir]'); g.click('text=Annuler et reprendre'); g.wait_for_selector('#et'); ok('annulé et repris', x not in S.msgs['me'] and g.input_value('#ea')=='plus@tard.fr' and 'Demain matin' in g.input_value('#et')); g.click('dialog button[type=submit]'); g.locator('dialog').last.locator('button[type=submit]').click(); g.wait_for_selector('#toast >> text=Message envoyé'); ok('la copie part tout de suite', len(S.sent)==n0+1 and S.sent[-1][1]['subject']=='Programmé'); g.wait_for_timeout(2700)
    # facture
    w=S.add('me','inbox','Votre facture de décembre','compta@loueur.exemple.fr'); w['receivedDateTime']='2026-12-29T15:00:00Z'; g.click('[data-a=actualise] >> nth=0'); g.wait_for_timeout(900); g.select_option('#filtre','tout'); g.click('#liste >> text=Votre facture de décembre'); g.click('#actions >> text=Transmettre la facture'); g.fill('#fa','tresor@assdca.fr'); g.click('dialog button[type=submit]'); g.wait_for_selector('#toast >> text=Facture transmise'); y=S.sent[-1][1]; ok('facture transmise avec l original', y['toRecipients'][0]['emailAddress']['address']=='tresor@assdca.fr' and 'CITATION' in y['body']['content'] and 'facture' in y['body']['content']); ok('puis classée', S.dirs['me'].get(w['_f'],('',))[0]=='Finances et contrats')
    # relance, nouveaux expéditeurs, plus tard
    g.goto(U+'#ecartes'); g.click('[data-a=neufOn]'); g.wait_for_selector('text=Actif. Un inconnu'); w=S.add('me','inbox','Offre rare','vente@inconnu.fr'); v=S.add('me','inbox','Suite','ancien@connu.fr'); u=S.add('me','sentitems','participants:ancien@connu.fr','admin.test@assdca.fr')
    for y in (w,v): y['receivedDateTime']='2026-12-31T10:00:00Z'
    nav(g,'Messages'); g.select_option('#filtre','tout'); g.click('[data-a=actualise] >> nth=0'); g.wait_for_selector('.nf >> text=Offre rare'); g.wait_for_timeout(400); ok('inconnu présenté à part', g.locator('.nf').count()==1 and g.locator('#liste >> text=Suite').count()==1)
    g.click('text=Nouvel email'); g.fill('#ea','x@y.fr'); g.fill('#es','Question'); g.fill('#et','Alors ?'); g.select_option('#es0','7'); g.click('#ev'); g.locator('dialog').last.locator('button[type=submit]').click(); g.wait_for_selector('#toast >> text=Message envoyé'); g.goto(U+'#attentes'); g.wait_for_selector('.at >> text=Question'); ok('relance notée', True); q=S.add('me','inbox','RE: Question','x@y.fr'); q['conversationId']=S.sent[-1][1]['conversationId']; q['receivedDateTime']='2026-12-31T11:00:00Z'; g.wait_for_timeout(2700); g.click('[data-a=actualise] >> nth=0'); g.wait_for_selector('.at >> text=Question',state='detached'); ok('close à la réponse',True)
    # conversation
    nav(g,'Messages'); g.select_option('#filtre','tout'); w=S.add('me','inbox','Salle','salle@casino.fr'); z=S.add('me','sentitems','RE: Salle','moi@assdca.fr'); q=S.add('me','deleteditems','Salle jetée','salle@casino.fr'); q['conversationId']=z['conversationId']=w['conversationId']; g.click('[data-a=actualise] >> nth=0'); g.wait_for_timeout(900); g.click('#liste >> text=Salle'); g.wait_for_selector('.bul.moi >> text=Texte propre RE: Salle'); t=g.inner_text('#conv'); ok('conversation lue, sans bandeau ni corbeille', '2 emails' in t and 'ATTENTION' not in t and 'jetée' not in t)
    nav(g,'Bilan'); g.wait_for_selector('.chiffres'); g.screenshot(path='21-bilan.png'); ok('bilan', g.locator('.chiffres').count()==2)
    nav(g,'Messages')
    v=S.add('me','DOS1','Vieux dossier','vieux@exemple.fr'); v['receivedDateTime']='2024-01-05T08:00:00Z'
    g.wait_for_timeout(1200); print('   ',g.locator('#filtre option').all_inner_texts(), g.locator('.chip.on').all_inner_texts())
    g.click('[data-a=actualise] >> nth=0'); g.wait_for_timeout(1200)
    g.select_option('#filtre',label='Partenaires >> nth=0') if False else g.locator('#filtre').select_option(index=[o for o in g.locator('#filtre option').all_inner_texts()].index('Partenaires')); g.wait_for_selector('#liste >> text=Vieux dossier'); ok('sous-dossier Outlook lu',True)
    g.fill('#q','Vieux'); g.press('#q','Enter'); g.wait_for_selector('text=1 résultat'); ok('recherche dans toute la boîte, sans les fiches internes', g.locator('.mi').count()==1)
    # personne non approuvée
    S.moi=('Intrus','intrus@assdca.fr'); n=len(S.log); h=page(); h.goto(U); h.wait_for_selector('text=Demande envoyée'); ap=S.log[n:]; ok('non approuvé : aucun email ni projet demandé', not any('mail' in p.lower() or 'messages' in p or 'PRJ' in p for _,p,_ in ap)); ok('demande déposée', any('intrus' in k for k in S.files))
    # rangement complet des anciens dossiers
    D=S.dirs['me']; D.update({'A':('Direction',''),'B':('Postes de secours','A'),'C':('Truc perso','A'),'V':('Vide',''),'V2':('Vide aussi','V'),'T':('Trash','inbox'),'O':('Objets envoyés','inbox'),'DI':('Deleted Items',''),'E':('Factures 2021',''),'E2':('Dupont','E')})
    for f0,n0 in (('B',3),('C',1),('T',1),('O',2),('DI',2),('E',1),('E2',4)):
        for z in range(n0): S.add('me',f0,f'Ancien {f0} {z}','z@z.fr')
    tot=len(S.msgs['me']); g.goto(U+'#dossiers'); g.click('text=Voir le plan >> nth=-1'); g.wait_for_selector('.dt'); t=g.inner_text('.pg'); g.screenshot(path='70.png',full_page=False); g.click('[data-a=planLance]'); g.click('dialog button[type=submit]'); g.wait_for_selector('text=emails rangés',timeout=20000)
    ou=lambda k:{(S.dirs['me'].get(m['_f']) or (m['_f'],))[0] for m in S.msgs['me'] if m['subject'].startswith(f'Ancien {k} ')}
    ok('emails dans les bons dossiers', [ou(k) for k in ('B','C','T','O','DI','E','E2')]==[{'Sécurité civile'},{'Truc perso'},{'deleteditems'},{'sentitems'},{'deleteditems'},{'Finances et contrats'},{'Finances et contrats'}]); ok('aucun email perdu', len(S.msgs['me'])==tot); print('   ',S.otes, sorted(v[0] for v in S.dirs['me'].values()))
    ok('dossiers vides supprimés, les autres gardés', {'Vide','Vide aussi','Postes de secours','Trash','Objets envoyés','Deleted Items','Factures 2021','Dupont'}<=set(S.otes) and {'Direction','Truc perso'}<={v[0] for v in S.dirs['me'].values()} and len([v for v in S.dirs['me'].values() if v[1]==''])==9)
    g.click('[data-a=triVoir]'); g.wait_for_selector('[data-a=triLance]'); g.screenshot(path='71.png')
    S.refus=True; h=page(); h.goto(U); h.wait_for_selector('text=Accès sur approbation'); ok('dossier fermé : message clair',True); S.refus=False
    S.moi=('Morgan Test','admin.test@assdca.fr'); k=page(); k.goto(U); nav(k,'Accès'); k.wait_for_selector('.dem'); ok('identité prise dans SharePoint', 'vrai@assdca.fr' in k.inner_text('.dem'))
    ok('aucune adresse extérieure contactée', not S.dehors); print(S.dehors)
    br.close()
print('erreurs:',errs)
