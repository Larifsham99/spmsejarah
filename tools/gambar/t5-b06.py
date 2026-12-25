from lib import *
mula(); random.seed(5)
bs=bahan('besi','#5b4a42',.55,.55,.5,5,.5); rl=bahan('rel','#a59a8c',.25,.95,.1,9,.2); ky=bahan('ky','#3f2c20',.85,0,.6,6,.4); bt=bahan('batu','#8b8375',.8,0,.6,2,.25); hj=bahan('hj','#1c3020',.9,0,.9,3,.45); tn=bahan('tanah','#43372a',.95,0,1,1.4,.4); hg=bahan('hangus','#1a1512',.9,0,.6,4,.3)
Z=7.5
def kekuda(L,seg_n=6,H=4.6,W=2.1):
    d=L/seg_n
    for y in(-W,W):
        tiub([(0,y,0),(L,y,0)],.2,bs,n=1); tiub([(d,y,H),(L-d,y,H)],.2,bs,n=1); tiub([(0,y,0),(d,y,H)],.18,bs,n=1); tiub([(L,y,0),(L-d,y,H)],.18,bs,n=1)
        for i in range(1,seg_n): tiub([(i*d,y,0),(i*d,y,H)],.12,bs,n=1)
        for i in range(1,seg_n-1): tiub([(i*d,y,H if i<seg_n/2 else 0),((i+1)*d,y,0 if i<seg_n/2 else H)],.11,bs,n=1)
        for i in range(1,seg_n): kotak(i*d-.42,i*d+.42,y-.24,y+.24,-.32,.32,bs); kotak(i*d-.36,i*d+.36,y-.24,y+.24,H-.28,H+.28,bs)
    for i in range(1,seg_n): tiub([(i*d,-W,H),(i*d,W,H)],.12,bs,n=1); tiub([(i*d,-W,0),(i*d,W,0)],.14,bs,n=1)
    for i in range(1,seg_n-1): tiub([(i*d,-W,H),((i+1)*d,W,H)],.07,bs,n=1)
def trek(L,a=0): 
    for i in range(int(L/.7)): kotak(a+i*.7,a+i*.7+.3,-1.35,1.35,.2,.42,ky)
    for y in(-.75,.75): kotak(a,a+L,y-.05,y+.05,.42,.60,rl); kotak(a,a+L,y-.09,y+.09,.42,.46,rl)
s=ada(); kekuda(24); trek(24); kumpul((0,0,0),(-31,0,Z),s)
s=ada(); kekuda(22); trek(22); kumpul((0,0,0),(11,0,Z),s)
# rentang tengah runtuh: terpatah dua
s=ada(); kekuda(9.6,3); trek(9.4); e=kumpul((.10,.72,.05),(-6.6,.1,Z-.6),s)
s=ada(); kekuda(9.2,3); trek(8.8); e=kumpul((-.16,-.60,-.06),(2.9,-.3,.9),s)
for y,q in((-.75,.5),(.75,-.3)): tiub([(-7,y,Z+.5),(-5.6,y,Z+.75),(-4.2,y+q,Z+1.7),(-3.2,y+q*2,Z+3.0),(-2.9,y+q*2.6,Z+4.1)],.07,rl,True); tiub([(11,y,Z+.5),(9.8,y,Z+.55),(8.5,y-q,Z+1.1),(7.6,y-q*2,Z+2.3)],.07,rl,True)
for x in(-7.4,11.2): 
    larik([(1,0),(1,1)],bt,4,di=(0,0,0),halus=False).matrix_world=__import__('mathutils').Matrix.Translation((x,0,-1))@__import__('mathutils').Matrix.Diagonal((1.9,4.0,Z+.8,1)); kotak(x-1.7,x+1.7,-3.2,3.2,Z-.65,Z-.2,bt,.05)
    for k in range(8): kotak(x-1.40,x+1.40,-2.87,2.87,k*.9,k*.9+.05,hg)
for i in range(34):
    x,y=random.uniform(-6,10),random.uniform(-6,3); r=random.uniform(.3,1.1); rimbun(x,y,-.1,r,bt,seed=i,kasar=.9)
for i in range(9): x=random.uniform(-5,9); y=random.uniform(-5,0); a=random.uniform(0,3); tiub([(x,y,.0),(x+2.4*math.cos(a),y+2.4*math.sin(a),random.uniform(.2,1.6))],.12,ky)
air((0,0,0),(400,60),'#0a1a17',.18,(.5,1.5,1),.06)
for sd in(-1,1):
    helai(lambda u,v:(sd*(13+3*math.sin(v*9)+45*u),-34+130*v,-.5+9*min(1,u*3.2)**.8+.5*math.sin(u*30)*math.sin(v*40)),50,60,tn,0)
    for i in range(46):
        y=random.uniform(-20,60); x=sd*(18+random.uniform(0,20)); 
        if abs(y)<5: continue
        rimbun(x,y,7+random.uniform(0,4),random.uniform(2.6,5),hj,seed=i*sd,rz=1.1,kasar=.7)
for i in range(60): rimbun(-90+i*3+random.uniform(-2,2),72+random.uniform(-10,14),5+random.uniform(0,9),random.uniform(6,10),hj,seed=i+99,rz=1.2,kasar=.3)
dn=bahan('daun','#101d17',.6,0,0,1,.2); bg=bahan('batang','#2a211a',.9,0,.6,6,.3); palma(-15.5,-12,13,1.5,.2,dn,bg,4.4); palma(17,-9,15,-1.5,1,dn,bg,4.4)
langit([(0,'#f0b684'),(.06,'#d18e6e'),(.15,'#8d6c70'),(.3,'#4a5f70'),(.55,'#1c4254'),(.95,'#08222e')],.8,(-.12,1,.10),'#ffb978',.6,.8,'#4a4048'); lampu('SUN',(-10,60,20),(0,0,4),3.4,'#ffb070',.05).visible_glossy=False; lampu('AREA',(-14,-40,24),(0,0,4),24000,'#9cc0d4',20).visible_glossy=False
kabus(50,-150,150,-1,22,'#e0a27a',.65,.6); kabus(24,-90,90,-1,13,'#c79a80',.38,.5); kabus(6,-60,60,-1,6,'#a8968c',.25,.4)
siap('t5-b06',(-3.5,-36,3.6),(1.6,0,7.6),32,ev=.3,shift=.05)
