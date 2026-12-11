"""python render.py plates.json outdir [--preview] [--only id,id]
Renders every plate: <id>.jpg (background, all objects) and, if the set has foreground objects, <id>_front.png.
Also writes <id>.json with the screen position and pixel scale of each character anchor."""
import bpy, json, math, os, sys, time
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
sys.path.insert(0, os.path.dirname(__file__))
import kit, sets

args = sys.argv[1:]
plates = json.load(open(args[0])); out = args[1]
preview = "--preview" in args
only = args[args.index("--only") + 1].split(",") if "--only" in args else None
os.makedirs(out, exist_ok=True)
OVER = 1.10                      # overscan for the slow camera move in the compositor
WID, HEI = (int(1080 * OVER), int(1920 * OVER))
if preview:
    WID, HEI = WID // 3, HEI // 3

for p in plates:
    if only and p["id"] not in only:
        continue
    if not preview and "--force" not in args and os.path.exists(f"{out}/{p['id']}.json"):
        continue
    t0 = time.time()
    kit.reset()
    getattr(sets, p["set"])(**p.get("args", {}))
    sc = bpy.context.scene
    cam = bpy.data.cameras.new("c"); cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
    cam.lens = p["lens"] / OVER
    co = bpy.data.objects.new("c", cam); kit.link(co); sc.camera = co
    co.location = p["cam"]
    co.rotation_euler = (Vector(p["aim"]) - Vector(p["cam"])).to_track_quat("-Z", "Y").to_euler()
    if p.get("dof"):
        cam.dof.use_dof = True; cam.dof.focus_distance = (Vector(p["aim"]) - Vector(p["cam"])).length; cam.dof.aperture_fstop = p["dof"]
    # invisible-to-camera bodies so the 2D characters cast real shadows
    for ch in p.get("chars", []):
        if ch.get("noshadow"):
            continue
        x, y, z = ch["at"]; h = ch.get("h", 1.5)
        for o in (kit.ball(x, y + 0.05, z + h * 0.27, h * 0.13, kit.M("#808080"), h * 0.06, h * 0.27),
                  kit.ball(x, y + 0.05, z + h * 0.72, h * 0.19, kit.M("#808080"), h * 0.08, h * 0.2)):
            o.visible_camera = False; o.visible_glossy = False
    sc.render.engine = "CYCLES"
    cy = sc.cycles
    cy.device = "CPU"; cy.samples = 10 if preview else p.get("samples", 24)
    cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.1 if preview else p.get("noise", 0.06)
    cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"
    cy.max_bounces = 5; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.transmission_bounces = 5; cy.transparent_max_bounces = 6
    cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 6.0
    sc.render.resolution_x, sc.render.resolution_y = WID, HEI
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    sc.view_settings.exposure = p.get("ev", 0.35)
    sc.render.use_persistent_data = True
    bpy.context.view_layer.update()
    anchors = []
    def proj(v):
        q = world_to_camera_view(sc, co, Vector(v))
        return [q.x * 1080 * OVER, (1 - q.y) * 1920 * OVER]
    for ch in p.get("chars", []):
        x, y, z = ch["at"]; h = ch.get("h", 1.5)
        a = proj((x, y, z)); b = proj((x, y, z + h))
        rec = dict(x=a[0], y=a[1], px=a[1] - b[1])
        if ch.get("to"):
            tx, ty, tz = ch["to"]
            a2 = proj((tx, ty, tz)); b2 = proj((tx, ty, tz + h))
            rec.update(x2=a2[0], y2=a2[1], px2=a2[1] - b2[1])
        anchors.append(rec)
    marks = {k: proj(v) for k, v in p.get("marks", {}).items()}
    sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 95
    sc.render.image_settings.color_mode = "RGB"
    sc.render.film_transparent = False
    sc.render.filepath = f"{out}/{p['id']}.jpg"
    bpy.ops.render.render(write_still=True)
    front = [o for o in sc.collection.objects if o.get("front")]
    has_front = bool(front) and p.get("front", True)
    if has_front:
        for o in sc.collection.objects:
            if o.type in ("MESH", "CURVE") and not o.get("front"):
                o.is_holdout = True
        sc.render.film_transparent = True
        sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
        sc.render.filepath = f"{out}/{p['id']}_front.png"
        bpy.ops.render.render(write_still=True)
    json.dump(dict(anchors=anchors, marks=marks, front=has_front, over=OVER), open(f"{out}/{p['id']}.json", "w"))
    print(f"PLATE {p['id']} {time.time() - t0:.1f}s", flush=True)
