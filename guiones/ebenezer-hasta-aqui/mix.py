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
# ---------- música y efectos: Ebenezer ----------
SIL=[(E('l5')+.05,F('l6',0)-.10),(E('l6')+.50,F('l7',0)-.02)]
C=[0,E('l1')+.2,E('l2')+.25,E('l3')+.25,E('l4')+.3,F('l6',0)-.12,E('l6')+.45,E('l7')+.25,E('l8')+.25,E('l9')+.35,DUR];d=lambda i,k:C[i]+(C[i+1]-C[i])*k
def thunder(q):
    x=t_(q);b=lp(noise(q),160)*np.exp(-x/(q*.38))*(.7+.3*np.sin(2*np.pi*3.1*x+1));c=bp(noise(q),300,3200)*np.exp(-x/.09);return norm(norm(b)*1.0+norm(c)*.45)
# 1 la piedra: re mayor, cálido, con pregunta
pad(0,C[1]+.1,[('contrabass','D2',.38),('cellos','A2',.36),('violas','F#3',.32),('violins','D4',.24)],.05,.5);roll(0,['D3','A3','D4','F#4','A4'],.06,.44);arp('harp',.7,C[1]-.1,['D3','A3','F#4','A3','E4','A3'],.31,.34);mel('horn',.8,C[1]-.1,[('A3',1),('D4',1.4),('F#4',1),('E4',.8),('D4',1.6)],.36)
# 2 lejos de Dios: si menor, solo
pad(C[1],C[2]+.1,[('contrabass','B1',.32),('cellos','F#2',.30),('violas','D3',.26)],.3,.4);mel('oboe',C[1]+.2,C[2],[('F#4',1),('D4',.8),('C#4',1),('B3',1.4),('D4',1),('E4',1.4)],.34);arp('harp',C[1]+.3,C[2],['B2','F#3','B3','D4'],.42,.28)
# 3 Mizpa: orar juntos
pad(C[2],C[3]+.05,[('contrabass','G2',.32),('cellos','D3',.32),('violas','B3',.30),('violins','G4',.22)],.25,.4);arp('harp',C[2]+.05,C[3],['G3','B3','D4','G4','D4','B3'],.24,.36);mel('flute',C[2]+.2,C[3],[('D5',1),('B4',1),('A4',.8),('G4',1.8)],.32)
# 4 el ejército: marcha oscura
pad(C[3],C[4]+.1,[('contrabass','E2',.46),('cellos','B2',.40),('violas','G3',.34)],.2,.4)
for j,t in enumerate(np.arange(C[3]+.05,C[4]-.05,.46)):n(t,'timpani','E2' if j%2==0 else 'B1',.7,.34+.03*j);n(t,'contrabass','E2',.22,.42,attack=.02,release=.1)
mel('horn',C[3]+.5,C[4],[('E3',1.2),('G3',.8),('F#3',1),('E3',1.6)],.38)
# 5 el clamor: una sola línea que sube
pad(C[4],E('l5')+.1,[('cellos','E3',.28),('violas','B3',.26)],.4,.3);mel('violins',C[4]+.2,E('l5')+.05,[('G4',1),('A4',1),('B4',1.2),('D5',1),('E5',1.6)],.36,.12)
# 6 el trueno: golpe y acorde enorme
tT=F('l6',.18);n(tT,'timpani','D2',3.0,.85);pad(tT,C[6]+.05,[('contrabass','D2',.58),('cellos','A2',.50),('cellos','D3',.48),('violas','F3',.44),('violins','A4',.42),('violins','D5',.40),('horn','D4',.46)],.05,.4)
# 7 huye: se abre la tonalidad
pad(F('l7',0),C[7]+.1,[('contrabass','G2',.38),('cellos','D3',.36),('violas','B3',.34),('violins','D5',.26)],.15,.4);arp('violins_pizz',F('l7',.1),C[7]-.05,['G4','B4','D5','G5','D5','B4'],.15,.5,.3)
# 8 levantan la piedra: esfuerzo y llegada
tL=F('l8',.56);pad(C[7],tL,[('cellos','A2',.38),('violas','E3',.34),('violins','C#4',.26)],.15,.3);arp('cellos',C[7]+.05,tL,['A2','C#3','E3','A3'],.22,.36,.25);n(tL,'timpani','D2',1.6,.55);roll(tL,['D3','A3','D4','F#4','A4','D5'],.05,.48);pad(tL,C[8]+.1,[('contrabass','D2',.42),('cellos','A2',.40),('violas','F#3',.36),('violins','A4',.30)],.08,.5)
# 9 hasta aquí nos ayudó Dios: clímax en oro
tS=F('l9',.26);n(tS,'timpani','G2',2.4,.6);pad(tS,C[9]+.2,[('contrabass','G2',.54),('cellos','D3',.50),('cellos','G3',.44),('violas','B3',.44),('violins','D5',.42),('violins','G5',.38),('horn','B3',.44)],.08,.6);roll(tS-.03,['G2','D3','G3','B3','D4','G4','B4','D5'],.045,.52);mel('violins',tS+.15,C[9]+.1,[('B4',1),('D5',1.2),('F#5',1),('G5',1.8)],.42)
# 10 vuelve al comienzo
pad(C[9],DUR+.2,[('cellos','A2',.30),('violas','E3',.28),('violins','C#4',.22)],.3,.5);arp('harp',C[9]+.1,DUR-.2,['A2','E3','C#4','E3'],.31,.32);mel('flute',C[9]+.3,DUR,[('E5',1),('C#5',1),('A4',2)],.30)
DYN=[(0,1.05),(C[1],1),(C[1]+.2,.75),(C[2],.85),(C[3],.95),(C[4],1.05),(C[4]+.2,.75),(E('l5'),.95),(tT-.05,1),(tT,1.4),(C[6],1.1),(C[7],1),(tL,1.15),(tS-.05,1.05),(tS,1.35),(C[9]-.1,1.25),(C[9]+.2,.8),(DUR-.3,.9),(DUR+.01,.6)]
bed(wind(),[(0,.25),(C[1],.25),(C[1]+.1,1),(C[2],.8),(C[2]+.1,.2),(C[3],.4),(C[3]+.2,1.1),(C[6],1),(C[7],.3),(DUR+.01,.2)],-37)
murm=bp(noise(DUR+1),250,900)[:N]*(.5+.5*np.sin(2*np.pi*tt*2.1)*np.sin(2*np.pi*tt*3.3+1));bed(murm,[(0,.2),(C[1],.2),(C[1]+.1,.6),(C[2]+.2,1.1),(C[3],1),(C[3]+.2,.2),(C[7],.1),(C[7]+.2,.6),(DUR+.01,.3)],-41)
foot(C[3],C[4],.23,-27);fire(C[3]+.6,C[5]-.7,-35)
for j,t in enumerate(np.arange(C[2]+(C[3]-C[2])*.32,C[3]-.1,.11)):q=.09;x=t_(q);fxa(np.sin(2*np.pi*(700+350*rng.random()+900*x)*x)*env_exp(q,.02),t,-34-rng.random()*6,-.15)
fxa(thunder(3.4),tT,-7);fxa(thunder(2.2),tT+.95,-11,-.35);fxa(thunder(3.0),tT+1.75,-12,.3)
rain=hp(noise(DUR+1),1800)[:N];bed(rain,[(0,0),(tT,0),(tT+.4,1),(C[6],.7),(d(6,.8),0),(DUR+.01,0)],-36);foot(C[6]+.1,d(6,.85),.12,-31,.3)
g_=1.2;fxa(lp(noise(g_),420)*np.sin(np.pi*t_(g_)/g_)**.7,F('l8',.10),-24);fxa(thump(1.0,52),tL-.02,-12);steps(tL,tL+.8,.16,-30)
shimmer(0,C[1],-38,30);shimmer(tS,C[9],-32,56);shimmer(C[9],DUR,-37,24)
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
