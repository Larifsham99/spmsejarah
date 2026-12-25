from lib import *
mula(); random.seed(8)
pasir=bahan('pasir','#8a7258',.7,0,.5,2.2,.25); besi=bahan('besi','#5d6f70',.6,.3,.3,3,.35); gelap=bahan('g','#0b1114',.9,0,0,1,0)
helai(lambda u,v:(-70+140*u,-34+30*v,-.55+1.6*(1-v)**1.4-.0+.10*math.sin(u*70+v*9)*(1-v)+.35*(u-.5)),120,40,pasir,0)
air((0,270,-.0),(600,282),'#06181e',.35,(.22,.9,1),.07)
buih=bahan('buih','#dfe8e6',.9,0,.6,3,.1)
def bot(x,y,L,W,ry,ramp=False):
    s=ada(); v=[];f=[];n=20
    for i in range(n+1):
        t=i/n; yy=-L/2+L*t; k=1-max(0,(.22-t)/.22)**2*.32; h=1.75+.9*max(0,(.4-t)/.4)**1.6; b=-.5+1.25*max(0,(.3-t)/.3)**1.6
        v+=[(-W*k,yy,h),(-W*.86*k,yy,b),(W*.86*k,yy,b),(W*k,yy,h),(W*.93*k,yy,h),(W*.8*k,yy,b+.35),(-W*.8*k,yy,b+.35),(-W*.93*k,yy,h)]
    for i in range(n):
        for j in range(8): q=(j+1)%8; f.append((8*i+j,8*i+q,8*i+8+q,8*i+8+j))
    f+=[tuple(range(8*n,8*n+8))]; jaring('bot',v,f,besi)
    kotak(-W*.9,W*.9,-L/2-.12,-L/2+.05,.75,2.75,besi,.03)
    for k in(-1,0,1): kotak(k*W*.55-.07,k*W*.55+.07,-L/2-.2,-L/2-.1,.8,2.7,besi)
    kotak(-W*.5,W*.5,L*.26,L*.44,.9,2.7,besi,.05); kotak(-W*.42,W*.42,L*.255,L*.26,2.0,2.45,gelap); tiub([(0,L*.35,2.7),(0,L*.35,5)],.05,gelap); tiub([(W*.98,-L*.3,1.9),(W*.98,L*.4,1.65)],.08,gelap); tiub([(-W*.98,-L*.3,1.9),(-W*.98,L*.4,1.65)],.08,gelap)
    kumpul((ry,0,0),(x,y,.1),s).rotation_euler=(-.03,0,ry)
bot(-3.6,-3,11,1.75,-.55); bot(5.6,7,11,1.75,-.5); bot(-9.5,20,11,1.75,-.5); bot(4,38,11,1.75,-.5)
for x,y,k in((-46,240,1),(34,290,1.15),(95,330,1)):
    kotak(x-26*k,x+26*k,y-3,y+3,0,5*k,gelap); kotak(x-7*k,x+8*k,y-2,y+2,5*k,11*k,gelap); kotak(x-1.5*k,x+1.5*k,y-1,y+1,11*k,16*k,gelap); kotak(x-18*k,x-17.5*k,y,y+.4,5*k,17*k,gelap); kotak(x+16*k,x+16.5*k,y,y+.4,5*k,15*k,gelap)
dn=bahan('daun','#0d1a18',.6,0,0,1,.2); bt=bahan('batang','#1f1a17',.9,0,.6,6,.3)
palma(-8.6,-12,10.5,2.6,.4,dn,bt,4.6); palma(-9.8,-9,8.6,1.6,1.4,dn,bt,4.4)
langit([(0,'#e3a27a'),(.04,'#b97c72'),(.12,'#64687c'),(.25,'#2b4c61'),(.55,'#102f41'),(.95,'#071c27')],.72,(.12,1,.03),'#ffb27a',.45,.95,'#26343f',4)
lampu('SUN',(18,90,14),(0,0,0),2.6,'#ffae7c',.03); lampu('AREA',(-16,-32,16),(0,0,1),15000,'#8fb8d0',14)
kabus(200,-300,300,-1,26,'#c98f78',.55,.5)
siap('t4-b03',(-1.5,-27,5.6),(.3,0,3.4),33,ev=.45,shift=.06)
