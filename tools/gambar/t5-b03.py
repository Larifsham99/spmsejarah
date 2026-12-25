from lib import *
mula()
pt=bahan('putih','#e4dccb',.6,0,.2,3,.08); gl=bahan('kaca','#14252c',.12,.3,0,1,0); tg=bahan('t','#ffca7a',.5,0,0,1,0,'#ff9f45',1.5); tg2=bahan('t2','#ffca7a',.5,0,0,1,0,'#ffb765',.5); rm=bahan('rumput','#1f3a22',.95,0,1,5,.4); jl=bahan('jalan','#3a4043',.35,0,.2,3,.2)
# menara 17 tingkat dengan muka berpetak
X0,X1,Y0,Y1=-5.6,5.6,6,15; N=17; h=2.35; B=4.5
kotak(X0+.55,X1-.55,Y0+.55,Y1-.55,0,B+N*h,gl)
sel=11
for k in range(N):
    z=B+k*h; kotak(X0+.1,X1-.1,Y0+.1,Y1-.1,z-.12,z+.12,pt)
    for i in range(sel):
        x=X0+.1+(i+.5)*(X1-X0-.2)/sel
        if random.random()<.55: kotak(x-.42,x+.42,Y0+.5,Y0+.54,z+.3,z+h-.35,random.choice([tg,tg2,tg2]))
        w=(X1-X0-.2)/sel/2
        # bingkai nanas: sirip menonjol berbentuk V
        for a,b in(((x-w,z+.1),(x,z+h*.36)),((x,z+h*.36),(x+w,z+.1)),((x-w,z+h-.1),(x,z+h*.74)),((x,z+h*.74),(x+w,z+h-.1))):
            jaring('sf',[(a[0],Y0+.45,a[1]),(b[0],Y0+.45,b[1]),(b[0],Y0-.12,b[1]),(a[0],Y0-.12,a[1])],[(0,1,2,3)],pt).modifiers.new('s','SOLIDIFY').thickness=.13
        kotak(x-w-.07,x-w+.07,Y0-.15,Y0+.5,z,z+h,pt)
    kotak(X1-.17,X1-.03,Y0-.15,Y0+.5,z,z+h,pt)
    for i in range(9):
        y=Y0+.1+(i+.5)*(Y1-Y0-.2)/9; w=(Y1-Y0-.2)/18
        if random.random()<.5: kotak(X0+.5,X0+.54,y-.4,y+.4,z+.3,z+h-.35,random.choice([tg,tg2,tg2]))
        for a,b in(((y-w,z+.1),(y,z+h*.36)),((y,z+h*.36),(y+w,z+.1)),((y-w,z+h-.1),(y,z+h*.74)),((y,z+h*.74),(y+w,z+h-.1))):
            jaring('sf',[(X0+.45,a[0],a[1]),(X0+.45,b[0],b[1]),(X0-.12,b[0],b[1]),(X0-.12,a[0],a[1])],[(0,1,2,3)],pt).modifiers.new('s','SOLIDIFY').thickness=.13
        kotak(X0-.15,X0+.5,y-w-.07,y-w+.07,z,z+h,pt)
T=B+N*h; kotak(X0-.25,X1+.25,Y0-.25,Y1+.25,T-.15,T+.5,pt); kotak(X0+1,X1-1,Y0+1.2,Y1-1,T+.5,T+3,pt); kotak(X0-.6,X1+.6,Y0-.6,Y1+.6,T+3,T+3.4,pt)
# bangunan utama rendah dengan bumbung segi tiga
A0,A1=-26,30; kotak(A0+.6,A1-.6,-6.5,5.5,0,5.6,gl); kotak(A0,A1,-7.6,6,5.5,6.1,pt); kotak(A0,A1,-7.6,6,-.2,.35,pt)
n=28
for i in range(n+1): x=A0+.3+i*(A1-A0-.6)/n; kotak(x-.14,x+.14,-7.5,-6.4,0,5.6,pt)
for i in range(n): x=A0+.3+(i+.5)*(A1-A0-.6)/n; kotak(x-.8,x+.8,-6.56,-6.5,.5,5.2,tg2 if i%3 else tg)
m=11
for i in range(m):
    xa=A0+5+i*4.2; xm=xa+2.1; xb=xa+4.2
    for yy in(-7.6,): jaring('sg',[(xa,yy,6.1),(xb,yy,6.1),(xm,yy+3.4,12.2)],[(0,1,2)],pt).modifiers.new('s','SOLIDIFY').thickness=.12
    jaring('sg2',[(xa,-7.6,6.1),(xm,-4.2,12.2),(xa,3.5,6.1)],[(0,1,2)],pt); jaring('sg3',[(xb,-7.6,6.1),(xb,3.5,6.1),(xm,-4.2,12.2)],[(0,1,2)],pt); jaring('sg4',[(xa,3.5,6.1),(xm,-4.2,12.2),(xb,3.5,6.1)],[(0,1,2)],pt)
    jaring('gls',[(xa+.75,-7.52,6.45),(xb-.75,-7.52,6.45),(xm,-5.5,10.0)],[(0,1,2)],tg2)
kotak(-300,300,-70,300,-.5,-.2,rm); 
air((0,-34,-.12),(60,14),'#04161c',.05,(.5,1.6,1),.03); kotak(-70,70,-20,-19.2,-.3,.1,pt); kotak(-70,70,-19.2,-10.5,-.25,-.1,jl)
hj=bahan('pokok','#122119',.9,0,.8,3,.4)
for x,y,r in((-25,-9,3),(-30,4,5),(-22,16,6),(27,14,6),(32,-8,3.4),(20,20,6),(-14,24,6),(38,8,6)): rimbun(x,y,r*.8,r,hj,seed=x,kasar=.7)
for x in range(-24,31,6): lampu('SPOT',(x,-12,.2),(x,-5,9),420,'#ffc88a',.3,spot_size=1.4,spot_blend=1)
for x in(-9,0,9): lampu('SPOT',(x*1.4,-9,8),(x*.3,6,30),7500,'#ffd3a0',.5,spot_size=1.0,spot_blend=1)
langit(SENJA,.7,(.5,1,.05),'#ffab5c',.5,.8,'#4a3440'); lampu('SUN',(-50,-40,22),(0,0,10),1.5,'#ff9d5c',.05); lampu('AREA',(-30,-50,40),(0,0,20),12000,'#8dbbd6',30)
siap('t5-b03',(-22,-60,3.2),(-.6,0,20.5),31,ev=.3,shift=.05)
