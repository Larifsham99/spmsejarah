from lib import *
import os; mula()
bata=bahan('bata','#8a4028',.85,0,.3,5,.25); putih=bahan('putih','#d8c9b0',.7,0,.25,6,.08); tembaga=bahan('tembaga','#7a5a34',.32,.85,.25,3,.35); gelap=bahan('dalam','#120d0c',.9,0,0,1,0); muka=bahan('muka','#fff1d0',.5,0,0,1,0,'#ffe3ab',2.6); hitam=bahan('hitam','#0a0a0a',.5,0,0,1,0); hangat=bahan('hangat','#ffb765',.5,0,0,1,0,'#ff9a45',3.2)
def ladam(cx,z,w,h,n=22):  # gerbang ladam kuda
    r=w*1.12; zc=z+h; a0=-math.asin(math.sqrt(1-(w/r)**2)); P=[(cx+w,z),(cx+w,zc+r*math.sin(a0))]
    for i in range(1,n): a=a0+(math.pi-2*a0)*i/n; P.append((cx+r*math.cos(a),zc+r*math.sin(a)*1.12))
    return P+[(cx-w,zc+r*math.sin(a0)),(cx-w,z)]
def kali(P,k,cz):
    cx=sum(p[0] for p in P)/len(P); return [(cx+(x-cx)*k,cz+(z-cz)*(1+(k-1)*.55)) for x,z in P]
seg=lambda x0,x1,z0,z1:[(x0,z0),(x1,z0),(x1,z1),(x0,z1)]
def dinding(x0,x1,z0,z1,y,ger,putar=0,di=None,m=bata):
    o=panel(seg(x0,x1,z0,z1),ger,.5,m,di or (0,y,0),putar)
    for g in ger:
        zz=min(p[1] for p in g); panel(kali(g,1.24,zz),[kali(g,1.0,zz)],.66,putih,di or (0,y,0),putar)
def jalur(x0,x1,y0,y1,z,t=.28,u=.14): kotak(x0-u,x1+u,y0-u,y1+u,z,z+t,putih)
T=4.0
# menara
kotak(-T+.3,T-.3,-T+.3,T-.3,0,21,gelap)
for r in range(4):
    a=r*math.pi/2; d=(math.sin(a)*T,-math.cos(a)*T,0)
    dinding(-T,T,0,9,0,[ladam(0,0,1.7,4.6)],a,d); dinding(-T,T,9,15.6,0,[ladam(-1.7,10.2,.85,2.6),ladam(1.7,10.2,.85,2.6)],a,d); dinding(-T,T,15.6,21,0,[],a,d)
    dinding(-T+.35,T-.35,24.4,30.4,0,[ladam(-2.15,25.4,.72,2.7),ladam(0,25.4,.72,2.7),ladam(2.15,25.4,.72,2.7)],a,(math.sin(a)*(T-.35),-math.cos(a)*(T-.35),0),putih)
kotak(-T,T,-T,T,21,24.4,bata)
for z in [1.6,3.2,4.8,6.4]: 
    for sx in(-1,1): kotak(min(sx*T,sx*3.0),max(sx*T,sx*3.0),-T-.29,-T-.2,z,z+.5,putih); kotak(sx*T-.29 if sx<0 else sx*T+.2,sx*T-.2 if sx<0 else sx*T+.29,-T,T,z,z+.5,putih)
for z,u,t in [(8.9,.4,.4),(9.3,.22,.25),(15.4,.4,.4),(15.8,.22,.25),(24.2,.55,.45),(24.65,.32,.25),(30.3,.45,.45),(30.75,.7,.25)]: jalur(-T,T,-T,T,z,t,u)
for z in [16.9,18.2]: jalur(-T,T,-T,T,z,.4,.28)
for sx in(-1,1):
    for sy in(-1,1):
        x,y=sx*T,sy*T; larik([(.62,0),(.62,30.8)],putih if False else bata,8,di=(x,y,0),halus=False)
        for z in range(2,31,2): larik([(.70,0),(.70,.35)],putih,8,di=(x,y,z),halus=False)
        larik([(.8,0),(.8,.3),(.5,.35),(.5,2.),(.72,2.05),(.72,2.25)],putih,8,di=(x,y,31),halus=False); larik([(.55,0),(.74,.45),(.62,.95),(.25,1.35),(.06,1.6),(.05,2.4),(0,2.5)],tembaga,24,di=(x,y,33.2))
# jam empat muka, 12:00
CZ=20.6;CR=2.45
for r in range(4):
    a=r*math.pi/2
    e=bpy.data.objects.new('e',None); bpy.context.scene.collection.objects.link(e); e.rotation_euler=(0,0,a)
    def letak(o): o.parent=e; return o
    f=letak(larik([(0,0),(CR,0)],muka,72,di=(0,0,0))); f.rotation_euler=(math.pi/2,0,0); f.location=(0,-T-.36,CZ)
    g=letak(larik([(CR-.02,0),(CR,.28),(CR+.22,.36),(CR+.5,.26),(CR+.55,0)],putih,72)); g.rotation_euler=(math.pi/2,0,0); g.location=(0,-T-.18,CZ)
    g=letak(larik([(CR*.93,0),(CR*.95,.01),(CR*.97,0)],hitam,72)); g.rotation_euler=(math.pi/2,0,0); g.location=(0,-T-.38,CZ)
    for k in range(12):
        q=k*math.pi/6; o=letak(kotak(-.075 if k%3 else -.12,.075 if k%3 else .12,-.02,.02,CR*.70,CR*.89,hitam)); o.location=(0,-T-.40,CZ); o.rotation_euler=(0,q,0)
    for w,l in((.13,.52),(.085,.80)): o=letak(kotak(-w,w,-.03,.03,-.35,CR*l,hitam)); o.location=(0,-T-.45,CZ)
# loceng dan kubah
larik([(1.25,0),(1.05,.35),(.8,1.2),(.55,1.6),(0,1.75)],tembaga,32,di=(0,0,26.6)); lampu('POINT',(0,-1.2,25.6),(0,0,0),900,'#ffa85a',.4)
larik([(3.6,31),(3.6,32.4),(3.9,32.5),(3.9,32.8),(3.45,32.9)],putih,48)
kub=[(3.45,32.9),(3.95,33.8),(4.1,34.8),(3.9,36.0),(3.3,37.3),(2.4,38.5),(1.4,39.5),(.6,40.4),(.25,41.2),(.2,41.6),(.42,41.9),(.2,42.2),(.1,42.4),(.28,42.8),(.08,43.2),(.05,44.8),(0,45)]
# haluskan profil
def licin(P,n=5):
    o=[]
    for i in range(len(P)-1):
        p0,p1,p2,p3=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for k in range(n):
            t=k/n; o.append(tuple(.5*((2*p1[c])+(-p0[c]+p2[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t*t+(-p0[c]+3*p1[c]-3*p2[c]+p3[c])*t**3) for c in(0,1)))
    return [(max(r,0),z) for r,z in o]+[P[-1]]
larik(licin(kub),tembaga,72)
# sayap dua tingkat
for sd in(-1,1):
    x0,x1=(T,T+34) if sd>0 else (-T-34,-T); y=-1.6
    b1=[ladam(x0+1.9+i*3.4,0,.98,2.9) for i in range(10)]; b2=[ladam(x0+1.05+i*1.7,7,.5,2.1) for i in range(20)]
    dinding(x0,x1,0,6,y,b1); dinding(x0,x1,6,11.6,y,b2); kotak(x0,x1,y+2.6,y+3,0,11.6,hangat if False else bahan('w','#b98a5a',.8,0,0,1,.1)); kotak(x0,x1,y,y+3,5.8,6.1,putih); kotak(x0,x1,y,12,11.6,11.8,gelap)
    jalur(x0,x1,y-.25,y,5.7,.45,.12); jalur(x0,x1,y-.25,y,11.4,.5,.25)
    for i in range(24): kotak(x0+i*1.42+.2,x0+i*1.42+.95,y-.2,y+.2,11.9,12.9,putih)
    for i in range(10):
        lampu('POINT',(x0+1.9+i*3.4,y+1.4,4.6),(0,0,0),130,'#ff9f4d',.2); lampu('POINT',(x0+1.9+i*3.4,y+1.4,10.2),(0,0,0),75,'#ffad62',.2)
    # menara tangga bulat
    X=sd*9.6; larik([(2.5,0),(2.5,17)],bata,40,di=(X,-2.4,0))
    for z in range(2,17,2): larik([(2.58,0),(2.58,.42)],putih,40,di=(X,-2.4,z))
    larik([(2.9,0),(2.9,.4),(2.6,.5),(2.6,.9),(3,1),(3,1.4)],putih,40,di=(X,-2.4,16.8))
    for k in range(8): a=k*math.pi/4+.39; larik([(.24,0),(.24,2.7)],putih,12,di=(X+2.1*math.cos(a),-2.4+2.1*math.sin(a),18.2))
    larik([(1.2,0),(1.2,2.7)],gelap,24,di=(X,-2.4,18.2)); larik([(2.7,0),(2.7,.45),(2.45,.5)],putih,40,di=(X,-2.4,20.8)); larik(licin([(2.4,0),(2.75,.7),(2.7,1.5),(2.2,2.5),(1.3,3.4),(.5,4.1),(.15,4.7),(.28,5.0),(.08,5.3),(.04,6.6),(0,6.7)]),tembaga,48,di=(X,-2.4,21.2))
    lampu('POINT',(X-1.0,-4.1,18.8),(0,0,0),60,'#ffa85a',.2)
    lampu('SPOT',(sd*7,-19,.4),(sd*3.4,-3,17),10000,'#ffb469',.5,spot_size=.75,spot_blend=.9); lampu('SPOT',(sd*17,-15,.4),(sd*12,-3,13),6500,'#ff9d50',.5,spot_size=1.1,spot_blend=1)
    lampu('SPOT',(sd*11,-20,2),(0,0,37.5),21000,'#ffd3a0',.6,spot_size=.42,spot_blend=.9)
air((0,-60,.0),(300,300),'#060c0f',.05,(.35,1.1,1),.11)
langit([(0,'#4d7f94'),(.10,'#2d6078'),(.3,'#154058'),(.75,'#0a2636')],.75,None,awan=.55,warnaAwan='#2b4a5a')
lampu('SUN',(40,-30,70),(0,0,15),.12,'#9cc4e8',.02)
# bintang halus
bt=bahan('bt','#ffffff',.5,0,0,1,0,'#dfeaff',3.5)
for i in range(150):
    a=random.uniform(-.55,.55); z=random.uniform(.22,1.0); d=Vector((math.sin(a),math.cos(a),z)).normalized()*900; r=random.choice([.16,.2,.24,.4]); jaring('b',[tuple(d+Vector(q)*r) for q in((1,0,0),(-1,0,0),(0,0,1),(0,0,-1),(0,-1,0))],[(0,2,4),(2,1,4),(1,3,4),(3,0,4)],bt)
for x,k in((0,5200),(-9.6,2600),(9.6,2600),(-22,4200),(22,4200)): lampu('AREA',(x,-13,1.2),(x,-2,8),k*.10,'#ffb06a',3)
for x in(-10,10): lampu('SPOT',(x,-30,10),(0,0,37),30000,'#ffd8ac',1,spot_size=.36,spot_blend=.9); lampu('SPOT',(x*1.6,-26,4),(x*.96,-2.4,23.5),9000,'#ffcf9a',1,spot_size=.3,spot_blend=.9)
render(DIR+(sys.argv[3]+'/' if len(sys.argv)>3 else '')+'t4-b10.png',(-17,-62,2.2),(-.4,0,19.2),30,SM,SK,ev=.2,shift=.05)
