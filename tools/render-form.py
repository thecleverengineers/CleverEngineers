import bpy, math, mathutils, sys
from mathutils import Vector
from math import sin, cos, pi
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=64
scene.cycles.use_denoising=False
scene.render.resolution_x=1050
scene.render.resolution_y=950
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
world=bpy.data.worlds.new('Studio') if not bpy.data.worlds else bpy.data.worlds[0]
scene.world=world
world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(0.30,0.37,0.60,1)
world.node_tree.nodes['Background'].inputs[1].default_value=0.32
def material(name,c,metal,rough):
 m=bpy.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*c,1)
 p.inputs['Metallic'].default_value=metal
 p.inputs['Roughness'].default_value=rough
 return m
chrome=material('Cobalt titanium',(.065,.19,.8),.88,.19)
p=chrome.node_tree.nodes.get('Principled BSDF')
p.inputs['Coat Weight'].default_value=.28
p.inputs['Coat Roughness'].default_value=.15
def curve(t):
 return Vector(((2+cos(3*t))*cos(2*t)/2.55,(2+cos(3*t))*sin(2*t)/2.55,sin(3*t)/2.55))
verts=[]; faces=[]
N=720; M=48
for i in range(N):
 t=2*pi*i/N
 c=curve(t)
 tangent=(curve(t+.0001)-curve(t-.0001)).normalized()
 normal=tangent.cross(Vector((0,0,1))).normalized()
 binormal=tangent.cross(normal).normalized()
 for j in range(M):
  a=2*pi*j/M
  radius=.255*(1+.014*cos(12*a+2*t))
  v=c+radius*(cos(a)*normal+sin(a)*binormal)
  verts.append(tuple(v))
for i in range(N):
 for j in range(M):
  faces.append((i*M+j,((i+1)%N)*M+j,((i+1)%N)*M+(j+1)%M,i*M+(j+1)%M))
mesh=bpy.data.meshes.new('Trefoil surface');mesh.from_pydata(verts,[],faces);mesh.update()
obj=bpy.data.objects.new('Cobalt form',mesh);bpy.context.collection.objects.link(obj)
obj.data.materials.append(chrome)
for f in mesh.polygons:f.use_smooth=True
angle=float(sys.argv[-2])
obj.rotation_euler=(math.radians(34),math.radians(-24),math.radians(angle))
bpy.context.view_layer.update()
minz=min((obj.matrix_world@v.co).z for v in mesh.vertices)
obj.location.z=-minz+.08
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,0))
floor=bpy.context.object
floor.data.materials.append(material('Periwinkle studio floor',(.38,.45,.79),0,.52))
def aim(o,pt):o.rotation_euler=(Vector(pt)-o.location).to_track_quat('-Z','Y').to_euler()
target=(0,0,1.0)
def light(name,loc,power,color,sizex,sizey):
 data=bpy.data.lights.new(name,'AREA');data.energy=power;data.color=color;data.shape='RECTANGLE';data.size=sizex;data.size_y=sizey
 o=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(o);o.location=loc;aim(o,target)
light('Key softbox',(-3,-4,6),700,(.83,.9,1),4,1.3)
light('Tall strip',(3,-2,4),500,(1,1,1),1.1,5)
light('Rim',(-1,4,5),850,(.45,.57,1),3.5,1.5)
light('Front strip',(-4,-3,2),150,(.6,.78,1),.7,4)
bpy.ops.object.camera_add(location=(4.2,-6.8,4.6))
cam=bpy.context.object;aim(cam,(0,0,.95));cam.data.type='ORTHO';cam.data.ortho_scale=3.8;scene.camera=cam
scene.render.filepath=sys.argv[-1]
bpy.ops.render.render(write_still=True)
