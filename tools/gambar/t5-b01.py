from lib import *
mula()
kn=bahanImej('bendera','bendera.tex.png',.75); t=kn.node_tree; w=t.nodes.new('ShaderNodeTexWave'); 
P(kn).inputs['Sheen Weight'].default_value=.15
tl=t.nodes.new('ShaderNodeBsdfTranslucent'); im=next(n for n in t.nodes if n.type=='TEX_IMAGE'); mx=t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.38; o=next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL'); t.links.new(im.outputs[0],tl.inputs[0]); t.links.new(P(kn).outputs[0],mx.inputs[1]); t.links.new(tl.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],o.inputs[0]); t.nodes.remove(w)
L,H=8.4,4.2; Z=8.2
def f(u,v):
    a=u**.75; y=.62*a*math.sin(u*9.5-v*1.5+.4)+.24*a*math.sin(u*19+v*3.1)+.10*a*math.sin(u*31-v*6); x=.16+L*u*.90+.10*a*math.sin(u*12+v*4); z=Z+H*v-1.05*u**1.6+.16*a*math.sin(u*8+1.6)*(1-v)
    return (x,y,z)
helai(f,300,150,kn,.012)
ems=bahan('emas','#d3a04c',.22,1,0,1,.1); put=bahan('tiang','#e6e2d8',.3,.25,0,1,0)
larik([(.13,-6),(.10,13.0)],put,32); larik(licin([(.1,13.0),(.17,13.04),(.17,13.14),(.08,13.2),(.27,13.42),(.32,13.62),(.27,13.84),(.05,14.0),(0,14.02)]),ems,40); tiub([(.17,-.12,-6),(.17,-.12,12.8)],.016,put)
for z in(Z+.05,Z+H-.05): tiub([(0,-.13,z),(.19,-.05,z)],.03,ems)
langit([(0,'#ffb869'),(.05,'#f0a067'),(.13,'#c07c6a'),(.28,'#6c6478'),(.5,'#28536a'),(.9,'#0c2c3a')],1.0,(-.55,1,.14),'#ffb765',.6,.95,'#5a4048',3.4)
lampu('SUN',(-30,34,16),(0,0,0),4.2,'#ffac62',.04); lampu('AREA',(-6,-22,14),(3.5,0,10),5200,'#ffe2c0',10); lampu('AREA',(20,-14,8),(3.5,0,10),2600,'#8dbbd6',10)
hj=bahan('hutan','#0c1a1b',.95,0,0,1,.3)
kotak(-600,600,150,700,-30,-3,hj)
for i in range(50): rimbun(-150+i*7,190+random.uniform(-10,10),-9+random.uniform(0,3),random.uniform(9,15),hj,seed=i,rz=.9,kasar=.22)
siap('t5-b01',(2.0,-25,4.2),(3.75,0,9.2),45,ev=.2,shift=.0)
