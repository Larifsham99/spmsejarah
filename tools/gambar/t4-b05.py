from lib import *
mula(); bilik(isi=150,rim=200)
kulit=bahan('kulit','#17362c',.5,0,.4,90,.2); emas=bahan('emas','#d3a04c',.25,1,0,1,.1); hitam=bahan('hitam','#08080a',.12,0,0,1,0); lak=bahan('lak','#8e1a16',.3,0,.2,14,.15); kt=bahanImej('janji','janji.tex.png',.75)
s=ada(); kotak(-2.1,2.1,-2.0,2.1,0,.04,kulit,.02)
for q in((-2.0,2.0,-1.92,-1.89),(-2.0,2.0,1.99,2.02),(-2.0,-1.97,-1.9,2.0),(1.97,2.0,-1.9,2.0)): kotak(*q,.04,.043,emas)
helai(lambda u,v:(-1.35+2.7*u,-1.75+3.5*v,.068+.10*max(0,u-.82)**2*22*max(0,.4-v)+.012*math.sin(u*4+v*5)),50,50,kt)
# pen emas-hitam
def pen(a,b):
    a,b=Vector(a),Vector(b); d=(b-a); L=d.length; t=ada()
    larik([(0,0),(.05,.0),(.085,.05),(.095,.5),(.1,1.3)],hitam,32); larik([(.104,1.3),(.108,1.34),(.108,1.42),(.104,1.46)],emas,32); larik([(.1,1.46),(.095,1.9),(.075,2.2)],hitam,32); larik([(.078,2.2),(.078,2.26),(.06,2.27)],emas,32); larik([(.06,2.27),(.052,2.5),(.03,2.52)],hitam,32)
    jaring('mata',[(-.055,.0,2.48),(.055,.0,2.48),(.05,.035,2.62),(0,.02,2.86),(-.05,.035,2.62)],[(0,1,2,3,4)],emas); tiub([(0,.12,.12),(0,.125,.85)],.014,emas)
    e=kumpul((0,0,0),a,t); e.rotation_euler=d.to_track_quat('Z','Y').to_euler()
pen((1.75,-.35,.20),(.25,-1.32,.15))
for k,(x,y) in enumerate([(-.98,-1.28)]):
    from mathutils import noise
    n=60; v=[(x,y,.12)]+[(x+(.25+.03*noise.noise((math.cos(i*math.tau/n)*2,math.sin(i*math.tau/n)*2,1)))*math.cos(i*math.tau/n),y+(.25+.03*noise.noise((math.cos(i*math.tau/n)*2,math.sin(i*math.tau/n)*2,1)))*math.sin(i*math.tau/n),.12) for i in range(n)]; v+=[(x+(a[0]-x)*1.1,y+(a[1]-y)*1.1,.055) for a in v[1:]]
    jaring('lak',v,[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+i,1+n+i,1+n+(i+1)%n,1+(i+1)%n) for i in range(n)],lak); larik([(.17,.12),(.185,.14),(.2,.12)],lak,40,di=(x,y,0)); larik([(.05,.12),(.07,.14),(.09,.12)],lak,40,di=(x,y,0))
    reben=bahan('reben','#a3201c',.6,0,0,1,0); helai(lambda u,v:(x-.07-.10*v+.12*u,y-.2-.62*v,.07+.012*math.sin(v*9)-.02*v),4,20,reben); helai(lambda u,v:(x+.0+.16*v+.12*u,y-.2-.55*v,.065+.012*math.sin(v*8+1)-.02*v),4,20,reben)
kumpul((0,0,.17),(-.1,.05,0),s)
kc=bahan('kaca','#cfe0ea',.03,0,0,1,0); P(kc).inputs['Transmission Weight'].default_value=.9
D=(1.35,2.55,0); kotak(D[0]-.45,D[0]+.45,D[1]-.45,D[1]+.45,0,.62,kc,.1); kotak(D[0]-.38,D[0]+.38,D[1]-.38,D[1]+.38,.06,.46,bahan('dakwat','#0b1430',.1,0,0,1,0),.06); larik([(.2,.62),(.2,.74),(.27,.75),(.27,.98),(.24,1.02),(0,1.02)],emas,40,di=D)
siap('t4-b05',(-.35,-6.6,5.0),(.02,-.15,.35),47,dof=((0,-1,.1),2.4),ev=.4,shift=.10)
