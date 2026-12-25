from lib import *
mula()
kn=bahan('konkrit','#b9ae9c',.7,0,.3,2,.15); rm=bahan('padang','#275528',.85,0,.4,30,.2); gr=bahan('garis','#e9efe2',.8,0,0,1,0); bs=bahan('besi','#39464a',.45,.6,0,1,0); lm=bahan('lm','#ffffff',.5,0,0,1,0,'#fff0cf',38); tr=bahan('balapan','#8a4a30',.8,0,.3,20,.15); bb=bahan('bumbung','#e8e0cf',.55,0,0,1,.05); ems=bahan('kn','#d3a04c',.5,.2,0,1,.1)
larik([(0,0),(1,0)],rm,96,40,27,(0,0,0)); larik([(1.0,.01),(1.17,.01)],tr,96,40,27,(0,0,0),halus=False)
for k in range(1,5): larik([(1+.034*k,.02),(1.002+.034*k,.02)],gr,120,40,27)
for i in range(-5,6): kotak(i*5.2-1.3+1.3,i*5.2+2.6,-17.5,17.5,.012,.016,bahan('jalur','#31652f',.85,0,.4,30,.2))
for a in((-28,28,-17.6,-17.4),(-28,28,17.4,17.6),(-28,-27.8,-17.5,17.5),(27.8,28,-17.5,17.5),(-.1,.1,-17.5,17.5)): kotak(*a,.02,.025,gr)
larik([(4.9,.02),(5.1,.02)],gr,64)
# tempat duduk bertingkat dan penonton
NT=17; v=[];f=[]; cols=['#c23b2e','#e9dcc0','#1f3f86','#e0b04a','#d8d2c6','#3b2b28']; kum={c:([],[]) for c in cols}
prof=[]
for k in range(NT): r=1.2+k*.028; prof+=[(r,1.2+k*.62),(r,1.2+(k+1)*.62)]
prof+=[(1.2+NT*.028,1.2+NT*.62),(1.72,1.2+NT*.62),(1.72,0)]
larik([(1.2,0)]+prof,kn,160,40,27,halus=False)
for k in range(NT):
    r=1.2+k*.028+.012; n=int(330+k*8)
    for i in range(n):
        a=i*math.tau/n
        if int(a/math.tau*22)!=int((a+.016)/math.tau*22) or random.random()<.14: continue
        x,y=40*r*math.cos(a),27*r*math.sin(a)
        if y<-20: continue
        V,F=kum[random.choice(cols)]; z=1.2+(k+1)*.62; w=.22; b=len(V); h=random.uniform(.62,.85)
        V+=[(x-w,y-w,z),(x+w,y-w,z),(x+w,y+w,z),(x-w,y+w,z),(x-w*.6,y-w*.6,z+h),(x+w*.6,y-w*.6,z+h),(x+w*.6,y+w*.6,z+h),(x-w*.6,y+w*.6,z+h)]; F+=[(b,b+1,b+5,b+4),(b+1,b+2,b+6,b+5),(b+2,b+3,b+7,b+6),(b+3,b,b+4,b+7),(b+4,b+5,b+6,b+7)]
for c,(V,F) in kum.items(): jaring('org',V,F,bahan('o'+c,c,.8,0,0,1,0))
# bumbung petak utama
for i in range(9):
    x=-24+i*6; Q=[(x+3*math.cos(math.pi*j/12),1.0*math.sin(math.pi*j/12)) for j in range(13)]
    jaring('bmb',[(a,30.5,16.6+z) for a,z in Q]+[(a,45.5,15.2+z) for a,z in Q],[(j,j+1,14+j,13+j) for j in range(12)],bb,True).modifiers.new('s','SOLIDIFY').thickness=.18
for i in range(10): tiub([(-27+i*6,44,8),(-27+i*6,44,15.4)],.2,bb); tiub([(-27+i*6,44,12),(-27+i*6,31,16.6)],.11,bb)
# menara lampu
for x,y in((-47,33),(47,33),(-61,-6),(61,-6)):
    for sx in(-1,1):
        for sy in(-1,1): tiub([(x+sx*1.7,y+sy*1.7,0),(x+sx*.8,y+sy*.8,37)],.14,bs,n=1)
    for k in range(11):
        z=k*3.3; w=1.7-.9*k/11; tiub([(x-w,y-w,z),(x+w*.95,y-w*.95,z+3.3)],.08,bs,n=1); tiub([(x+w,y-w,z),(x-w*.95,y-w*.95,z+3.3)],.08,bs,n=1)
    s=ada(); kotak(-3.6,3.6,-.2,.2,-2.6,2.6,bs)
    for a in range(6):
        for b in range(4): larik([(0,0),(.42,0)],lm,14,di=(0,0,0)).matrix_world=__import__('mathutils').Matrix.Translation((-2.9+a*1.16,-.24,-1.9+b*1.26))@__import__('mathutils').Matrix.Rotation(math.pi/2,4,'X')
    e=kumpul((-.0,0,0),(x,y,39),s); e.rotation_euler=(.35,0,math.atan2(-x,y+8)*-1 if False else math.atan2(x,abs(y)+45)*-1)
    lampu('SPOT',(x*.97,y*.95,39),(x*.1,0,0),60000,'#fff0d2',1.2,spot_size=1.5,spot_blend=.8)
# pentas di tengah padang dengan jata bendera
kotak(-6,6,3,9,0,1.1,bb); kotak(-6.2,6.2,2.8,9.2,1.05,1.2,ems); kotak(-1.5,1.5,1.4,3,0,.6,bb)
fl=bahanImej('bd','bendera.tex.png',.8,.12)
tiub([(0,8,1),(0,8,17)],.13,bb); helai(lambda u,w:(.15+8*u,8+.45*u*math.sin(u*9+w),12.7+4*w-.7*u**1.6),50,20,fl,.02)
for i in range(14):
    x=-26+i*4; tiub([(x,38.5,15),(x,38.5,20.5)],.05,bb)
    helai(lambda u,w:(x+2.4*u,38.5+.15*u*math.sin(u*9+w+i),19.1+1.2*w-.3*u),14,4,fl,.01)
kotak(-400,400,-400,500,-.4,-.02,bahan('tanah','#142019',.9,0,0,1,.2)); hj=bahan('hj','#0c1a1b',.95,0,0,1,.3)
for i in range(50): rimbun(-190+i*7.6,130+random.uniform(-9,9),3,random.uniform(9,14),hj,seed=i,rz=.9,kasar=.25)
langit([(0,'#ffb274'),(.05,'#e08d62'),(.13,'#93606a'),(.27,'#3f506c'),(.5,'#153c50'),(.9,'#08222e')],.75,(.35,1,.06),'#ffab5c',.5,.85,'#3d3440')
siap('t5-b05',(-13,-49,19),(1,10,12.2),25,ev=.05,shift=.03)
