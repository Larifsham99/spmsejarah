from lib import *
mula(); random.seed(3)
kayu=bahan('kayu','#4a3324',.85,0,.7,5,.45,regang=(3,3,.6)); dind=bahan('dind','#7a5638',.8,0,.5,3,.35,regang=(6,6,.7)); zink=bahan('zink','#6f7776',.42,.6,.2,2,.35); dawai=bahan('dawai','#8b8882',.35,.9,0,1,0); tg=bahan('t','#ffca7a',.5,0,0,1,0,'#ff9436',4.5); tanah=bahan('tanah','#4d3a2a',.9,0,.9,1.2,.35)
helai(lambda u,v:(-90+180*u,-22+190*v,.10*math.sin(u*60)*math.sin(v*44)),160,160,tanah,0)
def rumah(x,y,r=0,w=3.1,d=3.6):
    s=ada(); kotak(-w,w,-d,d,.0,2.9,dind)
    for sg in(-1,1): jaring('b',[(-w-.6,sg*(d+.7),2.65),(w+.6,sg*(d+.7),2.65),(w+.6,0,4.7),(-w-.6,0,4.7)],[(0,1,2,3)],zink).modifiers.new('s','SOLIDIFY').thickness=.06
    for sx in(-w,w): jaring('g',[(sx,-d,2.8),(sx,d,2.8),(sx,0,4.65)],[(0,1,2)],dind)
    for k in range(18): xx=-w-.6+k*(2*w+1.2)/17; tiub([(xx,-d-.7,2.70),(xx,0,4.75)],.035,zink,n=1)
    for x0 in(-w*.62,w*.62): kotak(x0-.55,x0+.55,-d-.06,-d,1.1,2.1,tg); kotak(x0-.04,x0+.04,-d-.1,-d-.05,1.1,2.1,kayu); kotak(x0-.55,x0+.55,-d-.1,-d-.05,1.57,1.63,kayu)
    kotak(-.45,.45,-d-.05,-d,0,2.05,kayu); kumpul((0,0,r),(x,y,0),s)
for i,(x,y) in enumerate([(-9,8),(0,10),(9.2,8.5),(-15,22),(-5.2,24),(5,23),(15,24),(-22,40),(-10,40),(1,41),(12,40),(24,41)]): rumah(x,y,random.uniform(-.06,.06))
for x in(-7,4.6): lampu('POINT',(x,2,2.2),(0,0,0),90,'#ff9b45',.2)
# pagar
def pagar(y,x0,x1,jr=2.6,H=3.1):
    n=int((x1-x0)/jr); ps=[(x0+i*jr,random.uniform(-.05,.05)) for i in range(n+1)]
    for x,l in ps:
        larik([(.095,-.3),(.085,H),(0,H+.02)],kayu,10,di=(x,y,0)); tiub([(x,y,H-.05),(x+l*.4,y-.62,H+.62)],.055,kayu)
    lv=[(z,0) for z in(.35,.8,1.25,1.7,2.15,2.6,3.0)]+[(H+.22,-.24),(H+.5,-.52)]
    for z,dy in lv:
        pts=[]
        for i in range(n):
            xa,xb=ps[i][0],ps[i+1][0]
            for k in range(10): t=k/10; pts.append((xa+(xb-xa)*t,y-.09+dy,z-.05*math.sin(math.pi*t)*(1+.5*math.sin(i*3+z))))
        tiub(pts,.0085,dawai,n=1); tiub([(a+.0,b+.014*math.sin(i*2.2),c+.014*math.cos(i*2.2)) for i,(a,b,c) in enumerate(pts)],.007,dawai,n=1)
        x=x0+.1
        while x<x1-.2:
            i=min(int((x-x0)/jr*10),len(pts)-1); q=pts[i]; zz=q[2]
            for a in(.6,2.2): tiub([(x-.05*math.cos(a),y-.09+dy-.04,zz-.075*math.sin(a)),(x+.05*math.cos(a),y-.09+dy+.04,zz+.075*math.sin(a))],.0065,dawai,n=1)
            tiub([(x-.02,y-.09+dy,zz),(x+.02,y-.09+dy,zz)],.017,dawai,n=1); x+=.3
pagar(-6.2,-7.9,7.9)
# menara kawal
X,Y=6.6,30
for sx in(-1,1):
    for sy in(-1,1): tiub([(X+sx*2,Y+sy*2,0),(X+sx*1.4,Y+sy*1.4,11)],.16,kayu)
    for z in(0,3.6,7.2): tiub([(X-1.9,Y-1.9,z+.3),(X+1.6,Y-1.6,z+3.6)],.08,kayu); tiub([(X+1.9,Y-1.9,z+.3),(X-1.6,Y-1.6,z+3.6)],.08,kayu)
kotak(X-2,X+2,Y-2,Y+2,10.9,11.1,kayu); kotak(X-1.9,X+1.9,Y-1.9,Y+1.9,11.1,12.1,dind)
for sx in(-1.7,1.7): 
    for sy in(-1.7,1.7): kotak(X+sx-.08,X+sx+.08,Y+sy-.08,Y+sy+.08,12,13.8,kayu)
larik([(3.1,13.7),(0,15.3)],zink,4,di=(X,Y,0),halus=False); lampu('POINT',(X,Y,13.2),(0,0,0),160,'#ffc27a',.2)
hj=bahan('hutan','#14221c',.9,0,0,1,.3)
for i in range(46): rimbun(-90+i*4+random.uniform(-2,2),88+random.uniform(-8,8),4+random.uniform(0,3),random.uniform(5,8.5),hj,seed=i,rz=1.2,kasar=.3)
langit(SENJA,.75,(-.25,1,.06),'#ffab5c',.55,.85,'#4a3440'); lampu('SUN',(-22,70,12),(0,0,0),3.6,'#ff9d5c',.03); lampu('AREA',(8,-24,14),(0,0,2),5200,'#8dbbd6',12)
kabus(48,-120,120,0,12,'#d98f62',.5,.55); kabus(16,-120,120,0,4.5,'#c98560',.25,.5)
siap('t4-b06',(-2.6,-15.2,1.75),(.35,0,3.35),33,dof=((0,-6.2,2),3.2),ev=.45,shift=.04)
