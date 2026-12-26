from playwright.sync_api import sync_playwright
import time,subprocess,signal,os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=tempfile.mkdtemp()
bk=subprocess.Popen(['node',os.path.join(HERE,'local-relays.mjs')]); time.sleep(1.5)
U='http://localhost:9001/'
try:
  with sync_playwright() as p:
    b=p.chromium.launch(); ps=[]
    for vp in [(390,760),(390,760),(1000,720)]:
        g=b.new_context(viewport=dict(width=vp[0],height=vp[1])).new_page(); g.on('pageerror',lambda e:print('ERR',e)); ps.append(g)
    A,B,C=ps
    A.goto(U); A.screenshot(path=OUT+'/h.png'); A.fill('#nick','小满'); A.click('#mk'); A.wait_for_timeout(1200)
    code=A.inner_text('#codeTxt'); print(code,A.url)
    B.goto(A.url); B.wait_for_selector('#sit'); B.fill('#n2','阿哲')
    C.goto(U); C.fill('#nick','阿哲'); C.fill('#jc',code); C.click('#jf button'); C.wait_for_selector('#sit')
    B.click('#sit',no_wait_after=True); C.click('#sit'); A.wait_for_timeout(900); A.click('#bot'); A.wait_for_timeout(400)
    print([g.inner_text('#seats').split() for g in ps]); A.screenshot(path=OUT+'/l.png'); B.click('#start'); B.wait_for_timeout(700)
    n=0;t0=time.time();rel=0
    while time.time()-t0<170 and not A.is_visible('#again'):
        for g in ps:
            if g.is_visible('#hint') and g.is_enabled('#hint'):
                g.click('#hint')
                if g.is_enabled('#ok'): g.click('#ok'); n+=1
        A.wait_for_timeout(120)
        if n>=10 and rel==0: rel=1; A.reload(); A.wait_for_timeout(800); print('host reloaded')
        if n>=16 and rel==1: rel=2; bk.send_signal(signal.SIGUSR1)
        if n>=20 and rel==2: rel=3; B.reload(); B.wait_for_timeout(800); B.screenshot(path=OUT+'/m.png'); print('guest reloaded, one relay down')
    A.wait_for_timeout(600)
    sc=[g.evaluate("[...document.querySelectorAll('.pl b')].map(e=>e.textContent)+''") for g in ps]
    print('moves',n,sc,'screenshots',OUT)
    assert A.is_visible('#again') and rel==3 and len(set(sc))==1, 'devices disagree or game did not finish'
    C.click('#e2'); C.wait_for_timeout(900); print('rematch',[g.inner_text('#msg') for g in ps])
    A.goto('about:blank')
finally: bk.kill()
