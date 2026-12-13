# Chuyển FBX (Tripo) -> GLB nén Draco cho web.
# Cách chạy:
#   blender -b --factory-startup -P tools/convert_fbx_to_glb.py -- <in.fbx> <out.glb> <ratio> <texsize> <base|center>
# Ví dụ đã dùng: cây 0.06 2048 base · quả 0.025 1024 center · hạt 0.005 1024 center
import bpy, sys, time, mathutils
a = sys.argv[sys.argv.index('--')+1:]
src, out, ratio, texsize, origin = a[0], a[1], float(a[2]), int(a[3]), a[4]
t=time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=src)
o=[x for x in bpy.data.objects if x.type=='MESH'][0]
bpy.context.view_layer.objects.active=o; o.select_set(True)
m=o.modifiers.new('dec','DECIMATE'); m.decimate_type='COLLAPSE'; m.ratio=ratio; m.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier='dec')
bpy.ops.object.shade_smooth()
# origin: 'base' = bottom-center, 'center' = bbox center
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
me=o.data
co=[v.co for v in me.vertices]
mn=mathutils.Vector((min(c.x for c in co),min(c.y for c in co),min(c.z for c in co)))
mx=mathutils.Vector((max(c.x for c in co),max(c.y for c in co),max(c.z for c in co)))
c=(mn+mx)/2
if origin=='base': c.z=mn.z
me.transform(mathutils.Matrix.Translation(-c)); o.location=(0,0,0)
for img in bpy.data.images:
    if img.size[0]>texsize: img.scale(texsize,texsize)
tris=sum(len(p.vertices)-2 for p in me.polygons)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True,
  export_image_format='JPEG', export_image_quality=82,
  export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
  export_draco_position_quantization=14, export_draco_normal_quantization=10, export_draco_texcoord_quantization=12,
  export_apply=True, export_yup=True)
print(f"DONE {out} tris={tris} dims={tuple(round(v,3) for v in (mx-mn))} {time.time()-t:.1f}s")
