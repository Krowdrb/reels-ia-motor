"""Música, efectos y voz de la película -> out/mix.wav. Todo cuelga de los tiempos de timeline.json."""
import sys,os,json,numpy as np,soundfile as sf,soxr
HERE=os.path.dirname(os.path.abspath(__file__));LIB=os.environ.get('LIB') or os.path.dirname(os.path.dirname(HERE));sys.path.insert(0,LIB)
from core.audio import sampler as S
from core.audio.sfx import SR,add,bp,lp,hp,noise,brown,norm,t_,env_exp,whoosh,creak,thump,limit
from scipy.ndimage import uniform_filter1d as U,maximum_filter1d as MX
T=json.load(open(os.path.join(HERE,'timeline.json'),encoding='utf-8'));L=T['L'];DUR=T['DUR'];N=int(DUR*SR);tt=np.arange(N)/SR;S.seed(9);rng=np.random.default_rng(8);db=lambda x:10**(x/20)
E=lambda i:L[i]['at']+L[i]['dur'];F=lambda i,f:L[i]['at']+L[i]['dur']*f
env=lambda p:np.interp(tt,*zip(*p));rms=lambda x:np.sqrt(np.mean(x**2)+1e-12);ev=[]
def n(t,i,p,d,v,pan=0.,**k):
    if t<DUR-.05:ev.append(dict(t=max(0,t),inst=i,pitch=p,dur=max(.05,d),vel=v,pan=pan,**k))
PAN=dict(contrabass=0,cellos=-.2,violas=.12,violins=.28,horn=-.1,flute=.2,oboe=.15,clarinet=-.15)
def pad(a,b,ch,at=.5,re=.6):
    for i,p,v in ch:n(a,i,p,b-a,v,PAN.get(i,0),attack=at,release=re)
def mel(i,a,b,notes,v=.4,at=.07,re=.45):      # notas = [(nota, peso)]: la frase se reparte entre a y b
    w=sum(x[1] for x in notes);t=a
    for p,d in notes:
        d=d/w*(b-a)
        if p:n(t,i,p,d*1.02,v,PAN.get(i,.1),attack=at,release=re)
        t+=d
def arp(i,a,b,ps,st,v=.34,d=1.6):
    for j,t in enumerate(np.arange(a,b-.05,st)):n(t,i,ps[j%len(ps)],d,v*(1 if j%len(ps)==0 else .82),.25*np.sin(j*.9))
def roll(a,ps,st=.055,v=.42,d=2.6):
    for j,p in enumerate(ps):n(a+j*st,'harp',p,d,v,-.3+j*.6/len(ps))
fit=lambda x:np.pad(x,((0,max(0,N-len(x))),(0,0)))[:N];fx=np.zeros((N,2))
def bed(x,p,g,pan=0.):x=x[:N];add(fx,x*env(p)*db(g)/rms(x),0,1,pan)
def fxa(x,t,g,pan=0.):
    if 0<=t<DUR-.05:add(fx,norm(x),t,db(g),pan)
def steps(a,b,st,g,f=210,pan=.1):             # pasitos de Clawd
    for k,t in enumerate(np.arange(a,b,st)):d=.06;fxa(np.sin(2*np.pi*(f+30*(k%2))*t_(d))*env_exp(d,.012),t,g,pan)
def foot(a,b,st,g,pan=-.1):                   # pasos en tierra
    for k,t in enumerate(np.arange(a,b,st)):d=.13;fxa(bp(noise(d),180,1500)*env_exp(d,.03),t,g-(k%2)*2,pan)
def cric(a,b,g):                              # grillos
    x=np.zeros(N)
    for f,r,s in((4200,.62,0),(3700,.87,.3)):x+=np.sin(2*np.pi*f*tt)*(np.sin(2*np.pi*28*tt)>0)*((tt/r+s)%1<.32)*.6
    bed(x+1e-6,[(0,0),(max(.001,a),0),(a+.3,1),(b-.3,1),(b,0),(DUR+.01,0)] if a>.01 else [(0,1),(b-.3,1),(b,0),(DUR+.01,0)],g,.3)
def fire(a,b,g):                              # crepitar
    for t in np.arange(a,b,.09):
        if rng.random()<.6:d=.03;fxa(bp(noise(d),900,6000)*env_exp(d,.006),t+rng.random()*.05,g-rng.random()*8,rng.uniform(-.3,.3))
def baa(tc,g,p,f0):
    d=.62;x=t_(d);f=f0*(1+.03*np.sin(2*np.pi*11*x)-.08*x/d);ph=2*np.pi*np.cumsum(f)/SR;y=sum(np.sin(ph*h)/h**.7 for h in range(1,14));fxa(bp(y,450,2600)*(.6+.4*np.sin(2*np.pi*11*x))*np.sin(np.pi*x/d)**.6,tc,g,p)
def shimmer(a,b,g,k=40,lo=2200,hi=5200):      # brillo de luz
    for i in range(k):
        d=.5;x=t_(d);fxa(np.sin(2*np.pi*rng.uniform(lo,hi)*x)*np.exp(-x/.12)*(1-np.exp(-x/.004)),a+rng.random()*(b-a),g-rng.random()*6,rng.uniform(-.8,.8))
wind=lambda:bp(noise(DUR+1),180,900)[:N]*(.6+.4*np.sin(2*np.pi*tt/3.1+1))
SIL=[]                                        # silencios reales: (inicio, fin)
# ---------- música y efectos: los magos ----------
C=[0,E('l1')+.2,E('l2')+.22,E('l3')+.22,E('l4')+.42,E('l5')+.25,E('l6')+.28,E('l7')+.30,DUR]
SIL=[(E('l4')+.10,F('l5',0)-.06)]
def tamb(a,b,st,g):                            # tambor suave al paso de los camellos
    for j,t in enumerate(np.arange(a,b-.05,st)):
        if j%4 in(0,2,3):d=.24;fxa(np.sin(2*np.pi*np.cumsum((84 if j%4==0 else 118)+60*np.exp(-t_(d)/.02))/SR)*env_exp(d,.06),t,g-(j%4!=0)*4,-.12)
def cas(a,b,st,g):                             # cascabeles
    for j,t in enumerate(np.arange(a,b-.05,st)):d=.16;x=t_(d);fxa(sum(np.sin(2*np.pi*f*x) for f in(3400,4270,5350))*env_exp(d,.035),t,g-(j%2)*4,.3*(-1)**j)
Q=.32
# 1 la caravana: re menor
pad(0,C[1]+.05,[('contrabass','D2',.40),('cellos','A2',.36),('violas','F3',.30)],.05,.5);roll(0,['D3','A3','D4','F4','A4'],.06,.46);arp('harp',.5,C[1]-.05,['D3','A3','D4','A3','E4','A3','F4','A3'],Q/2,.30,.9);mel('oboe',.6,C[1],[('A4',1),('A#4',.5),('C#5',.5),('D5',1.3),('C#5',.5),('A#4',.5),('A4',1.4)],.40)
# 2 de Oriente
pad(C[1],C[2]+.05,[('contrabass','G2',.38),('cellos','D3',.36),('violas','A#3',.32),('violins','D4',.26)],.1,.35);arp('violins_pizz',C[1],C[2]-.05,['G3','D4','A#3','D4','G4','D4'],Q/2,.40,.3);mel('flute',C[1]+.1,C[2],[('D5',1),('F5',.7),('E5',.5),('D5',.8),('A#4',1),('C5',.6),('D5',1.8)],.42)
n(F('l2',.80),'celesta','A5',1.6,.42);n(F('l2',.90),'celesta','D6',1.8,.40)
# 3 Jerusalén
pad(C[2],C[3]+.05,[('contrabass','A1',.40),('cellos','E3',.36),('violas','C#4',.34),('horn','A3',.32)],.1,.3);mel('clarinet',C[2]+.1,C[3],[('E4',1),('F4',.6),('G4',.6),('A4',1.2),('G4',.6),('F4',.6),('E4',1.4)],.40)
# 4 la estrella se mueve y se detiene
tE=F('l4',.78);pad(C[3],tE,[('cellos','D3',.32),('violas','A3',.30),('violins','F4',.26)],.3,.4);arp('harp',C[3]+.05,tE,['D4','A4','F4','A4','D5','A4','F5','A4'],.15,.32,1.2);mel('violins',C[3]+.1,tE,[('A4',1),('C5',1),('D5',1),('E5',1),('F5',1.4)],.32)
n(tE,'timpani','D2',1.8,.44);pad(tE,E('l4')+.15,[('contrabass','D2',.40),('cellos','A2',.38),('violas','F#4',.36),('violins','A5',.30)],.12,.15);n(tE,'celesta','D6',1.4,.44);n(tE+.12,'celesta','F#6',1.2,.38)
# 5 el niño: re mayor, íntimo
pad(C[4]+.1,C[5]+.1,[('cellos','D3',.32),('violas','A3',.30),('violins','F#4',.26)],.4,.5);arp('harp',C[4]+.15,C[5],['D3','A3','F#4','A3'],.26,.30,1.4);mel('celesta',C[4]+.25,C[5],[('A5',1),('F#5',.7),('G5',.6),('A5',1.2),('D6',1.6)],.34)
# 6 los tres regalos: tres acordes que crecen, clímax
R=[F('l6',.42),F('l6',.60),F('l6',.82)];pad(C[5],R[0]+.1,[('cellos','A2',.32),('violas','E4',.30)],.2,.3)
for j,(ch,top) in enumerate(((['G2','D3','B3','D4'],'B4'),(['A2','E3','C#4','E4'],'C#5'),(['D2','A3','F#4','A4'],'F#5'))):
    b=R[j+1] if j<2 else C[6]+.1
    pad(R[j],b+.05,[('contrabass',ch[0],.40+.06*j),('cellos',ch[1],.40+.05*j),('violas',ch[2],.38+.03*j),('violins',ch[3],.36+.04*j),('violins',top,.32+.06*j)]+([('horn','A3',.44)] if j==2 else []),.05,.3);roll(R[j]-.02,[ch[1],ch[2],ch[3],top,['D5','E5','A5'][j]],.04,.48+.05*j);n(R[j],'timpani',['G2','A2','D2'][j],1.6,.42+.13*j)
# 7 cuántos eran: la melodía vuelve
pad(C[6],F('l7',.55),[('cellos','B2',.32),('violas','F#3',.30),('violins','D4',.24)],.2,.4);mel('flute',C[6]+.1,F('l7',.55),[('F#5',1),('E5',.6),('D5',1),('B4',1.4)],.34)
pad(F('l7',.55),C[7]+.05,[('contrabass','G2',.38),('cellos','D3',.36),('violas','B3',.34),('violins','G4',.30)],.25,.4);mel('violins',F('l7',.55),C[7],[('D5',1),('G5',1.2),('F#5',.7),('E5',1),('D5',1.4)],.36)
# 8 otra vez la duna
pad(C[7],DUR+.2,[('contrabass','A1',.34),('cellos','E3',.32),('violas','C#4',.28)],.15,.5);arp('harp',C[7]+.05,DUR-.05,['A3','E4','C#4','E4','A#3','E4'],Q/2,.30,.9);mel('oboe',C[7]+.15,DUR,[('E5',1),('C#5',.6),('A#4',.6),('A4',1.8)],.36)
DYN=[(0,1.05),(C[1],1),(C[1]+.1,1.1),(C[2],1),(C[3],.9),(tE,1.2),(C[4],.7),(C[5],.85),(R[0],1.0),(R[2],1.36),(C[6]-.1,1.2),(C[6]+.2,.8),(F('l7',.6),1.0),(C[7],.9),(DUR-.2,1.0),(DUR+.01,.8)]
tamb(0,C[2],Q,-25);tamb(C[7],DUR,Q,-26);cas(.1,C[2],Q,-39);cas(C[3],F('l4',.7),.40,-41);cas(C[7],DUR,Q,-40)
foot(C[1],C[2],.36,-29,-.1);foot(C[3],tE,.40,-30);steps(C[4],C[4]+(C[5]-C[4])*.62,.18,-32)
mur=sum(bp(noise(DUR+1),f,f*2.1)[:N]*(.6+.4*np.sin(2*np.pi*tt*r+f)) for f,r in((260,.9),(420,1.3),(700,1.7)));bed(mur+1e-6,[(0,0),(C[2],0),(C[2]+.1,1),(C[3]-.1,1),(C[3]+.05,0),(DUR+.01,0)],-36);fire(C[2],C[3],-36)
bed(wind(),[(0,1),(C[2]-.05,1),(C[2]+.1,.3),(C[3],.8),(C[4],.6),(C[4]+.6,.12),(C[7]-.05,.12),(C[7]+.05,1),(DUR+.01,1)],-36);cric(C[3],C[4],-44)
fxa(creak(.8),R[0]-.12,-27,-.3);q=.5;x=t_(q)
for j in range(9):d=.10;fxa(np.sin(2*np.pi*rng.uniform(3800,6200)*t_(d))*env_exp(d,.02),R[0]+.05+j*.045,-33,-.3)
fxa(np.sin(2*np.pi*2300*t_(.3))*env_exp(.3,.06),R[2]+.02,-30,.2)
shimmer(tE,E('l4')+.1,-30,46);shimmer(C[4]+.2,C[5],-38,20);shimmer(R[0],C[6],-31,60);shimmer(0,C[1],-39,22);shimmer(C[7],DUR,-39,18)
# ---------- mezcla ----------
mu=S.render(ev,dur=DUR+1);mu=fit(S.room(fit(mu),size=.7,mix=.28));mu*=env(DYN)[:,None]
def hush(x,k):
    for a,b in SIL:x*=env([(0,1),(max(.001,a-.10),1),(a+.12,k),(b-.05,k),(b,1),(DUR+.01,1)])[:,None]
    return x
mu=hush(mu,.03);fx=hush(fx,.30);vo=np.zeros(N)
for i in L:
    w,sr=sf.read(os.path.join(HERE,'voices',i+'.wav'),dtype='float32');w=soxr.resample(w,sr,SR);w=w/rms(w[np.abs(w)>.01]);k=int(L[i]['at']*SR);e=min(N,k+len(w));vo[k:e]+=w[:e-k]
act=np.abs(vo)>1e-3;vo*=db(-17)/rms(vo[act]);vs=S.room(np.stack([vo,vo],1),size=.35,mix=.08)[:N]
sp=U(MX(act.astype(float),int(.2*SR)),int(.2*SR));mu*=db(-21)/rms(mu);mu*=db(-6.5*sp)[:,None];fx*=db(-5*sp)[:,None]
for i in L:                                   # la voz siempre queda al menos 9 dB por encima
    a,b=int(L[i]['at']*SR),int(E(i)*SR);r=20*np.log10(rms(vs[a:b])/rms((mu+fx)[a:b]))
    if r<9:
        g=np.ones(N);g[a:b]=db(r-9);g=U(g,int(.18*SR))[:,None];mu*=g;fx*=g
mx=(mu+fx+vs)*env([(0,1),(DUR-.12,1),(DUR,0)])[:,None];mx=np.stack([limit(mx[:,c],.89) for c in(0,1)],1);os.makedirs(os.path.join(HERE,'out'),exist_ok=True);sf.write(os.path.join(HERE,'out','mix.wav'),mx,SR);print('mezcla lista',DUR)
for i in L:
    a,b=int(L[i]['at']*SR),int(E(i)*SR);print(i,'voz-fondo dB',round(20*np.log10(rms(vs[a:b])/rms((mu+fx)[a:b])),1))
