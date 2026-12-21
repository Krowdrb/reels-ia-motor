"""Música, efectos y voz de la película -> out/mix.wav. Todo cuelga de los tiempos de timeline.json."""
import sys,os,json,numpy as np,soundfile as sf,soxr
HERE=os.path.dirname(os.path.abspath(__file__));LIB=os.environ.get('LIB') or os.path.dirname(os.path.dirname(HERE));sys.path.insert(0,LIB)
from core.audio import sampler as S
from core.audio.sfx import SR,add,bp,lp,hp,noise,brown,norm,t_,env_exp,whoosh,creak,thump,limit
from scipy.ndimage import uniform_filter1d as U,maximum_filter1d as MX
T=json.load(open(os.path.join(HERE,'timeline.json'),encoding='utf-8'));L=T['L'];DUR=T['DUR'];N=int(DUR*SR);tt=np.arange(N)/SR;S.seed(9);rng=np.random.default_rng(8);db=lambda x:10**(x/20)
E=lambda i:L[i]['at']+L[i]['dur'];C=[0,E('l1')+.18,E('l2')+.27,E('l3')+.30,E('l4')+.27,E('l5')+.38,DUR];tA=L['l5']['at']+L['l5']['dur']*.70
env=lambda p:np.interp(tt,*zip(*p));rms=lambda x:np.sqrt(np.mean(x**2)+1e-12);ev=[]
def n(t,i,p,d,v,pan=0.,**k):ev.append(dict(t=t,inst=i,pitch=p,dur=d,vel=v,pan=pan,**k))
P=dict(contrabass=0,cellos=-.2,violas=.12,violins=.28,french_horn=-.1)
def pad(a,b,ch,at=.5,re=.6):
    for i,p,v in ch:n(a,i,p,b-a,v,P[i],attack=at,release=re)
# 1 tormenta (re menor)
pad(0,C[1],[('contrabass','D2',.62),('cellos','D3',.5),('cellos','A2',.48),('violas','F3',.42)],.08,.4)
for j,tc in enumerate(np.arange(.1,C[1]-.15,.29)):n(tc,'cellos',['D3','D3','F3','D3','E3','D3','A3','G3'][j%8],.22,.55,-.2,attack=0.,release=.08)
n(.02,'timpani','D3',2.2,.9);n(2.33,'timpani','D3',2.0,.8)
for j,(p,d) in enumerate([('D4',.9),('F4',.8),('E4',.9),('A4',.9)]):n(.7+j*.9,'french_horn',p,d,.42,-.1,attack=.08,release=.4)
# 2 los días pasan: pulso de arpa y cuerda abierta
pad(C[1],C[2]+.2,[('contrabass','A#1',.42),('cellos','F3',.36),('violas','D4',.32),('violins','A4',.24)],.4,.6)
for j,tc in enumerate(np.arange(C[1]+.05,C[2]-.1,.197)):n(tc,'harp',['A#3','F4','D4','A4','F4','C5'][j%6],1.0,.36,.2*np.sin(j))
# 3 la ventana
pad(C[2],C[3]+.2,[('cellos','G2',.26),('violas','D4',.24),('violins','A#4',.18)],.4,.5)
for j,p in enumerate(['G4','A#4','D5']):n(C[2]+.15+j*.32,'celesta',p,1.4,.3,.1)
for j,p in enumerate(['G4','A4','A#4','D5','F5','G5']):n(C[2]+1.0+j*.13,'harp',p,1.8,.34,-.2+j*.08)
# 4 vuelve la paloma: re mayor, contenida
X=C[3];pad(X,C[4]+.15,[('contrabass','D2',.4),('cellos','A2',.36),('violas','F#3',.34),('violins','D4',.3),('violins','A4',.26)],.12,.5)
for j,p in enumerate(['D4','F#4','A4','D5','F#5']):n(X-.1+j*.06,'harp',p,2.2,.42,-.2+j*.08)
for q,p,d in((.25,'A4',.6),(.9,'D5',.6),(1.5,'F#5',.9)):n(X+q,'flute',p,d,.36,.2,attack=.06)
# 5 la espera, y la puerta
pad(C[4],tA-.02,[('cellos','E3',.24),('violas','A3',.24),('violins','D5',.18)],.35,.12)
for j in range(4):n(C[4]+.15+j*.42,'harp','A3',.8,.24,-.1)
n(tA,'timpani','D3',2.6,.75)
pad(tA,DUR+.3,[('contrabass','D2',.62),('cellos','D3',.52),('cellos','A3',.48),('violas','F#3',.44),('violas','D4',.42),('violins','A4',.44),('violins','D5',.42)],.06,.8)
for j,p in enumerate(['D3','A3','D4','F#4','A4','D5','F#5','A5','D6']):n(tA-.05+j*.05,'harp',p,3.,.52,-.35+j*.08)
# 6 arcoíris: melodía
Y=C[5];Z=max(1,(DUR-Y)/5.25)   # Z estira la melodía si la voz es más larga
for q,p,d in((-.65,'A4',.55),(0,'D5',.75),(.75,'F#5',1.1),(1.9,'E5',.6),(2.55,'D5',.8),(3.4,'A4',1.5)):n(Y+q*(Z if q>0 else 1),'violins',p,d*Z,.42,.25,attack=.06,release=.5)
for q,p,d in((0,'D4',1.4),(1.6,'A4',1.5),(3.2,'F#4',1.6)):n(Y+q*Z,'french_horn',p,d*Z,.42,-.1,attack=.08,release=.6)
for j,p in enumerate(['D4','F#4','A4','D5','F#5','A5','F#5','D5','A4','D5','F#5','A5','D6']):n(Y+.3+j*.33*Z,'harp',p,1.8,.32,.12)
n(DUR-.9,'celesta','D6',.9,.34,.2)
fit=lambda x:np.pad(x,((0,max(0,N-len(x))),(0,0)))[:N]
mu=fit(S.room(fit(S.render(ev,dur=DUR+1)),size=.7,mix=.28))
mu*=env([(0,1),(C[1],1),(C[1]+.3,.8),(C[2],.75),(C[3],.95),(C[4],.85),(tA-.05,.7),(tA,1.2),(DUR-.4,1.1),(DUR,.25)])[:,None]
fx=np.zeros((N,2))
def bed(x,p,g,pan=0.):add(fx,x[:N]*env(p)*db(g)/rms(x),0,1,pan)
st=[(0,1),(C[1]-.02,1),(C[1]+.15,0),(DUR,0)]
for pan in(-.6,.6):bed(bp(noise(DUR+1),900,9000),st,-31,pan);bed(lp(noise(DUR+1),700),st,-31,pan)
bed(bp(noise(DUR+1),220,900)[:N]*(.55+.45*np.sin(2*np.pi*tt/2.7+1)),[(0,1),(C[1],1),(C[1]+.2,.5),(C[2],.25),(C[4],.12),(C[5],.18),(DUR,.1)],-30)
bed(lp(brown(DUR+1),500)[:N]*(.6+.4*np.sin(2*np.pi*tt/2.1)),[(0,1),(C[1],.7),(C[2]-.1,.6),(C[2],.25),(C[3],.4),(C[4],.05),(DUR,.05)],-28)
bed(bp(noise(DUR+1),300,3500)[:N]*(.3+.7*np.sin(np.pi*tt/1.9)**2),[(0,0),(C[1],0),(C[1]+.2,1),(C[2],.5),(C[3],1),(C[4],.6),(C[4]+.2,.25),(DUR,.2)],-39)
def thunder(d):
    m=int(d*SR);q=lp(brown(d+.1),170)[:m];q/=np.abs(q).max();q*=env_exp(d,d*.34)[:m]*(1-np.exp(-t_(d)[:m]/.02))*(.7+.3*np.sin(2*np.pi*3.1*t_(d)[:m])**2)
    for k in range(9):
        a=int((k*.055+rng.random()*.04)*SR);c=bp(noise(.4),180,5200)*env_exp(.4,.05+.05*rng.random());c/=np.abs(c).max();e=min(m,a+len(c));q[a:e]+=c[:e-a]*.75*np.exp(-k*.25)
    return q/np.abs(q).max()
add(fx,thunder(3.0),.0,db(-11),-.1);add(fx,thunder(2.4),2.38,db(-12),.25)
for tc,p in((1.4,-.3),(5.4,.3),(8.5,.2)):add(fx,norm(creak()),tc,db(-32),p)
for c in(C[1],C[3]):add(fx,norm(whoosh(.7)),c-.35,db(-25),0)
def flap(a,b,f,g):
    for tc in np.arange(a,b,1/f):d=.15;add(fx,norm(bp(noise(d),250,2400)*np.sin(np.pi*t_(d)/d)**2),tc,db(g),.2)
flap(C[2]+.75,C[3]-.05,4.2,-27);flap(C[3]+.05,C[3]+1.5,3.3,-30);flap(C[5]+.05,C[5]+1.4,3.3,-33)
def coo(tc,g):d=.5;x=t_(d);f=430+45*np.sin(np.pi*x/d)+9*np.sin(2*np.pi*24*x);add(fx,np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*x/d)**1.3,tc,db(g),.2)
coo(C[2]+.18,-30)
# puerta: crujido, golpe, pasitos; oveja
add(fx,norm(creak()),tA-.05,db(-20),.1);add(fx,norm(thump(1.,62)),tA+.36,db(-13),.1);add(fx,norm(thump(.7,80)),tA+.52,db(-20),.1)
for k in range(6):d=.06;add(fx,norm(np.sin(2*np.pi*(210+30*(k%2))*t_(d))*env_exp(d,.012)),tA+.5+k*.16,db(-25),.05)
def baa(tc,g,p,f0):
    d=.62;x=t_(d);f=f0*(1+.03*np.sin(2*np.pi*11*x)-.08*x/d);ph=2*np.pi*np.cumsum(f)/SR;y=sum(np.sin(ph*h)/h**.7 for h in range(1,14));y=bp(y,450,2600)*(.6+.4*np.sin(2*np.pi*11*x))*np.sin(np.pi*x/d)**.6;add(fx,norm(y),tc,db(g),p)
baa(C[5]+.35+.0,-32,-.5,330);baa(DUR-.81,-33,.5,390)
for i in range(26):
    tc=C[5]+.3+rng.random()*4.4;f=2600+1800*rng.random();d=.09;x=t_(d);add(fx,np.sin(2*np.pi*(f*x+2600*x*x*(1 if i%2 else -1)))*np.sin(np.pi*x/d)**2,tc,db(-42),rng.uniform(-.8,.8))
vo=np.zeros(N)
for i in L:
    w,sr=sf.read(os.path.join(HERE,'voices',i+'.wav'),dtype='float32');w=soxr.resample(w,sr,SR);w=w/rms(w[np.abs(w)>.01]);k=int(L[i]['at']*SR);e=min(N,k+len(w));vo[k:e]+=w[:e-k]
act=np.abs(vo)>1e-3;vo*=db(-17)/rms(vo[act]);vs=S.room(np.stack([vo,vo],1),size=.35,mix=.08)[:N]
sp=U(MX(act.astype(float),int(.2*SR)),int(.2*SR));mu*=db(-21)/rms(mu);dk=env([(0,-2.5),(C[1],-2.5),(C[1]+.2,0),(C[5]-.2,0),(C[5],-4),(DUR,-4)]);mu*=db(-6*sp+dk*sp)[:,None];fx*=db(-5*sp+dk*sp)[:,None]
mx=(mu+fx+vs)*env([(0,1),(DUR-.12,1),(DUR,0)])[:,None];mx=np.stack([limit(mx[:,c],.89) for c in(0,1)],1);os.makedirs(os.path.join(HERE,'out'),exist_ok=True);sf.write(os.path.join(HERE,'out','mix.wav'),mx,SR);print('mezcla lista',DUR)
for i in L:
    a,b=int(L[i]['at']*SR),int(E(i)*SR);print(i,'voz-fondo dB',round(20*np.log10(rms(vs[a:b])/rms((mu+fx)[a:b])),1))
