from lib import *
mula(); bilik(isi=210,rim=420)
hit=bahan('besi','#1b2326',.38,.55,.18,40,.25); tp=bahan('tepi','#30393b',.3,.7,0,1,0); lb=bahan('label','#efe6cf',.85,0,0,1,0); hk=bahan('huruf','#17120f',.9,0,0,1,0); ems=bahan('loyang','#c8954a',.28,.95,.1,20,.15); klu=bahan('keluli','#c4c8c8',.2,1,0,1,0); gl=bahan('gl','#020202',1,0,0,1,0)
s=ada(); kotak(-1.05,1.05,-.72,.72,0,1.62,hit,.035); kotak(-1.12,1.12,-.79,.79,1.60,1.74,hit,.03); kotak(-1.09,1.09,-.76,.76,0,.07,tp,.02)
kotak(-.52,.52,-.075,.075,1.735,1.765,tp,.012); kotak(-.45,.45,-.028,.028,1.76,1.768,gl)
helai(lambda u,v:(-.36+.72*u,.0+.05*math.sin(v*2.2)*v,1.70+.74*v),4,20,lb,.007); 
jaring('lip',[(-.36,.055,2.43),(.36,.055,2.43),(.36,-.055,2.10),(-.36,-.055,2.10)],[(0,1,2,3)],lb).modifiers.new('s','SOLIDIFY').thickness=.007
kotak(-.74,.74,-.735,-.722,.42,1.02,lb,.004); teks('PETI UNDI',(0,-.738,.72),.235,hk)
for sx in(-.66,.66):
    for z in(.48,.96): larik([(0,.0),(.022,0),(.02,.01),(0,.014)],klu,16,di=(0,0,0)).matrix_world=__import__('mathutils').Matrix.Translation((sx,-.735,z))@__import__('mathutils').Matrix.Rotation(math.pi/2,4,'X')
kotak(-.15,.15,-.84,-.79,1.28,1.72,tp,.01); tiub([(-.07,-.86,1.24),(-.075,-.87,1.40),(-.04,-.87,1.47),(.04,-.87,1.47),(.075,-.87,1.40),(.07,-.86,1.24)],.022,klu,True); kotak(-.135,.135,-.92,-.81,1.02,1.28,ems,.03); larik([(0,0),(.028,0),(.028,.006),(0,.006)],gl,16).matrix_world=__import__('mathutils').Matrix.Translation((0,-.92,1.16))@__import__('mathutils').Matrix.Rotation(math.pi/2,4,'X')
for sx in(-1,1): tiub([(sx*1.06,-.3,1.15),(sx*1.16,-.3,1.08),(sx*1.18,0,1.04),(sx*1.16,.3,1.08),(sx*1.06,.3,1.15)],.025,klu,True)
kumpul((0,0,-.38),(-.05,.1,0),s)
for k,(x,y,r) in enumerate([(1.35,-1.25,.5),(1.62,-1.0,.95),(-1.55,-1.35,-.4)]):
    s=ada(); helai(lambda u,v:(-.34+.68*u,-.44+.88*v,.012+.09*abs(v-.5)*(1+.5*u)),4,24,lb,.006); kumpul((0,0,r),(x,y,.004*k),s)
s=ada(); tiub([(0,0,0),(0,0,1.0)],.04,bahan('pensel','#a8261d',.35,0,0,1,0)); larik([(.04,1),(.012,1.13),(0,1.16)],bahan('kayu2','#d9b27a',.7,0,0,1,0),16); e=kumpul((0,0,0),(-1.9,-1.55,.045),s); e.rotation_euler=(math.pi/2,0,-1.15)
siap('t4-b08',(.35,-7.5,3.1),(0,0,1.0),50,dof=((0,-.7,1),2.4),ev=.45,shift=.07)
