# Google de mentira solo para pruebas locales
import json,time,base64,urllib.parse as U
from http.server import *
from cryptography.hazmat.primitives.asymmetric import rsa,padding
from cryptography.hazmat.primitives import hashes
K=rsa.generate_private_key(65537,2048);MALA=rsa.generate_private_key(65537,2048);b=lambda x:base64.urlsafe_b64encode(x).rstrip(b'=').decode();n=K.public_key().public_numbers()
class H(BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        u=U.urlparse(s.path);q=dict(U.parse_qsl(u.query))
        if u.path=='/certs':o,t=json.dumps({'keys':[{'kid':'1','kty':'RSA','n':b(n.n.to_bytes(256,'big')),'e':'AQAB'}]}),'application/json'
        elif u.path=='/quien':H.q=q;o,t='ok','text/plain'
        else:
            w=getattr(H,'q',{});c=dict(iss='https://accounts.google.com',aud=q['client_id'],exp=int(time.time())+600,nonce=q['nonce'],sub=w.get('sub','1'),email=w.get('email','a@x.cl'),email_verified=True,name=w.get('name','Ana <b>Luz</b>'),picture='https://lh3.googleusercontent.com/x')
            m=w.get('mal','');c.update({'aud':{'aud':'otro'},'exp':{'exp':1},'nonce':{'nonce':'z'},'iss':{'iss':'https://malo.com'},'ver':{'email_verified':False}}.get(m,{}))
            h=b(json.dumps({'alg':'RS256','kid':'1'}).encode())+'.'+b(json.dumps(c).encode());j=h+'.'+b((MALA if m=='firma' else K).sign(h.encode(),padding.PKCS1v15(),hashes.SHA256()))
            st='x' if m=='state' else q['state'];o,t=f'<form method=post action="{q["redirect_uri"]}"><input name=state value="{st}"><input name=id_token value="{j}"></form><script>document.forms[0].submit()</script>','text/html'
        s.send_response(200);s.send_header('Content-Type',t);s.end_headers();s.wfile.write(o.encode())
ThreadingHTTPServer(('0.0.0.0',9999),H).serve_forever()
