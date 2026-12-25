from lib import *
mula(); random.seed(2)
from mathutils import noise
sj=bahan('salji','#e6eef2',.75,0,.35,1.2,.05); P(sj).inputs['Subsurface Weight'].default_value=.0; bt=bahan('batu','#3c4448',.9,0,1,.25,.4); kh=bahan('khemah','#e0701c',.6,0,.25,30,.08,None); P(kh).inputs['Emission Color'].default_value=hexc('#ff7a22'); P(kh).inputs['Emission Strength'].default_value=.55; hit=bahan('h','#15181a',.6,0,0,1,0); ky=bahan('ky','#8a5a30',.6,0,.3,4,.3); lg=bahan('lg','#c9ccc8',.25,1,0,1,0); mr=bahan('mr','#b3271d',.7,0,.2,50,.1); tg=bahan('tg','#ffd9a0',.5,0,0,1,0,'#ffb765',4)
def tz(x,y): 
    return .55*noise.noise((x*.10,y*.07,1))+.16*noise.noise((x*.5,y*.28,3))+.035*noise.noise((x*2.2,y*.9,5))+max(0,(y-25)/40)*.4
helai(lambda u,v:((-60+120*u)*(1+2*v*v),-20+120*v,tz((-60+120*u)*(1+2*v*v),-20+120*v)),360,360,sj,0)
# gunung salji
def gunung(y0,A,seed,skala,m2):
    V=[];F=[];nx,ny=420,90
    for j in range(ny+1):
        for i in range(nx+1):
            x=-260+520*i/nx; t=j/ny; y=y0+110*t; e=math.sin(math.pi*min(1,t*1.0))**.8; r=0;amp=1;fr=skala
            for o in range(6): r+=amp*(1-abs(noise.noise((x*fr,y*fr*1.2,seed+o))*2)); amp*=.5; fr*=2.1
            V.append((x,y,-3+A*e*max(0,(r-.75))))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    o=jaring('gn',V,F,sj,True); o.data.materials.append(bt)
    o.data.materials.clear(); o.data.materials.append(gm)
gm=bahan('gm','#e6eef2',.85,0,.5,.12,0); t=gm.node_tree; ge=t.nodes.new('ShaderNodeNewGeometry'); se=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(ge.outputs['Normal'],se.inputs[0]); ns=t.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=.16; ns.inputs['Detail'].default_value=8; tc=t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'],ns.inputs['Vector'])
ad=t.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.7; t.links.new(next(o for o in ns.outputs if o.type=='VALUE'),ad.inputs[0]); t.links.new(se.outputs[2],ad.inputs[2]); rr=t.nodes.new('ShaderNodeValToRGB'); rr.color_ramp.elements[0].position=.66; rr.color_ramp.elements[1].position=.80; rr.color_ramp.elements[0].color=hexc('#4b5863'); rr.color_ramp.elements[1].color=hexc('#e6eef2'); t.links.new(ad.outputs[0],rr.inputs[0]); t.links.new(rr.outputs[0],P(gm).inputs['Base Color'])
gunung(120,40,3,.011,None)
# khemah kubah
def khemah(x,y,r,rot,sk=1):
    s=ada(); A=6; V=[];F=[];nb=14;na=60
    for j in range(nb+1):
        t=j/nb*math.pi/2
        for i in range(na):
            a=i*math.tau/na; k=1-.075*abs(math.sin(a*A/2))**1.0*math.cos(t*.4)*(.4+.6*math.sin(t+.4)); V.append((r*k*math.cos(t)*math.cos(a),r*k*math.cos(t)*math.sin(a),r*.82*math.sin(t)*(1-.02*abs(math.sin(a*3)))))
    for j in range(nb):
        for i in range(na): q=(i+1)%na; F.append((j*na+i,j*na+q,(j+1)*na+q,(j+1)*na+i))
    jaring('kh',V,F,kh,True)
    for i in range(A): a=i*math.tau/A; tiub([(r*1.012*math.cos(t*math.pi/24)*math.cos(a),r*1.012*math.cos(t*math.pi/24)*math.sin(a),r*.835*math.sin(t*math.pi/24)) for t in range(13)],.035,hit); tiub([(r*.80*math.cos(a+.0),r*.80*math.sin(a),r*.48),(r*1.7*math.cos(a),r*1.7*math.sin(a),0)],.012,hit,n=1)
    a=-math.pi/2+.52; Q=[]
    for i in range(25): 
        p=math.pi*i/24; da=.36*math.cos(p); h=.92*math.sin(p)**.7; t=math.asin(min(1,h/ .98*.62)); Q.append((r*1.0*math.cos(t)*math.cos(a+da),r*1.0*math.cos(t)*math.sin(a+da),r*.82*math.sin(t)))
    jaring('pt',Q,[tuple(range(25))],tg); tiub(Q,.03,hit)
    larik([(r*1.25,-.1),(r*1.05,.14),(r*.96,.05)],sj,60); kumpul((0,0,rot),(x,y,tz(x,y)-.02),s); lampu('POINT',(x,y-r*1.25,1.0),(0,0,0),60,'#ff9b45',.3)
khemah(-2.6,2,2.15,.25); khemah(5.8,14,2.0,-.35); khemah(-10,19,2.0,.2)
# bendera
fl=bahanImej('bd','bendera.tex.png',.8,.10); X,Y=2.7,-1.2; z0=tz(X,Y); larik([(.045,-.3),(.038,6.2),(0,6.24)],lg,16,di=(X,Y,z0)); larik([(0,6.2),(.09,6.26),(.1,6.34),(0,6.43)],ky,20,di=(X,Y,z0))
helai(lambda u,v:(X+.05+3.0*u*.95,Y+.16*u**.7*math.sin(u*10-v*1.4)+.06*u*math.sin(u*21+v*4),z0+4.55+1.5*v-.34*u**1.5+.05*u*math.sin(u*9)),120,60,fl,.006)
# kereta luncur dengan muatan
s=ada()
for y in(-.48,.48): tiub([(-1.7,y,.06),(1.3,y,.06),(1.75,y,.16),(2.0,y,.45),(1.85,y,.72)],.045,ky,True); [tiub([(x,y,.06),(x,y,.42)],.03,ky) for x in(-1.4,-.5,.4,1.2)]
for i in range(9): kotak(-1.6+i*.36,-1.6+i*.36+.2,-.56,.56,.42,.47,ky)
kotak(-1.5,-.45,-.45,.45,.47,1.05,bahan('peti','#d9a441',.5,0,.1,9,.1),.05); kotak(-.3,1.15,-.42,.42,.47,.92,mr,.14); o=larik([(0,-.42),(.2,-.42),(.23,-.36),(.23,.36),(.2,.42),(0,.42)],bahan('bg','#24586e',.7,0,.2,40,.1),32); o.rotation_euler=(math.pi/2,0,0); o.location=(-.95,0,1.27)
for x in(-1.1,-.7,.1,.75): tiub([(x,-.5,.45),(x,-.48,1.0 if x>0 else 1.1),(x,.48,1.0 if x>0 else 1.1),(x,.5,.45)],.018,hit)
kumpul((0,0,-.30),(2.1,-4.4,tz(2.1,-4.4)+.03),s)
for x in(-.2,.16): tiub([(x,-3,tz(x,-3)-.2),(x-.12+x*.4,-2.9,1.75)],.022,lg)
# tapak kaki
for i in range(26):
    y=-19+i*.72; x=-.9+.5*math.sin(y*.18)+(.16 if i%2 else -.16)-.02*y; larik([(0,.006),(.09,.006),(.12,.03),(.17,.0)],bahan('tapak','#b5c8d4',.9,0,0,1,0) if not i else bpy.data.materials['tapak'],16,ey=1.7,di=(x,y,tz(x,y)+.004))
langit([(0,'#ffc79a'),(.05,'#f0a688'),(.12,'#b98a96'),(.24,'#6a7f9e'),(.48,'#2a5f7e'),(.9,'#0d3346')],.85,(-.5,1,.05),'#ffc08a',.5,.6,'#7a6474')
lampu('SUN',(-60,38,17),(0,0,0),2.7,'#ffab74',.03); lampu('AREA',(10,-24,14),(0,0,1),1500,'#8dbbd6',12)
kabus(105,-400,400,-1,16,'#f0b094',.5,.6)
siap('t5-b10',(-.3,-16.5,2.5),(.35,0,3.6),33,ev=.0,shift=.04)
