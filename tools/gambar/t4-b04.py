from lib import *
import os; mula()
from mathutils import noise
baldu=bahan('baldu','#08080b',.85,0,.25,160,.3,sheen=.22)
b=next(x for x in baldu.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Sheen Tint'].default_value=hexc('#8fa0b8')
kain=bahan('kain','#ece6da',.85,0,.18,220,.04,sheen=.2); meja=bahan('meja','#3b1d10',.32,0,.22,1.1,.55,regang=(1.2,14,1)); dinding=bahan('dinding','#123f60',.9,0,.35,1.1,.12)
# songkok: keratan bujur, sisi hampir tegak, atas berlekuk sedikit
R=1.0;H0=1.16
p=[(R*1.0,0),(R*1.004,.05)]+[(R*(1.0-.07*s),H0*s) for s in [i/14 for i in range(1,14)]]+[(R*.926,H0-.010),(R*.918,H0+.004),(R*.905,H0+.004),(R*.885,H0-.022),(R*.6,H0-.045),(R*.25,H0-.03),(0.001,H0-.028)]
s=larik(p,baldu,160,1.28,.98); 
def lilit(z0,z1,r0,fasa,cond,seed):
    v=[];f=[];n=420;m=26
    for i in range(n+1):
        a=2*math.pi*i/n+fasa
        for j in range(m+1):
            t=j/m; z=z0+(z1-z0)*t+.016*math.sin(a*1+seed)+.010*math.sin(3*a+seed)
            fold=0
            for k,(am,fr,tw) in enumerate([(.020,3.1,1.3),(.012,6.3,-1.9),(.006,12.7,3.1)]): fold+=am*(1-abs(math.sin(math.pi*(t*fr+tw*a/3+.35*noise.noise((a*1.1,t*2,seed+k)))))**.7)
            e=min(1,min(t,1-t)/.07); r=(r0*(1-.07*z/H0)+.004+fold*.8+.014*e**.5+.012*noise.noise((math.cos(a)*2.4,math.sin(a)*2.4,z*3+seed)))
            v.append((r*1.28*math.cos(a)*(1),r*.98*math.sin(a)*1.02,z))
    for i in range(n):
        for j in range(m): k=i*(m+1)+j; f.append((k,k+m+1,k+m+2,k+1))
    o=jaring('kain',v,f,kain,True); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.012; q.offset=0
lilit(.16,.60,1.0,1.9,None,1.7)
# hujung kain terselit
v=[];f=[];n=40;m=14
for i in range(n+1):
    t=i/n
    for j in range(m+1):
        u=j/m-.5; a=-1.02+.20*t+u*(.20+.14*t); z=.57-.59*t+.05*math.sin(t*3); out=1.03+.05*math.sin(math.pi*t)+.022*math.sin(u*17+t*2)+(.16*max(0,t-.78)/.22)
        v.append((out*1.28*math.cos(a),out*.98*math.sin(a),max(z,.016+.012*(1+math.sin(u*17+t*2)))))
for i in range(n):
    for j in range(m): k=i*(m+1)+j; f.append((k,k+m+1,k+m+2,k+1))
o=jaring('hujung',v,f,kain,True); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.012
kotak(-9,9,-3.4,3.2,-.3,0,meja,.05); kotak(-30,30,7,7.3,-6,14,dinding)
langit([(0,'#0a2028'),(1,'#0a2028')],.35,awan=0)
# cahaya petang melalui bidai kayu
papan=bahan('papan','#111111',1,0,0,1,0)
for k in range(15):
    o=kotak(-3,3,-.03,.03,-.115,.115,papan); o.location=(-7.4,-1.8,1.2+k*.36); o.rotation_euler=(.5,0,math.radians(-68))
lampu('SUN',(-10,-3.3,5.8),(0,0,.4),13,'#ffb978',.012)
lampu('AREA',(-4.2,-2.6,3.6),(0,0,.5),190,'#ffd2a0',1.6); lampu('AREA',(5,3.6,3.4),(0,0,.8),230,'#78bcd8',2.4)
lampu('SPOT',(-2,2,5),(-.6,7,2.9),800,'#ff9f58',.8,spot_size=1.3,spot_blend=1)
lampu('AREA',(0,2,9),(0,7,3),90,'#5fa6c4',4)
for o in bpy.data.objects:
    if o.name.startswith(('l','kain','hujung')) and o.type=='MESH': o.rotation_euler[2]+=math.radians(-24)
render(DIR+(sys.argv[3]+'/' if len(sys.argv)>3 else '')+'t4-b04.png',(.5,-7.4,2.0),(.02,0,.86),52,SM,SK,dof=((0,-.9,.4),1.6),ev=.45,shift=.06)
