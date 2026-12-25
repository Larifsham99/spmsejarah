from lib import *
mula(); bilik(dind='#3a4a4a',isi=200,rim=360,mejaW='#6a5136')
br=bahan('biru','#2f7fc4',.42,0,.12,60,.06); pt=bahan('putih','#f4f1e8',.6,0,0,1,0); kv=bahan('kanvas','#5d6245',.9,0,.4,120,.15,sheen=.15); tl=bahan('tali','#2b2d22',.85,0,.2,80,.2); lg=bahan('logam','#b9bcb8',.25,1,0,1,0); kp=bahan('kapal','#7b6a4c',.85,0,.6,3,.3,regang=(1,10,10))
from mathutils import noise
def topi(r=1.0):
    V=[];F=[];A=128;B=40
    def pt3(t,a):  # t 0 puncak ke 1 tepi
        ca,sa=math.cos(a),math.sin(a); fr=max(0,-sa); bk=max(0,sa); sd=abs(ca)
        th=t*math.pi*.5; R=math.sin(th); h=math.cos(th)**.9
        x=1.0*R*ca*1.0; y=1.16*R*sa; z=.98*h
        drop=.30*sd**2.5+.20*bk**1.5+.02*fr; e=max(0,(t-.80)/.20); z-=drop*e*1.0
        fl=e**2*(.16*fr**1.2+.07*sd+.10*bk); x+=ca*fl; y+=sa*fl; return x,y,z
    for j in range(B+1):
        for i in range(A): V.append(pt3(max(.0001,j/B),i*math.tau/A))
    for j in range(B):
        for i in range(A): q=(i+1)%A; F.append((j*A+i,(j+1)*A+i,(j+1)*A+q,j*A+q))
    o=jaring('topi',V,F,br,True); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.05; s.offset=1
    tiub([pt3(1,i*math.tau/A) for i in range(A+1)],.036,br); return pt3
s=ada(); f=topi()
# huruf UN mengikut lengkung
o=teks('UN',(0,0,0),.52,pt,(math.pi/2,0,0),.004); bpy.context.view_layer.update()
c=o.data; c.offset=.012; dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
import bmesh
bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm,faces=bm.faces); bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=5,use_grid_fill=True)
for v in bm.verts:
    x,zz=v.co.x,v.co.y; a=-math.pi/2+x/1.02; t=.60-zz*.62; t=max(.05,min(.97,t)); q=Vector(f(t,a)); n=Vector((q.x,q.y/1.3,q.z*1.0)).normalized(); v.co=q+n*(.062)
bm.to_mesh(me); me.materials.clear(); me.materials.append(pt); o=bpy.data.objects.new('UN',me); bpy.context.scene.collection.objects.link(o)
for sx in(-1,1): tiub([(sx*1.03,.15,.02),(sx*1.12,-.1,-.24),(sx*.95,-.85,-.28),(sx*.45,-1.25,-.29),(sx*.12,-1.40,-.29)],.032,tl,True)
kotak(-.14,.14,-1.50,-1.33,-.31,-.23,lg,.02)
kumpul((.02,-.0,-.42),(-.05,.15,1.12),s)
# lipatan pakaian seragam dan peti kayu
for k in range(3):
    s=ada(); w,d=1.5-.04*k,1.25; V=[]
    o=kotak(-w,w,-d,d,0,.24,kv,.11); o.modifiers['b'].segments=6; m=o.modifiers.new('sb','SUBSURF'); m.levels=m.render_levels=0
    helai(lambda u,v:(-w*.97+2*w*.97*u,-d*.96+2*d*.96*v,.245+.018*noise.noise((u*5,v*4,k))),40,40,kv,.01); kumpul((0,0,-.35+.05*k),(0,.1,.02+.25*k),s)
s=ada(); kotak(-1.52,1.52,-.13,.13,0,.03,tl,.01); kumpul((0,0,-.25),(0,-.55,.79),s)
kt=bahan('peta','#e6d8b6',.9,0,.1,20,.06); s=ada(); larik([(.0,0),(.11,0),(.115,2.6),(0,2.6)],kt,32); larik([(.118,1.2),(.122,1.21),(.122,1.36),(.118,1.37)],bahan('rb','#8e1a16',.6,0,0,1,0),32); e=kumpul((0,0,0),(-.3,-1.75,.12),s); e.rotation_euler=(math.pi/2,0,1.25)
siap('t5-b09',(.5,-7.9,3.0),(.1,0,1.05),52,dof=((0,-1.0,1.7),2.4),ev=.4,shift=.06)
