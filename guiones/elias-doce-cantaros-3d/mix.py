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
# ---------- música y efectos: Elías ----------
C=[0,E('l1')+.2,E('l2')+.22,E('l3')+.45,E('l4')+.25,E('l5')+.35,E('l6')+.42,E('l7')+.25,E('l8')+.3,DUR]
tN=F('l3',.63);SIL=[(E('l3')+.02,F('l4',0)-.10),(E('l6')+.08,F('l7',0)+.03)]
def agua(a,b,g,pan=0.):                        # agua que cae
    q=b-a;x=bp(noise(q+.02),700,5200)[:int(q*SR)]*np.clip(np.minimum(t_(q)/.12,(q-t_(q))/.3),0,1)[:int(q*SR)];fxa(x,a,g,pan)
def gota(a,b,g,n=14):
    for i in range(n):q=.09;x=t_(q);fxa(np.sin(2*np.pi*(600+500*rng.random()+1100*x)*x)*env_exp(q,.02),a+rng.random()*(b-a),g-rng.random()*7,rng.uniform(-.5,.5))
# 1 el altar mojado: mi menor, solemne
pad(0,C[1]+.05,[('contrabass','E2',.42),('cellos','B2',.38),('violas','G3',.34),('violins','E4',.22)],.05,.4);roll(0,['E3','B3','E4','G4','B4'],.05,.48);arp('harp',.45,C[1]-.05,['E3','B3','G4','B3','F#4','B3'],.24,.32,1.);mel('horn',.6,C[1],[('B3',1),('E4',1.3),('G4',.8),('F#4',1),('D#4',1.6)],.40)
# 2 uno contra 450: tambores y masa
pad(C[1],C[2]+.05,[('contrabass','C2',.46),('cellos','G2',.42),('violas','E3',.34),('horn','C3',.36)],.1,.3)
for j,t in enumerate(np.arange(C[1]+.02,C[2]-.05,.44)):n(t,'timpani','C2' if j%2==0 else 'G2',.6,.34+.035*j)
mel('oboe',C[1]+.3,C[2],[('E4',1),('G4',.8),('F#4',1),('E4',1.6)],.36)
# 3 claman todo el día... y nada
arp('violins_pizz',C[2]+.02,tN,['E4','F4','G#4','B4','G#4','F4'],.13,.42,.25);arp('cellos',C[2]+.02,tN,['E2','E3'],.26,.42,.2);pad(C[2],tN,[('contrabass','E2',.42),('violas','G#3',.34),('violins','D5',.24)],.2,.08)
for t in np.arange(C[2]+.05,tN,.39):n(t,'timpani','E2',.4,.40)
n(tN+.05,'cellos','E2',1.4,.24,attack=.3,release=.4)
# 4 doce piedras: una nota por piedra
T0=F('l4',.10);dp=L['l4']['dur']*.047
for j in range(12):n(T0+j*dp+.2,'harp',['G2','D3','G3','A3','B3','D4','E4','G4','A4','B4','D5','G5'][j],1.0,.38+.012*j);fxa(thump(.35,90+4*j),T0+j*dp+.2,-19)
pad(C[3]+.05,C[4]+.05,[('contrabass','G2',.36),('cellos','D3',.36),('violas','B3',.32),('violins','D4',.24)],.3,.35);mel('clarinet',F('l4',.55),C[4],[('B4',1),('A4',.8),('G4',1.4)],.32)
# 5 cuatro, y otra vez, y otra vez
G=[F('l5',.02),F('l5',.33),F('l5',.52)]
for j,(b,d_,tp) in enumerate(((['A2','E3','C4'],'A4',0),(['B2','F#3','D4'],'B4',0),(['C3','G3','E4'],'E5',0))):
    e=G[j+1] if j<2 else F('l5',.70);pad(G[j],e+.05,[('contrabass',['A1','B1','C2'][j],.42+.04*j),('cellos',b[1],.40+.04*j),('violas',b[2],.36+.04*j),('violins',d_,.28+.05*j)],.04,.2);n(G[j],'timpani',['A2','B2','C2'][j],.9,.50+.08*j);roll(G[j],b+[d_],.03,.46+.04*j)
pad(F('l5',.70),E('l5')+.25,[('contrabass','D2',.40),('cellos','A2',.38),('violas','F#3',.34),('violins','A4',.28)],.1,.35);arp('celesta',F('l5',.72),C[5],['D5','A5','F#5','A5'],.16,.30,.8)
# 6 la oración: una sola línea
pad(C[5],E('l6')+.12,[('cellos','E3',.24),('violas','B3',.24)],.4,.2);mel('violins',C[5]+.1,E('l6')+.1,[('G4',1),('B4',1.2),('E5',1.8)],.32,.12)
# 7 cae el fuego: mi mayor
tF=F('l7',.02);n(tF,'timpani','E2',3.0,.90);pad(tF,F('l7',.52),[('contrabass','E2',.58),('cellos','B2',.52),('cellos','E3',.48),('violas','G#3',.46),('violins','B4',.44),('violins','E5',.42),('horn','E4',.50)],.03,.3);roll(tF,['E2','B2','E3','G#3','B3','E4','G#4','B4','E5'],.03,.56)
pad(F('l7',.52),C[7]+.05,[('contrabass','A2',.52),('cellos','E3',.48),('violas','C#4',.44),('violins','A4',.42),('violins','E5',.38),('horn','C#4',.44)],.08,.35);n(F('l7',.52),'timpani','A2',1.6,.62);mel('violins',tF+.4,C[7],[('G#4',1),('B4',1),('E5',1.4),('F#5',.8),('E5',1.6)],.46)
# 8 todos lo supieron: ancho y sereno
pad(C[7],C[8]+.05,[('contrabass','B1',.46),('cellos','F#3',.42),('violas','D#4',.40),('violins','B4',.36),('horn','F#3',.38)],.12,.4);mel('flute',C[7]+.1,C[8],[('F#5',1),('E5',.7),('D#5',.9),('B4',1.2),('F#5',1.6)],.40);arp('harp',C[7]+.05,C[8],['B3','F#4','B4','D#5','B4','F#4'],.19,.36,1.1)
# 9 otra vez el agua
pad(C[8],DUR+.2,[('contrabass','B1',.34),('cellos','F#2',.32),('violas','D#4',.28)],.2,.5);arp('harp',C[8]+.1,DUR-.1,['B3','F#4','D#4','F#4'],.24,.30,1.);mel('horn',C[8]+.15,DUR,[('F#4',1),('E4',.8),('D#4',1.8)],.32)
DYN=[(0,1.05),(C[1],1),(C[2]-.1,1.15),(C[2],1.1),(tN,1.2),(tN+.15,.6),(C[3],.8),(C[4],1),(G[2],1.2),(C[5],.9),(C[5]+.1,.7),(tF-.05,.9),(tF,1.42),(C[7],1.25),(C[8]-.1,1.05),(C[8]+.1,.85),(DUR-.2,.95),(DUR+.01,.75)]
agua(0,C[1],-33,.1);agua(C[8],DUR,-33,.1);gota(0,C[1],-34);gota(C[8],DUR,-34,8)
for j,d_ in enumerate((.27,.17,.20)):agua(G[j]+.08,G[j]+L['l5']['dur']*d_+.25,-22,[-.2,.2,0][j]);gota(G[j],G[j]+.9,-28,12)
agua(F('l5',.70),C[5],-31);gota(F('l5',.7),C[6],-33,20)
murm=bp(noise(DUR+1),220,1000)[:N]*(.5+.5*np.sin(2*np.pi*tt*2.1)*np.sin(2*np.pi*tt*3.3+1));bed(murm+1e-6,[(0,.2),(C[1],.3),(C[1]+.2,.9),(C[2],1.3),(tN-.05,1.6),(tN+.05,.0),(C[3]+.2,.1),(tF,.1),(tF+.25,1.2),(C[7],.6),(C[8],.2),(DUR+.01,.2)],-32)
bed(wind(),[(0,.4),(C[1],.6),(tN,.5),(tN+.2,1.6),(C[3],1.0),(C[4],.5),(C[5],.5),(C[5]+.3,1.4),(tF,.8),(tF+.1,.2),(DUR+.01,.4)],-35)
q=1.0;fxa(lp(noise(q),900)*np.linspace(0,1,int(q*SR))**3,tF-1.0,-20);q=3.0;x=t_(q);fxa(norm(lp(noise(q),170)*np.exp(-x/1.0))+.5*norm(bp(noise(q),300,2800)*np.exp(-x/.25)),tF,-7);fxa(thump(1.2,45),tF,-9)
br=lp(noise(DUR+1),300)[:N]*(.8+.2*np.sin(2*np.pi*tt*.7));bed(br,[(0,0),(tF-.01,0),(tF+.05,1.3),(F('l7',.6),1),(C[7],.6),(C[7]+.1,.25),(C[8]-.02,.2),(C[8]+.03,0),(DUR+.01,0)],-26);fire(tF,C[7],-24);fire(C[7],C[8],-32)
q=1.4;fxa(hp(noise(q),3500)*np.sin(np.pi*t_(q)/q)**1.2,F('l7',.74),-24,.1);foot(F('l7',.36),F('l7',.52),.07,-26,.2)
fxa(creak(.5),F('l5',.05),-34,.2);shimmer(tF,C[7],-34,50);shimmer(C[7],C[8],-35,40)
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
