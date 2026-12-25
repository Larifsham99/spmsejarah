from lib import *
mula()
pt=bahan('konkrit','#d9d3c6',.55,0,.15,2,.08); kbl=bahan('kabel','#f1e8d5',.35,.3,0,1,0,'#ffcf95',.35); gl=bahan('gl','#22333a',.4,.3,0,1,0); lm=bahan('lm','#ffd9a0',.5,0,0,1,0,'#ffb765',9)
Z=7.5; W=5.2
# dek melintasi tasik (sepanjang x)
kotak(-120,120,-W,W,Z-.9,Z,pt,.1); kotak(-120,120,-W+1.4,W-1.4,Z-1.7,Z-.9,gl)
for y in(-W,W-.12): kotak(-120,120,y,y+.12,Z,Z+.75,pt); kotak(-120,120,y-.03,y-.01,Z-.38,Z-.30,lm)
# tiang condong ke hadapan, bentuk Y terbalik
A=Vector((0,0,Z)); T=Vector((15.5,0,Z+39)); J=A.lerp(T,.42)
def bilah(a,b,w0,w1,d0,d1,m):
    d=(b-a).normalized(); u=Vector((0,1,0)); n=d.cross(u).normalized(); v=[]
    for p,w,t in((a,w0,d0),(b,w1,d1)):
        for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1)): v.append(tuple(p+u*sx*w+n*sy*t))
    o=jaring('bl',v,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],m); q=o.modifiers.new('b','BEVEL'); q.width=.12; q.segments=2; return o
for s in(-1,1): bilah(Vector((-1.5,s*(W+1.0),Z-9)),J+Vector((0,s*.55,0)),.75,.6,1.5,1.35,pt)
bilah(J-(T-A).normalized()*1.2,T,1.15,.7,1.35,.8,pt)
for i in range(15):
    t=.50+.48*i/14; p=A.lerp(T,t); 
    x=22+i*4.6
    for s in(-1,1): tiub([p+Vector((0,s*.5,0)),(x,s*(W-.25),Z+.1)],.075,kbl,n=1)
    xb=-16-i*2.5
    for s in(-1,1): tiub([p+Vector((0,s*.5,0)),(xb,s*(W-.25),Z+.1)],.075,kbl,n=1)
for x in(-62,-16,80): 
    for s in(-1,1): larik([(1.5,-1),(1.1,Z-1.2),(1.7,Z-.9)],pt,24,di=(x,s*2.7,0))
larik([(6,-1),(6,.5),(5.4,1.0),(0,1.0)],pt,48,ey=1.6,di=(-1.5,0,0))
for x in range(-110,111,9):
    for y in(-W+.3,W-.3): tiub([(x,y,Z),(x,y,Z+4.4),(x,y*.75,Z+4.7)],.06,gl); larik([(0,-.12),(.2,-.06),(0,.06)],lm,12,di=(x,y*.75,Z+4.65))
air((0,0,0),(700,500),'#05191f',.07,(.35,1.0,1),.04)
hj=bahan('hj','#0c1a1b',.95,0,0,1,.3); bg=bahan('bg','#2a3438',.7,0,0,1,.1); tg=bahan('tg','#ffca7a',.5,0,0,1,0,'#ffa550',3)
kotak(-500,500,170,175,0,2,hj)
for i in range(70): rimbun(-230+i*6.6,186+random.uniform(-9,9),2,random.uniform(6,11),hj,seed=i,rz=.8,kasar=.22)
for i in range(17):
    x=-170+i*21+random.uniform(-5,5); w=random.uniform(6,9); h=random.uniform(12,27); y=205; kotak(x-w,x+w,y,y+10,0,h,bg)
    for a in range(int(w*2/2.2)):
        for b in range(int(h/3)):
            if random.random()<.5: kotak(x-w+1+a*2.2,x-w+2+a*2.2,y-.2,y,2+b*3,3.4+b*3,tg)
for s in(-1,1): lampu('SPOT',(-6,s*9-6,Z+1),(9,0,Z+24),42000,'#ffcf95',.6,spot_size=.95,spot_blend=1)
lampu('SPOT',(-14,-26,2),(0,0,Z),24000,'#ffb777',1,spot_size=1.3,spot_blend=1); lampu('AREA',(-30,-70,40),(0,0,15),16000,'#8dbbd6',30)
langit([(0,'#f2a46c'),(.05,'#c97a62'),(.13,'#79606e'),(.26,'#33536a'),(.5,'#123a4c'),(.9,'#08222e')],.75,(.5,1,.03),'#ffab5c',.4,.7,'#33343f')
kabus(165,-400,400,0,16,'#c98560',.4,.4)
siap('t5-b04',(-31,-62,4.2),(3.5,0,20),29,ev=.3,shift=.03)
