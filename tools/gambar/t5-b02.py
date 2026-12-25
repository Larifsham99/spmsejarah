from lib import *
mula()
pt=bahan('batu','#cdb48e',.6,0,.2,3,.1); pk=bahan('batu2','#c9a983',.65,0,.2,4,.1); kb=bahan('kubah','#4a6a66',.28,.65,.15,3,.25); ems=bahan('emas','#d3a04c',.22,1,0,1,.1); dl=bahan('dalam','#3a2415',.7,0,0,1,.1); hg=bahan('hg','#ffca7a',.5,0,0,1,0,'#ff9a45',.8); rm=bahan('rumput','#1d3a24',.95,0,1,5,.4); jl=bahan('laman','#8d8272',.35,0,.15,2,.12)
def muka(x0,x1,z0,z1,y,ger,t=.8,m=pt): panel(seg(x0,x1,z0,z1),ger,t,m,(0,y,0))
def kubah(x,y,z,r,rusuk=True,m=kb):
    larik([(r*1.02,0),(r*1.02,r*.55),(r*1.12,r*.58),(r*1.12,r*.68),(r,r*.7)],pt,64,di=(x,y,z))
    for k in range(20 if r>4 else 10):
        a=k*math.tau/(20 if r>4 else 10); w=r*.085; o=kotak(-w,w,-.06,.06,r*.10,r*.46,hg); o.location=(x+math.cos(a)*r*1.03,y+math.sin(a)*r*1.03,z); o.rotation_euler=(0,0,a+math.pi/2)
    Q=licin([(r,r*.7),(r*1.06,r*.95),(r*1.03,r*1.25),(r*.86,r*1.6),(r*.55,r*1.88),(r*.2,r*2.05),(r*.05,r*2.12)]); larik(Q,m,96,di=(x,y,z))
    if rusuk:
        for k in range(24): a=k*math.tau/24; tiub([(x+q*1.005*math.cos(a),y+q*1.005*math.sin(a),z+h) for q,h in Q],r*.012,ems,n=1)
    larik(licin([(r*.05,r*2.1),(r*.09,r*2.16),(r*.04,r*2.24),(r*.075,r*2.31),(r*.02,r*2.38),(r*.012,r*2.6),(0,r*2.62)]),ems,24,di=(x,y,z))
# blok tengah dengan gerbang agung
muka(-9,9,0,21,-10,[ladam(0,0,3.9,10.2)],2.0); panel([(-6.4,0),(6.4,0),(6.4,18.4),(-6.4,18.4)],[ladam(0,0,4.5,10.4)],.7,pk,(0,-11.1,0))
muka(-9,9,0,21,-7.2,[ladam(0,0,1.5,4.6),ladam(-4.6,0,1.0,4),ladam(4.6,0,1.0,4)],.5,pk); kotak(-9,9,-6.6,-6.4,0,20,hg); lampu('POINT',(0,-8.6,8),(0,0,0),260,'#ffab5c',1.2)
kotak(-9,9,-6,10,0,20.8,pt); 
for z,u,t in((20.9,.6,.5),(21.4,.3,.6)): kotak(-9-u,9+u,-11-u,10+u,z,z+t,pt)
for i in range(13): kotak(-9+i*1.5-.3,-9+i*1.5+.3,-11.2,-10.8,22,22.9,pt)
for x in(-9,9): larik([(1.15,0),(1.15,23),(1.4,23.1),(1.4,23.6),(1.0,23.7)],pt,24,di=(x,-11,0)); kubah(x,-11,23.6,1.0,False)
kotak(-8,8,-7,8.5,21.5,24.5,pt); kubah(0,1.5,24.3,7.2)
# sayap dengan arked dua tingkat
for s in(-1,1):
    a,b=(9,33) if s>0 else (-33,-9); c=[a+1.5+i*3 for i in range(8)]
    muka(a,b,0,8.2,-7.5,[ladam(x,0,1.05,3.9) for x in c],.6); muka(a,b,8.2,15,-7.5,[ladam(x,9.2,.95,2.6) for x in c],.6); kotak(a,b,-4.4,-4.2,0,14.6,hg); kotak(a,b,-4.2,9,0,15,pt); kotak(a,b,-7.4,-4,8,8.3,pk)
    for x in c: kotak(x-.5,x+.5,-4.7,-4.4,0,14,dl) if False else None
    for i in range(9): x=a+i*3; larik([(.3,0),(.26,.4),(.24,7.2),(.36,7.6)],pk,16,di=(x,-8,0))
    for z,t in((8.0,.45),(14.9,.6)): kotak(a-.2,b+.2,-8.3,9.2,z,z+t,pt)
    for i in range(17): kotak(a+i*1.5-.28,a+i*1.5+.28,-8.2,-7.8,15.4,16.2,pt)
    X=s*36.5; muka(X-4,X+4,0,17.5,-9.5,[ladam(X,0,1.9,6.5)],.9); kotak(X-4,X+4,-6.5,9,0,17.5,pt); kotak(X-4,X+4,-6.9,-6.6,0,17,hg); kotak(X-3.95,X-3.5,-9.4,-6,0,17.4,pt); kotak(X+3.5,X+3.95,-9.4,-6,0,17.4,pt); kotak(X-4.4,X+4.4,-10.3,9.4,17.4,18.1,pt); kubah(X,-2,18,3.1)
    kubah(s*20,0,15.2,2.5)
kotak(-300,300,-90,300,-.6,-.05,rm); kotak(-60,60,-26,-10,-.3,.0,jl)
for k in range(6): kotak(-7-k*.3,7+k*.3,-12.2-k*.5-.5,-12.2-k*.5,-.1,1.0-k*.17,pk)
air((0,-50,.02),(17,24),'#04161c',.04,(.6,1.8,1),.03)
for s in(-1,1): kotak(s*17-.5,s*17+.5,-74,-26,-.2,.35,pk)
kotak(-17.5,17.5,-26.4,-25.8,-.2,.35,pk)
hj=bahan('pokok','#14251b',.9,0,.8,3,.4)
for s in(-1,1):
    for i in range(0):
        x,y=s*(20.5+i*.4),-27-i*8.5; larik([(.0,0),(1.0,.5),(1.15,1.6),(.7,4.0),(0,6.4)],hj,16,di=(x,y,0))
    for i in range(5): lampu('SPOT',(s*(12+i*5),-15,.3),(s*(12+i*5),-7,9),700,'#ffbf7a',.3,spot_size=1.3,spot_blend=1)
    lampu('SPOT',(s*6,-24,.4),(s*2,-9,12),3600,'#ffcf95',.4,spot_size=1,spot_blend=1); lampu('SPOT',(s*16,-30,3),(0,1,34),30000,'#ffd3a0',.6,spot_size=.5,spot_blend=.9)
langit(SENJA,.75,(-.4,1,.05),'#ffab5c',.5,.75,'#4a3440'); lampu('SUN',(-50,-30,16),(0,0,10),1.6,'#ff9d5c',.05); lampu('AREA',(20,-60,50),(0,0,15),20000,'#8dbbd6',30)
siap('t5-b02',(-9,-71,3.4),(-.2,0,15.8),29,ev=.2,shift=.05)
