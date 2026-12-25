from lib import *
import os; mula()
kayu=bahan('kayu','#7a4424',.55,0,.5,3,.4,regang=(1,1,9)); gelap=bahan('gelap','#3a2013',.6,0,.4,4,.3); emas=bahan('emas','#b9853c',.35,.8,.2,9,.2)
atap=bahan('atap','#5b4034',.6,0,.6,5,.45); lampuT=bahan('tingkap','#ffca7a',.5,0,0,1,0,'#ff8f35',3.2); batu=bahan('batu','#8b7f70',.8,0,.6,6,.25); rumput=bahan('rumput','#1c2a17',.95,0,1,3,.5)
# sirap atap: jalur mendatar mengikut ketinggian
t=atap.node_tree; b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED'); br=t.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=.42; br.inputs['Row Height'].default_value=.26; br.inputs['Mortar Size'].default_value=.03
tc=t.nodes.new('ShaderNodeTexCoord'); sp=t.nodes.new('ShaderNodeSeparateXYZ'); cb=t.nodes.new('ShaderNodeCombineXYZ'); ad=t.nodes.new('ShaderNodeMath'); t.links.new(tc.outputs['Object'],sp.inputs[0]); t.links.new(sp.outputs[0],ad.inputs[0]); t.links.new(sp.outputs[1],ad.inputs[1]); t.links.new(ad.outputs[0],cb.inputs[0]); t.links.new(sp.outputs[2],cb.inputs[1]); t.links.new(cb.outputs[0],br.inputs['Vector'])
bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.9; bp.inputs['Distance'].default_value=.06; bp.invert=True; t.links.new(next(o for o in br.outputs if o.type=='VALUE'),bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal'])
def limas(X,Y,x,y,z0,z1,n=10,dy=0):  # atap limas melengkung
    v=[];f=[]
    for i in range(n+1):
        s=i/n; a=X+(x-X)*s; c=Y+(y-Y)*s; z=z0+(z1-z0)*s**1.35; k=.35*(1-s)**3
        v+=[(-a,-c+dy,z+k),(a,-c+dy,z+k),(a,c+dy,z+k),(-a,c+dy,z+k)]
    for i in range(n):
        for j in range(4): q=(j+1)%4; f.append((4*i+j,4*i+q,4*i+4+q,4*i+4+j))
    f.append((4*n,4*n+1,4*n+2,4*n+3)); f.append((3,2,1,0)); jaring('atap',v,f,atap)
    kotak(-X,X,-Y+dy-.05,-Y+dy+.1,z0+.05,z0+.42,emas)
def tebar(cx,w,y0,y1,z0,z1,n=9,badan=True):  # bumbung tebar layar, rabung ikut y
    v=[];f=[];pr=[]
    for i in range(-n,n+1):
        s=1-abs(i)/n; pr.append((cx+w*i/n,z0+(z1-z0)*s**1.3))
    for y in (y0,y1): v+=[(x,y,z) for x,z in pr]
    m=len(pr); f=[(i,i+1,m+i+1,m+i) for i in range(m-1)]
    o=jaring('t',v,f,atap); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.18
    # tebar layar berukir + papan pemeles
    d=[(x,z-.12) for x,z in pr]; jaring('muka',[(x,y0+.55,z) for x,z in d],[tuple(range(m))],kayu)
    for i in range(m-1):
        (x0,a),(x1,c)=pr[i],pr[i+1]; jaring('pm',[(x0,y0-.03,a-.34),(x1,y0-.03,c-.34),(x1,y0-.03,c+.1),(x0,y0-.03,a+.1)],[(0,1,2,3)],emas)
    for k in range(5):
        a=math.pi*(k+.5)/5; r=w*.30; jaring('uk',[(cx,y0+.5,z0+.28),(cx+r*math.cos(a-.22),y0+.5,z0+.28+r*.95*math.sin(a-.22)),(cx+r*1.18*math.cos(a),y0+.5,z0+.28+r*1.12*math.sin(a)),(cx+r*math.cos(a+.22),y0+.5,z0+.28+r*.95*math.sin(a+.22))],[(0,1,2,3)],lampuT)
    larik([(.09,0),(.16,.25),(.05,.45),(.10,.62),(0,1.25)],emas,12,di=(cx,y0+.05,z1))
Z=2.5
kotak(-23,23,-7,7,Z-.35,Z,gelap); kotak(-22,22,-6,6,Z,Z+3.1,kayu)
for i in range(24):
    x=-22+i*44/23
    for y in(-6.6,-2,3): kotak(x-.17,x+.17,y-.17,y+.17,0,Z,gelap)
def tingkap(x,y,z,w=.62,h=1.5):
    kotak(x-w,x+w,y-.05,y+.02,z,z+h,lampuT); 
    for k in range(-2,3): kotak(x+k*w/2.3-.035,x+k*w/2.3+.035,y-.12,y-.04,z,z+h,gelap)
    kotak(x-w-.12,x+w+.12,y-.16,y-.02,z+h,z+h+.13,emas); kotak(x-w-.12,x+w+.12,y-.16,y-.02,z-.13,z,emas); kotak(x-w,x+w,y-.13,y-.05,z+h*.42,z+h*.42+.07,gelap)
for i in range(22): tingkap(-21+i*2,-6,Z+.95)
limas(24.5,8.6,16.5,4.4,Z+3.0,Z+6.1); kotak(-16,16,-4,4,Z+5.8,Z+7.7,kayu)
for i in range(16): tingkap(-15+i*2,-4,Z+6.45,.55,.8)
limas(18,5.9,10.4,2.8,Z+7.5,Z+10.1); kotak(-9.8,9.8,-2.5,2.5,Z+9.9,Z+11.5,kayu)
for i in range(10): tingkap(-8.6+i*1.91,-2.5,Z+10.4,.5,.7)
limas(11.6,4.2,8.6,.05,Z+11.3,Z+14.6)
for x in(-8.6,8.6): larik([(.12,0),(.24,.4),(.07,.7),(.15,.95),(0,2.)],emas,12,di=(x,0,Z+14.5))
for i in range(7):
    cx=(i-3)*6.1; w=2.0 if i!=3 else 2.7; y=-10.2 if i!=3 else -11.6; h=0 if i!=3 else .9
    kotak(cx-w,cx+w,y,-6,Z-.3,Z,gelap)
    for sx in(-1,1):
        for yy in(y+.15,-6.6): kotak(cx+sx*(w-.14)-.14,cx+sx*(w-.14)+.14,yy-.14,yy+.14,0,Z+2.9+h,gelap)
        for k in range(8): yy=y+.3+k*(-6.4-y)/8; kotak(cx+sx*(w-.1)-.04,cx+sx*(w-.1)+.04,yy-.04,yy+.04,Z,Z+.8,kayu)
        kotak(cx+sx*(w-.1)-.07,cx+sx*(w-.1)+.07,y,-6,Z+.8,Z+.92,emas)
    if i!=3:
        kotak(cx-w,cx+w,y,y+.12,Z+.8,Z+.92,emas)
        for k in range(12): x=cx-w+.15+k*(2*w-.3)/11; kotak(x-.04,x+.04,y,y+.08,Z,Z+.8,kayu)
    tebar(cx,w+.75,y-.7,-5,Z+2.7+h,Z+5.3+h*1.6)
    lampu('POINT',(cx,y+2.2,Z+2.5+h),(cx,y,Z),70,'#ff9b45',.25)
for k in range(11): kotak(-1.9-k*.05,1.9+k*.05,-11.7-k*.34-.34,-11.7-k*.34,0,Z-k*Z/11,batu)
for k in range(-11,12,2): lampu('POINT',(k*2,-6.4,Z-.7),(0,0,0),14,'#ff9b45',.2)
kotak(-200,200,-17.2,300,-.3,0,rumput); kotak(-200,200,-17.7,-17.2,-.9,.12,batu); kotak(-2.4,2.4,-17.3,-14.8,-.2,.03,batu)
air((0,-117.7,-.55),(260,100),bump=.10,skala=(.55,2.6,1))
daun=bahan('daun','#12201a',.6,0,0,1,.2); batang=bahan('batang','#33251c',.9,0,.6,6,.3)
def nyiur(x,y,h,c,a0):
    v=[];n=14;f=[]
    for i in range(n+1):
        s=i/n; r=.26*(1-.5*s); X=x+c*s*s; 
        for j in range(8): a=j*math.pi/4; v.append((X+r*math.cos(a),y+r*math.sin(a),h*s))
    for i in range(n):
        for j in range(8): q=(j+1)%8; f.append((8*i+j,8*i+q,8*i+8+q,8*i+8+j))
    jaring('btg',v,f,batang,True); v=[];f=[]
    for p in range(19):
        a=a0+p*2.4; L=random.uniform(3.6,4.9); up=random.uniform(.05,.95); P=[]
        for i in range(17): s=i/16; d=L*s; P.append(Vector((x+c+math.cos(a)*d*(1-.12*s),y+math.sin(a)*d*(1-.12*s),h+up*L*s*.75-L*.75*s*s*(1.15-.35*up))))
        sd=Vector((-math.sin(a),math.cos(a),0))
        for i in range(16):
            for q in range(3):
                b0=P[i].lerp(P[i+1],q/3); s=(i+q/3)/16; l=1.05*math.sin(math.pi*min(1,s*.93+.09))**.7
                for sg in(-1,1):
                    dr=(P[i+1]-P[i]).normalized(); tip=b0+sd*sg*l*.75+dr*l*.55+Vector((0,0,-l*.5)); k=len(v); v+=[b0-dr*.045,b0+dr*.045,tip]; f.append((k,k+1,k+2))
    jaring('daun',v,f,daun)
for q in [(-28,-3,17,-1.4,0),(-25.5,-8,12.5,-1.2,1),(16.8,-14,13,1.8,2),(20,-11,17,1.4,3),(-28,14,20,1,2),(27,16,22,-1,1),(12,26,23,1,1),(-13,28,21,-1,4)]: nyiur(*q)
langit([(0,'#ffb869'),(.05,'#f0925a'),(.13,'#b06a62'),(.26,'#5a5a70'),(.48,'#1d4256'),(.9,'#08202b')],.95,(.2,1,.05),'#ffab5c',.6,.8,'#4a3440')
lampu('SUN',(-60,-34,20),(0,0,5),3.4,'#ff9d5c',.05); lampu('AREA',(18,-60,30),(0,0,7),15000,'#8dbbd6',34)
render(DIR+(sys.argv[3]+'/' if len(sys.argv)>3 else '')+'t4-b01.png',(-31,-47,3.4),(-1.2,-1,6.6),35,SM,SK,ev=.25,shift=.06)
