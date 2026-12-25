from lib import *
mula(); random.seed(9)
dn=bahan('daun','#2c5526',.5,0,0,1,.3); P(dn).inputs['Subsurface Weight'].default_value=0; bg=bahan('batang','#4a3728',.95,0,1,4,.5); tn=bahan('tanah','#7a4a2c',.95,0,1,1.6,.35); rm=bahan('rumput','#2f4a22',.95,0,1,4,.5); bh=bahan('buah','#a3260f',.28,0,.1,20,.45); bh2=bahan('buah2','#d2601a',.3,0,0,1,.2); dr=bahan('duri','#2c1a10',.8,0,0,1,0); rp=bahan('rmp','#4d6a2c',.8,0,0,1,.4)
helai(lambda u,v:(-90+180*u,-24+240*v,.14*math.sin(u*170)*math.sin(v*150)),200,200,rm,0)
helai(lambda u,v:(-1.9+3.8*u+.35*math.sin(v*16),-24+230*v,.29-.16*(math.exp(-((u-.24)/.10)**2)+math.exp(-((u-.76)/.10)**2))+.03*math.sin(v*400+u*9)),60,300,tn,0)
def sawit(x,y,h,lod):
    palma(x,y,h,random.uniform(-.3,.3),random.uniform(0,6),dn,bg,5.6,n=30 if lod else 22,r0=.42,rapat=4 if lod else 2,lebar=1.0,naik=(.25,1.25))
    if lod:
        for k in range(int(h*9)):
            a=k*2.4; z=k/9; tiub([(x+.34*math.cos(a),y+.34*math.sin(a),z),(x+.62*math.cos(a),y+.62*math.sin(a),z+.34)],.075,bg,n=1)
        for k in range(4): a=k*1.7+x; tandan(x+.62*math.cos(a),y+.62*math.sin(a),h-.25,.42,90)
def tandan(x,y,z,r,n=420):
    rimbun(x,y,z,r*.88,dr,rz=1.15,kasar=.1); V={0:([],[]),1:([],[])}
    for i in range(n):
        t=math.acos(1-2*(i+.5)/n); p=i*2.39996; d=Vector((math.sin(t)*math.cos(p),math.sin(t)*math.sin(p),math.cos(t))); c=Vector((x+d.x*r,y+d.y*r,z+d.z*r*1.15)); q=r*1.75/math.sqrt(n)*random.uniform(.85,1.12); vv,ff=V[int(random.random()<.3)]; b=len(vv); up=d; s=d.orthogonal().normalized(); u=d.cross(s)
        A=8
        for l,(rr,hh) in enumerate(((.75,-.5),(1,.0),(.8,.55),(.35,.95),(.05,1.15))):
            for a in range(A): vv.append(tuple(c+(s*math.cos(a*math.tau/A)+u*math.sin(a*math.tau/A))*q*rr+d*q*hh))
            if l: ff+=[(b+(l-1)*A+a,b+(l-1)*A+(a+1)%A,b+l*A+(a+1)%A,b+l*A+a) for a in range(A)]
    for k,m in((0,bh),(1,bh2)): jaring('bh',*V[k],m,True)
for r in range(12):
    for sd in(-1,1):
        for c in range(4 if r else 2):
            y=-9+r*9.2+(4.6 if c%2 else 0); x=sd*(5.8+c*8.6); sawit(x+random.uniform(-.4,.4),y+random.uniform(-.5,.5),random.uniform(6.2,7.4),r<3 and c<2)
for x,y,r in((1.75,-14.2,.62),(2.75,-13.5,.55),(2.35,-15.0,.46)): tandan(x,y,r*.98,r)
V=[];F=[]
for i in range(9000):
    x=random.uniform(-9,9); y=random.uniform(-21,4)
    if abs(x-.35*math.sin((y+24)/230*16))<2.0: continue
    h=random.uniform(.12,.42); a=random.uniform(0,6.3); b=len(V); V+=[(x-.02*math.cos(a),y-.02*math.sin(a),0),(x+.02*math.cos(a),y+.02*math.sin(a),0),(x+.16*math.sin(a),y+.16*math.cos(a),h)]; F.append((b,b+1,b+2))
jaring('rp',V,F,rp)
langit([(0,'#ffc27c'),(.06,'#f2a067'),(.16,'#b97a6a'),(.3,'#64697e'),(.55,'#23506a'),(.95,'#0a2a38')],1.0,(.03,1,.10),'#ffbf75',.8,.7,'#6a4a48')
lampu('SUN',(4,60,13),(0,0,0),6.5,'#ffb060',.03); lampu('AREA',(-5,-26,12),(0,-8,2),2600,'#ffdcb0',10); lampu('AREA',(10,-22,16),(0,-4,3),2200,'#8dbbd6',12)
kabus(70,-160,160,-1,20,'#ffb878',.6,.8); kabus(34,-90,90,-1,12,'#f2a868',.28,.7)
siap('t5-b08',(-.7,-22.5,2.0),(.25,0,4.6),29,ev=.25,shift=.04)
