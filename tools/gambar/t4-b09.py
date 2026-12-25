from lib import *
mula(); bilik(bidai=False,kunci=0,isi=40,rim=130)
ems=bahan('emas','#c8954a',.24,1,0,1,.1); kt=bahan('kertas','#efe5cc',.9,0,.2,30,.05); mk=bahanImej('draf','draf.tex.png',.85); hj=bahan('teduh','#0f6a48',.12,0,0,1,0,'#1f9e63',.10); hit=bahan('h','#0a0a0c',.15,0,0,1,0); rb=bahan('reben','#9c1f1a',.55,0,.15,60,.1,sheen=.3)
s=ada(); z=0
for k in range(34):
    a=random.uniform(-.03,.03)*(3 if k in(9,20,28) else 1); t=ada(); kotak(-1.16,1.16,-1.5,1.5,0,.016,kt); kumpul((0,0,a),(random.uniform(-.025,.025),random.uniform(-.025,.025),z),t); z+=.0185
helai(lambda u,v:(-1.16+2.32*u,-1.5+3*v,z+.006+.16*max(0,u-.78)**2*18*max(0,.35-v)),50,50,mk)
kumpul((0,0,.16),(-.45,-.35,0),s)
# kertas berasingan dan reben
for x,y,r,q in((1.55,-.9,-.35,0),(-1.75,.7,.5,.01)):
    s=ada(); helai(lambda u,v:(-1.16+2.32*u,-1.5+3*v,.012+q+.02*math.sin(u*4+v*3)**2),20,20,mk); kumpul((0,0,r),(x,y,0),s)
# lampu bankir
D=(.95,1.55,0); larik(licin([(.62,0),(.62,.07),(.5,.12),(.16,.18),(.07,.32),(.055,.7),(.09,.95),(.05,1.1),(.045,2.1),(.075,2.2),(.04,2.3),(0,2.34)]),ems,64,di=D)
cx,cy,cz=D[0]-.05,D[1]-.22,2.18; n=22
def tudung(r,m,L=.92):
    v=[];f=[]
    for i in range(33):
        x=-L+2*L*i/32; k=1-.32*abs(x/L)**6
        for j in range(n+1): a=math.pi*(1.06*j/n-.03); v.append((cx+x,cy-r*k*math.cos(a)*1.0,cz-.18+r*k*math.sin(a)*.95))
    for i in range(32):
        for j in range(n): q=i*(n+1)+j; f.append((q,q+1,q+n+2,q+n+1))
    return jaring('td',v,f,m,True)
tudung(.42,hj); tudung(.395,bahan('dlm','#f6f1e2',.6,0,0,1,0,'#ffd9a0',2.2)); tiub([(cx-.93,cy,cz-.02),(cx+.93,cy,cz-.02)],.028,ems)
for yy in(-.42,.42): tiub([(cx-.72,cy+yy,cz-.2),(cx+.72,cy+yy,cz-.2)],.022,ems)
lampu('AREA',(cx,cy,cz-.12),(cx-.15,cy-.35,0),110,'#ffc37a',.8,shape='RECTANGLE',size_y=.3); lampu('POINT',(cx,cy-.05,cz-.05),(0,0,0),26,'#ffc37a',.1); tiub([(D[0]+.3,D[1]-.15,2.0),(D[0]+.3,D[1]-.15,1.62)],.008,ems); larik([(0,0),(.03,.02),(.035,.06),(0,.1)],ems,16,di=(D[0]+.3,D[1]-.15,1.53))
# cermin mata
s=ada()
for x in(-.27,.27): tiub([(x+.21*math.cos(a*math.tau/40),.0,.2+.17*math.sin(a*math.tau/40)) for a in range(41)],.018,hit); tiub([(x*1.75,0,.24),(x*1.8,.75,.26),(x*1.75,.95,.12)],.015,hit,True)
tiub([(-.07,0,.24),(0,-.02,.28),(.07,0,.24)],.015,hit,True); kumpul((-.08,0,-.5),(1.45,-1.45,.05),s)
s=ada(); larik([(0,0),(.05,.0),(.07,.05),(.08,.9)],hit,24); larik([(.083,.9),(.083,.97)],ems,24); larik([(.08,.97),(.07,1.5),(.045,1.7),(.01,1.95)],hit,24); larik([(.03,1.7),(.012,1.95),(0,1.96)],ems,16); e=kumpul((0,0,0),(.22,-1.02,.75),s); e.rotation_euler=(math.pi/2+.0,0,2.25)
siap('t4-b09',(-.6,-7.2,4.1),(.05,0,1.0),47,dof=((-.3,-1,.7),2.4),ev=.55,shift=.06)
