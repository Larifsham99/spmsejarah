# Alat kongsi Blender untuk gambar bab. Lihat README.md dalam folder ini.
import bpy, math, sys, random
from mathutils import Vector
random.seed(4)
W,H=936,1200
def mula():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def hexc(h,a=1):
    f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in (1,3,5))+(a,)
def bahan(n,w,kasar=.6,logam=0,bump=0,skala=8,kontras=.35,sinar=None,kuat=0,sheen=0,regang=(1,1,1),transm=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED')
    c=hexc(w); b.inputs['Base Color'].default_value=c; b.inputs['Roughness'].default_value=kasar; b.inputs['Metallic'].default_value=logam
    if sheen: b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Roughness'].default_value=.35
    if sinar: b.inputs['Emission Color'].default_value=hexc(sinar); b.inputs['Emission Strength'].default_value=kuat
    if bump or kontras:
        tc=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=regang
        no=t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=skala; no.inputs['Detail'].default_value=7
        t.links.new(tc.outputs['Object'],mp.inputs[0]); t.links.new(mp.outputs[0],no.inputs['Vector'])
        r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.72
        r.color_ramp.elements[0].color=tuple(x*(1-kontras) for x in c[:3])+(1,); r.color_ramp.elements[1].color=tuple(min(1,x*(1+kontras)) for x in c[:3])+(1,)
        fac=next(o for o in no.outputs if o.type=='VALUE'); t.links.new(fac,r.inputs[0]); t.links.new(r.outputs[0],b.inputs['Base Color'])
        if bump:
            bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.05
            t.links.new(fac,bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal'])
    return m
def jaring(n,v,f,m,halus=False):
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(o)
    me.materials.append(m)
    if halus: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def kotak(x0,x1,y0,y1,z0,z1,m,serong=0):
    v=[(x,y,z) for z in(z0,z1) for y in(y0,y1) for x in(x0,x1)]
    o=jaring('k',v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],m)
    if serong: q=o.modifiers.new('b','BEVEL'); q.width=serong; q.segments=3
    return o
def larik(p,m,n=48,ex=1,ey=1,di=(0,0,0),halus=True):  # profil [(r,z)]
    v=[];f=[]
    for r,z in p:
        for i in range(n): a=2*math.pi*i/n; v.append((di[0]+r*ex*math.cos(a),di[1]+r*ey*math.sin(a),di[2]+z))
    for j in range(len(p)-1):
        for i in range(n): k=(i+1)%n; f.append((j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i))
    return jaring('l',v,f,m,halus)
def panel(luar,lubang,tebal,m,di=(0,0,0),putar=0):  # poligon tegak (x,z) berlubang
    c=bpy.data.curves.new('p','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=tebal/2
    for s in [luar]+lubang:
        sp=c.splines.new('POLY'); sp.points.add(len(s)-1); sp.use_cyclic_u=True
        for q,(x,y) in zip(sp.points,s): q.co=(x,y,0,1)
    o=bpy.data.objects.new('p',c); bpy.context.scene.collection.objects.link(o); c.materials.append(m)
    o.rotation_euler=(math.pi/2,0,putar); o.location=di; return o
def lampu(t,di,ke,kuasa,w,saiz=1,**k):
    l=bpy.data.lights.new('l',t); l.energy=kuasa; l.color=hexc(w)[:3]
    if t=='AREA': l.size=saiz
    elif t=='SUN': l.angle=saiz
    else: l.shadow_soft_size=saiz
    for a,b in k.items(): setattr(l,a,b)
    o=bpy.data.objects.new('l',l); o.location=di; bpy.context.scene.collection.objects.link(o)
    o.rotation_euler=(Vector(ke)-Vector(di)).to_track_quat('-Z','Y').to_euler(); return o
def langit(henti,kuat=1,arah=None,cahaya='#ffb060',kc=0,awan=.5,warnaAwan='#5b3b46',skala=3.2):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; t=w.node_tree; N=t.nodes; L=t.links
    bg=next(x for x in N if x.type=='BACKGROUND'); tc=N.new('ShaderNodeTexCoord'); se=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'],se.inputs[0])
    r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    for i,(p,c) in enumerate(henti):
        q=e[i] if i<2 else e.new(p); q.position=p; q.color=hexc(c)
    L.new(se.outputs[2],r.inputs[0]); col=r.outputs[0]
    def mt(op,a,b=None,cl=False):
        m=N.new('ShaderNodeMath'); m.operation=op; m.use_clamp=cl
        for i,x in enumerate((a,b)):
            if x is None: continue
            if isinstance(x,(int,float)): m.inputs[i].default_value=x
            else: L.new(x,m.inputs[i])
        return m.outputs[0]
    def mix(f,a,b,mode='MIX'):
        m=N.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type=mode; s=[i for i in m.inputs if i.type=='RGBA']; fi=[i for i in m.inputs if i.type=='VALUE'][0]
        L.new(f,fi) if not isinstance(f,(int,float)) else setattr(fi,'default_value',f)
        for i,x in zip(s,(a,b)): 
            if isinstance(x,tuple): i.default_value=x
            else: L.new(x,i)
        return [o for o in m.outputs if o.type=='RGBA'][0]
    g=None
    if arah:
        d=N.new('ShaderNodeVectorMath'); d.operation='DOT_PRODUCT'; L.new(tc.outputs['Generated'],d.inputs[0]); d.inputs[1].default_value=Vector(arah).normalized()
        dv=[o for o in d.outputs if o.type=='VALUE'][0]; g=mt('POWER',mt('MAXIMUM',dv,0.),14.)
    if awan:
        # unjur ke satah awan
        z=mt('ADD',mt('MAXIMUM',se.outputs[2],0.),.12); cb=N.new('ShaderNodeCombineXYZ'); L.new(mt('DIVIDE',se.outputs[0],z),cb.inputs[0]); L.new(mt('MULTIPLY',mt('DIVIDE',se.outputs[1],z),1.7),cb.inputs[1])
        no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=skala*.3; no.inputs['Detail'].default_value=9; no.inputs['Roughness'].default_value=.58; L.new(cb.outputs[0],no.inputs['Vector'])
        fv=next(o for o in no.outputs if o.type=='VALUE'); a=mt('MULTIPLY',mt('SUBTRACT',fv,.5),4.,True); a=mt('MULTIPLY',a,awan)
        cw=hexc(warnaAwan); cc=mix(g,cw,hexc(cahaya)) if g else cw
        col=mix(a,col,cc)
    if g and kc:
        col=mix(mt('MULTIPLY',g,kc,True),col,hexc(cahaya),'ADD')
    L.new(col,bg.inputs[0]); bg.inputs[1].default_value=kuat
def air(di,saiz,w='#04161c',bump=.12,skala=(1.2,5,1),kasar=.04):
    m=bahan('air',w,kasar,0,0,1,0); t=m.node_tree; b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED')
    tc=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=skala; no=t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=1; no.inputs['Detail'].default_value=4
    bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.1
    t.links.new(tc.outputs['Object'],mp.inputs[0]); t.links.new(mp.outputs[0],no.inputs['Vector']); t.links.new(next(o for o in no.outputs if o.type=='VALUE'),bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal'])
    x,y,z=di; return kotak(x-saiz[0],x+saiz[0],y-saiz[1],y+saiz[1],z-.2,z,m)
def render(nama,mata,ke,lensa,sampel=96,sk=1.,dof=None,ev=0,shift=0,rupa='AgX - Medium High Contrast'):
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.lens=lensa; c.sensor_fit='VERTICAL'; c.sensor_height=30; c.shift_y=shift; c.clip_end=5000
    o=bpy.data.objects.new('c',c); s.collection.objects.link(o); o.location=mata; o.rotation_euler=(Vector(ke)-Vector(mata)).to_track_quat('-Z','Y').to_euler(); s.camera=o
    if dof: c.dof.use_dof=True; c.dof.focus_distance=(Vector(dof[0])-Vector(mata)).length; c.dof.aperture_fstop=dof[1]
    s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=sampel; s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'; s.cycles.max_bounces=6; s.cycles.sample_clamp_indirect=6
    s.render.resolution_x=int(W*sk); s.render.resolution_y=int(H*sk); s.view_settings.view_transform='AgX'
    try: s.view_settings.look=rupa
    except Exception as e: print(e)
    s.view_settings.exposure=ev; s.render.image_settings.file_format='PNG'; s.render.filepath=nama; bpy.ops.render.render(write_still=True)
SK=float(sys.argv[1]) if len(sys.argv)>1 else .4; SM=int(sys.argv[2]) if len(sys.argv)>2 else 24
import os
DIR=os.path.dirname(os.path.abspath(__file__))+'/'
def P(m): return next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
def bahanImej(n,f,kasar=.8,lut=0):
    m=bahan(n,'#ffffff',kasar,0,0,1,0); t=m.node_tree; i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(DIR+f); t.links.new(i.outputs[0],P(m).inputs['Base Color'])
    if lut: P(m).inputs['Transmission Weight'].default_value=0; t.links.new(i.outputs[0],P(m).inputs['Emission Color']); P(m).inputs['Emission Strength'].default_value=lut
    return m
def helai(fn,nx,ny,m,tebal=.004):  # fn(u,v)->xyz, dengan UV
    v=[fn(i/nx,j/ny) for j in range(ny+1) for i in range(nx+1)]; f=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    o=jaring('h',v,f,m,True); uv=o.data.uv_layers.new(name='u')
    for l in o.data.loops: k=l.vertex_index; uv.data[l.index].uv=((k%(nx+1))/nx,(k//(nx+1))/ny)
    if tebal: s=o.modifiers.new('s','SOLIDIFY'); s.thickness=tebal
    return o
def tiub(pts,r,m,licin=False,n=3):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=n; c.use_fill_caps=True
    if licin: s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=4
    else: s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for q,p in zip(s.points,pts): q.co=(*p,1)
    o=bpy.data.objects.new('t',c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
def teks(t,di,saiz,m,putar=(math.pi/2,0,0),tebal=.005):
    c=bpy.data.curves.new('x','FONT'); c.body=t; c.size=saiz; c.extrude=tebal; c.align_x='CENTER'; c.align_y='CENTER'; o=bpy.data.objects.new('x',c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); o.location=di; o.rotation_euler=putar; return o
def kumpul(putar=(0,0,0),di=(0,0,0),sejak=()):  # pusing semua objek baharu bersama
    e=bpy.data.objects.new('e',None); bpy.context.scene.collection.objects.link(e)
    for o in list(bpy.data.objects):
        if o.name not in sejak and o is not e and o.parent is None: o.parent=e
    e.rotation_euler=putar; e.location=di; return e
def ada(): return {o.name for o in bpy.data.objects}
def kabus(y,x0,x1,z0,z1,w,a,kuat=1):
    m=bpy.data.materials.new('kb'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); N=t.nodes.new; L=t.links.new
    o=N('ShaderNodeOutputMaterial'); mx=N('ShaderNodeMixShader'); tr=N('ShaderNodeBsdfTransparent'); em=N('ShaderNodeEmission'); em.inputs[0].default_value=hexc(w); em.inputs[1].default_value=kuat
    uv=N('ShaderNodeTexCoord'); se=N('ShaderNodeSeparateXYZ'); L(uv.outputs['UV'],se.inputs[0]); r=N('ShaderNodeValToRGB'); r.color_ramp.interpolation='EASE'; r.color_ramp.elements[0].color=(a,a,a,1); r.color_ramp.elements[1].color=(0,0,0,1)
    L(se.outputs[1],r.inputs[0]); L(r.outputs[0],mx.inputs[0]); L(tr.outputs[0],mx.inputs[1]); L(em.outputs[0],mx.inputs[2]); L(mx.outputs[0],o.inputs[0])
    return helai(lambda u,v:(x0+(x1-x0)*u,y,z0+(z1-z0)*v),1,1,m,0)
def palma(x,y,h,c,a0,daun,batang,L0=4.2,n=19,r0=.26,rapat=3,lebar=1.05,naik=(.05,.95)):
    v=[];k=14;f=[]
    for i in range(k+1):
        s=i/k; r=r0*(1-.45*s); X=x+c*s*s
        for j in range(8): a=j*math.pi/4; v.append((X+r*math.cos(a),y+r*math.sin(a),h*s))
    for i in range(k):
        for j in range(8): q=(j+1)%8; f.append((8*i+j,8*i+q,8*i+8+q,8*i+8+j))
    jaring('btg',v,f,batang,True); v=[];f=[]
    for p in range(n):
        a=a0+p*2.4; L=L0*random.uniform(.86,1.16); up=random.uniform(*naik); Q=[]
        for i in range(17): s=i/16; d=L*s; Q.append(Vector((x+c+math.cos(a)*d*(1-.12*s),y+math.sin(a)*d*(1-.12*s),h+up*L*s*.75-L*.75*s*s*(1.15-.35*up))))
        sd=Vector((-math.sin(a),math.cos(a),0))
        for i in range(16):
            for q in range(rapat):
                b0=Q[i].lerp(Q[i+1],q/rapat); s=(i+q/rapat)/16; l=lebar*math.sin(math.pi*min(1,s*.93+.09))**.7
                for sg in(-1,1):
                    dr=(Q[i+1]-Q[i]).normalized(); tip=b0+sd*sg*l*.75+dr*l*.55+Vector((0,0,-l*.5)); K=len(v); v+=[b0-dr*.045,b0+dr*.045,tip]; f.append((K,K+1,K+2))
    return jaring('daun',v,f,daun)
def rimbun(x,y,z,r,m,ry=1,rz=.8,seed=0,kasar=.45):
    from mathutils import noise
    v=[];f=[];a=28;b=14
    for j in range(b+1):
        for i in range(a):
            t=math.pi*j/b;p=2*math.pi*i/a; d=Vector((math.sin(t)*math.cos(p),math.sin(t)*math.sin(p),math.cos(t))); k=1+kasar*noise.noise(d*2.3+Vector((seed,seed*.7,0)))+kasar*.5*noise.noise(d*6+Vector((seed,0,0))); v.append((x+d.x*r*k,y+d.y*r*ry*k,z+d.z*r*rz*k))
    for j in range(b):
        for i in range(a): q=(i+1)%a; f.append((j*a+i,(j+1)*a+i,(j+1)*a+q,j*a+q))
    return jaring('rb',v,f,m,True)
def ladam(cx,z,w,h,n=22):
    r=w*1.12; zc=z+h; a0=-math.asin(math.sqrt(1-(w/r)**2)); Q=[(cx+w,z),(cx+w,zc+r*math.sin(a0))]
    for i in range(1,n): a=a0+(math.pi-2*a0)*i/n; Q.append((cx+r*math.cos(a),zc+r*math.sin(a)*1.12))
    return Q+[(cx-w,zc+r*math.sin(a0)),(cx-w,z)]
seg=lambda x0,x1,z0,z1:[(x0,z0),(x1,z0),(x1,z1),(x0,z1)]
def licin(Q,n=5):
    o=[]
    for i in range(len(Q)-1):
        p0,p1,p2,p3=Q[max(i-1,0)],Q[i],Q[i+1],Q[min(i+2,len(Q)-1)]
        for k in range(n):
            t=k/n; o.append(tuple(.5*((2*p1[c])+(-p0[c]+p2[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t*t+(-p0[c]+3*p1[c]-3*p2[c]+p3[c])*t**3) for c in(0,1)))
    return [(max(r,0),z) for r,z in o]+[Q[-1]]
def bilik(dind='#123f60',bidai=True,mejaW='#3b1d10',kunci=13,isi=190,rim=230,z=0,matahari=(-10,-3.3,5.8)):  # latar alam benda, sama dengan songkok
    meja=bahan('meja',mejaW,.32,0,.22,1.1,.55,regang=(1.2,14,1)); kotak(-9,9,-4.4,3.2,z-.3,z,meja,.05); kotak(-30,30,7,7.3,-6,14,bahan('dinding',dind,.9,0,.35,1.1,.12)); langit([(0,'#0a2028'),(1,'#0a2028')],.35,awan=0)
    if bidai:
        pp=bahan('papan','#111111',1,0,0,1,0)
        for k in range(15): o=kotak(-3,3,-.03,.03,-.115,.115,pp); o.location=(-7.4,-1.8,1.2+k*.36); o.rotation_euler=(.5,0,math.radians(-68))
    if kunci: lampu('SUN',matahari,(0,0,.4),kunci,'#ffb978',.012)
    if isi: lampu('AREA',(-4.2,-2.6,3.6),(0,0,.5),isi,'#ffd2a0',1.6)
    if rim: lampu('AREA',(5,3.6,3.4),(0,0,.8),rim,'#78bcd8',2.4)
    lampu('SPOT',(-2,2,5),(-.6,7,2.9),800,'#ff9f58',.8,spot_size=1.3,spot_blend=1); lampu('AREA',(0,2,9),(0,7,3),90,'#5fa6c4',4)
def siap(n,*a,**k): render(DIR+sys.argv[3]+'/'+n+'.png' if len(sys.argv)>3 else DIR+n+'.png',*a,sampel=SM,sk=SK,**k)
SENJA=[(0,'#ffb869'),(.05,'#f0925a'),(.13,'#b06a62'),(.26,'#5a5a70'),(.48,'#1d4256'),(.9,'#08202b')]
MALAM=[(0,'#4d7f94'),(.10,'#2d6078'),(.3,'#154058'),(.75,'#0a2636')]
