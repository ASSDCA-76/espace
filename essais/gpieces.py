# Pièces jointes : toutes visibles, y compris celles déclarées « incorporées », et lues dans l'Espace
SCAN=__import__('base64').b64decode('JVBERi0xLjQKJSBjcmVhdGVkIGJ5IFBpbGxvdyBQREYgZHJpdmVyCjMgMCBvYmo8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgNCAwIFIKPj5lbmRvYmoKNCAwIG9iajw8Ci9UeXBlIC9QYWdlcwovQ291bnQgMQovS2lkcyBbIDEgMCBSIF0KPj5lbmRvYmoKNSAwIG9iajw8Ci9UeXBlIC9YT2JqZWN0Ci9TdWJ0eXBlIC9JbWFnZQovV2lkdGggODAwCi9IZWlnaHQgMTEwMAovRmlsdGVyIFsgL0NDSVRURmF4RGVjb2RlIF0KL0RlY29kZVBhcm1zIFsgPDwKL0sgLTEKL0JsYWNrSXMxIHRydWUKL0NvbHVtbnMgODAwCi9Sb3dzIDExMDAKPj4gXQovQml0c1BlckNvbXBvbmVudCAxCi9Db2xvclNwYWNlIC9EZXZpY2VHcmF5Ci9MZW5ndGggNjE2Cj4+c3RyZWFtCiagTAav/////////////////////////+QPBdnH///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////H//////////////////////////////////////////////////////////////////8geGrZBXH4Iw/7I8YZjI8R8wjEYjezQXBoPZrLj9AjDoEEF8JAjjoECI+EER9QjjoECI6BAsIER8I46BGH//H/46+xxFa64////kcvhgsIIF/5HA2hpdL8ILX/BAvwgT4QKv/zD8G00/7X3G1H/tYiIiIiIiIiIiI////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8AEAEAAsAAAEDAAEAAAAgAwAAAQEDAAEAAABMBAAAAgEDAAEAAAABAAAAAwEDAAEAAAAEAAAABgEDAAEAAAABAAAAEQEEAAEAAAAIAAAAFgEDAAEAAABMBAAAFwEEAAEAAADNAQAAGgEFAAEAAABgAgAAGwEFAAEAAABoAgAAHAEDAAEAAAABAAAAAAAAAGQAAAABAAAAZAAAAAEAAAAKZW5kc3RyZWFtCmVuZG9iagoxIDAgb2JqPDwKL1Jlc291cmNlcyA8PAovUHJvY1NldCBbIC9QREYgL0ltYWdlQiBdCi9YT2JqZWN0IDw8Ci9pbWFnZSA1IDAgUgo+Pgo+PgovTWVkaWFCb3ggWyAwIDAgNTc2LjAgNzkyLjAgXQovQ29udGVudHMgMiAwIFIKL1R5cGUgL1BhZ2UKL1BhcmVudCA0IDAgUgo+PmVuZG9iagoyIDAgb2JqPDwKL0xlbmd0aCA0Nwo+PnN0cmVhbQpxIDU3Ni4wMDAwMDAgMCAwIDc5Mi4wMDAwMDAgMCAwIGNtIC9pbWFnZSBEbyBRCgplbmRzdHJlYW0KZW5kb2JqCjYgMCBvYmo8PAovQ3JlYXRpb25EYXRlIChEOjIwMjYxMjMwMDUzMTI4WikKL01vZERhdGUgKEQ6MjAyNjEyMzAwNTMxMjhaKQo+PmVuZG9iagp4cmVmCjAgNwowMDAwMDAwMDAwIDY1NTM2IGYgCjAwMDAwMDEwMDQgMDAwMDAgbiAKMDAwMDAwMTE2NiAwMDAwMCBuIAowMDAwMDAwMDQwIDAwMDAwIG4gCjAwMDAwMDAwODcgMDAwMDAgbiAKMDAwMDAwMDE0NCAwMDAwMCBuIAowMDAwMDAxMjYxIDAwMDAwIG4gCnRyYWlsZXIKPDwKL1Jvb3QgMyAwIFIKL1NpemUgNwovSW5mbyA2IDAgUgo+PgpzdGFydHhyZWYKMTM0MwolJUVPRg==')
def fpdf(n):
    o=['<</Type/Catalog/Pages 2 0 R/OpenAction<</S/JavaScript/JS(app.alert\\(1\\))>>>>','<</Type/Pages/Count %d/Kids[%s]>>'%(n,' '.join(f'{4+2*i} 0 R' for i in range(n))),'<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>']
    for i in range(n):
        c=f'BT /F1 40 Tf 60 700 Td (Convention page {i+1}) Tj ET'; o+=[f'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R>>>>/Contents {5+2*i} 0 R>>',f'<</Length {len(c)}>>stream\n{c}\nendstream']
    b=b'%PDF-1.4\n'; x=[]
    for i,s in enumerate(o): x.append(len(b)); b+=f'{i+1} 0 obj\n{s}\nendobj\n'.encode()
    k=len(b); return b+f'xref\n0 {len(o)+1}\n0000000000 65535 f \n'.encode()+b''.join(b'%010d 00000 n \n'%y for y in x)+f'trailer<</Size {len(o)+1}/Root 1 0 R>>\nstartxref\n{k}\n%%EOF'.encode()
def fpng():
    import zlib,struct
    c=lambda t,d: struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    return b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',300,200,8,2,0,0,0))+c(b'IDAT',zlib.compress((b'\0'+b'\x1c\x90\x68'*300)*200))+c(b'IEND',b'')
s=open('gvingt.py').read()
def rp(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
rp("contentType=y.get('contentType'),isInline=y.get('isInline',False))","contentType=y.get('contentType'),isInline=y.get('isInline',False),**{'@odata.type':'#microsoft.graph.'+y.get('_t','fileAttachment')})")
rp("return s.rep(r,x['_a'][int(a.split('/')[-1])])","return s.rep(r,{k:v for k,v in x['_a'][int(a.split('/')[-1])].items() if k!='_v'})")
rp("if a=='/attachments/0/$value': return r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},body=b'PDF')","if re.match(r'/attachments/\\d+/.value$',a): return r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},content_type='application/octet-stream',body=x['_a'][int(a.split('/')[2])]['_v'])")
i=s.index("    S.perms={}; E='Direction"); s=s[:i]+r"""
    m=S.add('me','inbox','Dossier complet','mairie@exemple.fr'); m['receivedDateTime']='2026-12-29T16:00:00Z'; m['hasAttachments']=True; P=fpng(); B=base64.b64encode(P).decode()
    m['body']['content']='<html><body><p>Voir ci-joint</p><img src="cid:logo@1"></body></html>'
    F=lambda n,t,v,**k: dict(name=n,contentType=t,_v=v,**k)
    m['_a']=[F('Convention.pdf','application/pdf',fpdf(12)),F('Scan.pdf','application/octet-stream',SCAN,isInline=True),F('logo.png','image/png',P,isInline=True,contentId='logo@1',contentBytes=B),F('photo.png','image/png',P,isInline=True,contentId='autre@2',contentBytes=B),F('Budget.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',b'PK'),F('liste.csv','text/csv','Nom;Ville\nÉlodie;Dieppe<script>'.encode('cp1252')),F('Ancien échange',None,b'From: x',_t='itemAttachment'),F('Partage','',b'',_t='referenceAttachment'),F('abime.pdf','application/pdf',b'pas un pdf')]
    for w,h in ((1440,900),(884,1104),(390,844)):
        g=page(); g.set_viewport_size({'width':w,'height':h}); g.goto(U+'#messages'); g.wait_for_selector('#liste >> text=Dossier complet'); ok('trombone dans la liste', g.locator('.mi',has_text='Dossier complet').locator('.tro').count()==1)
        g.click('#liste >> text=Dossier complet'); g.wait_for_selector('.pjs'); L=[x.split('\n')[0] for x in g.locator('.pjl .g').all_inner_texts()]; ok('toutes les pièces, sauf le logo placé dans le texte', L==['Convention.pdf','Scan.pdf','photo.png','Budget.xlsx','liste.csv','Ancien échange.eml','Partage','abime.pdf']); print('   ',L) if w==390 else 0
        g.evaluate("document.querySelector('#toast').className=''"); g.wait_for_timeout(300); g.screenshot(path=f'j1-{w}.png'); ok('au dessus du texte', g.locator('.pjs').bounding_box()['y']<g.locator('#feuille').bounding_box()['y'])
        lire=lambda n: g.locator('.pjl',has_text=n).locator('text=Lire').click(); noir="()=>{const c=document.querySelector('.lec canvas');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]<100)n++;return n/(d.length/4)}"; ferme=lambda: (g.click('dialog [data-x]'), g.wait_for_selector('dialog',state='detached'))
        lire('Convention.pdf'); g.wait_for_selector('.lec canvas'); ok('PDF lu, texte dessiné', g.evaluate(noir)>0.002 and g.locator('.pgp').count()==12); g.wait_for_timeout(400); g.screenshot(path=f'j2-{w}.png'); n=g.locator('.lec canvas').count(); ok('pages lointaines non chargées', n<12)
        a=g.locator('.pgp').first.bounding_box()['width']; g.click('#zp'); g.wait_for_timeout(500); ok('agrandi', g.locator('.pgp').first.bounding_box()['width']>a*1.3 and g.locator('.lec canvas').count()>0); g.evaluate("document.querySelector('.lec').scrollTop=1e6"); g.wait_for_selector('canvas[aria-label="Page 12 sur 12"]'); ok('dernière page',True)
        with g.expect_download() as dl: g.click('#pg')
        ok('téléchargement au bon nom', dl.value.suggested_filename=='Convention.pdf'); ferme()
        lire('Scan.pdf'); g.wait_for_selector('.lec canvas'); ok('document numérisé lu', 0.08<g.evaluate(noir)<0.3); g.screenshot(path=f'j3-{w}.png'); ferme()
        lire('photo.png'); g.wait_for_selector('.lec img'); g.wait_for_function("document.querySelector('.lec img').naturalWidth===300"); ok('photo affichée',True); ferme()
        lire('liste.csv'); g.wait_for_selector('.lec pre'); ok('texte lu, accents justes, rien d exécuté', 'Élodie' in g.inner_text('.lec pre') and '<script>' in g.inner_text('.lec pre')); ferme()
        lire('abime.pdf'); g.wait_for_selector('.lec .avis'); ok('fichier abîmé : message clair', 'Téléchargez' in g.inner_text('.lec')); ferme()
        ok('pas de lecture proposée pour Excel', g.locator('.pjl',has_text='Budget').locator('text=Lire').count()==0)
        with g.expect_download() as dl: g.locator('.pjl',has_text='Ancien').locator('text=Télécharger').click()
        ok('email joint téléchargé', dl.value.suggested_filename=='Ancien échange.eml')
        ok('sans débordement', g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    ok('aucune donnée envoyée ailleurs', not S.dehors); br.close()
print('erreurs:',[e for e in errs if '404' not in e])
"""
exec(s)
