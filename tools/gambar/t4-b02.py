from lib import *
mula(); bilik(isi=120,rim=160)
kt=bahanImej('akh','akhbar.tex.png'); tepi=bahan('tepi','#c9b48a',.9,0,.3,60,.15)
z=0
for k in range(7):
    s=ada(); h=.085; kotak(-1.16,1.16,-1.5,1.5,0,h,tepi,.03)
    helai(lambda u,v:(-1.155+2.31*u,-1.495+2.99*v,h+.018+.012*math.sin(u*5+v*3+k)*(1 if k==6 else .2)+(.13*max(0,u-.8)**2*20*max(0,.45-v) if k==6 else 0)),40,40,kt)
    kumpul((0,0,random.uniform(-.12,.12)+(.16 if k==6 else 0)),(random.uniform(-.07,.07),random.uniform(-.06,.06),z),s); z+=h+.008
# pelita minyak tanah
tb=bahan('tembaga','#a8712f',.3,.9,.1,5,.2); kc=bahan('kaca','#fff6e6',.03,0,0,1,0); P(kc).inputs['Transmission Weight'].default_value=1; P(kc).inputs['IOR'].default_value=1.12
D=(1.25,1.95,0); larik(licin([(.62,0),(.6,.1),(.3,.2),(.2,.42),(.45,.62),(.58,.85),(.5,1.05),(.2,1.18),(.22,1.32),(.3,1.36),(.28,1.42)]),tb,48,di=D)
larik(licin([(.24,1.42),(.42,1.72),(.44,1.95),(.27,2.4),(.2,2.95),(.21,3.2)]),kc,48,di=D)
larik(licin([(0,1.45),(.06,1.5),(.1,1.66),(.05,1.86),(0,2.02)]),bahan('api','#ffb050',.5,0,0,1,0,'#ff9a3a',26),20,di=D)
lampu('POINT',(1.25,1.95,1.8),(0,0,0),150,'#ff9a45',.09); tiub([(D[0]+.3,D[1],1.36),(D[0]+.45,D[1]-.05,1.36)],.03,tb)
siap('t4-b02',(-.75,-7.2,4.6),(.15,.1,.62),46,dof=((0,-.8,.6),2.2),ev=.45,shift=.10)
