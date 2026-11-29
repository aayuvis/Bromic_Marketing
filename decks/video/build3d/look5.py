"""v5 look for the recess-kit film (owner, 29 Nov 2026: "make it more realistic"): physically based materials built procedurally in
Cycles (nothing downloaded), applied on top of scene.py's v4 scene so the geometry, cameras and part map are unchanged.
  - powder-coated black / graphite: satin, a fine orange-peel bump, a thin clear coat;
  - the recess box: brushed 304 stainless, the brushing along the box (roughness and bump streaks), matte in the studio shots;
  - timber: tongue-and-groove ceiling boards (3.5 in, running with the heater as in Bromic's own recessed installs), each board its own
    tone, grain streaks and figure, V-grooves; framing-grade joists and a plywood deck in the cavity;
  - the elements: the coils glow (deep orange, never white), the quartz tubes are glass over them;
  - the world: a soft sky gradient (horizon to zenith) as an HDRI stand-in, warm afternoon or dusk.
Every surface keeps scene.py's section-clip group, so the cut views still work."""
import bpy, math

def _clip(nt, shader_out):
    g = bpy.data.node_groups['Clip']; gn = nt.nodes.new('ShaderNodeGroup'); gn.node_tree = g
    nt.links.new(shader_out, gn.inputs[0]); nt.links.new(gn.outputs[0], nt.nodes['Material Output'].inputs['Surface'])

def _new(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != 'OUTPUT_MATERIAL': nt.nodes.remove(n)
    b = nt.nodes.new('ShaderNodeBsdfPrincipled'); return m, nt, b

def _pos(nt):
    g = nt.nodes.new('ShaderNodeNewGeometry'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Position'], s.inputs[0]); return s

def _math(nt, op, a, b=None, v=None):
    n = nt.nodes.new('ShaderNodeMath'); n.operation = op
    for i, x in enumerate((a, b)):
        if x is None: continue
        if isinstance(x, (int, float)): n.inputs[i].default_value = x
        else: nt.links.new(x, n.inputs[i])
    return n.outputs[0]

def _combine(nt, x, y, z):
    c = nt.nodes.new('ShaderNodeCombineXYZ')
    for i, v in enumerate((x, y, z)):
        if isinstance(v, (int, float)): c.inputs[i].default_value = v
        else: nt.links.new(v, c.inputs[i])
    return c.outputs[0]

def _ramp(nt, fac, stops):
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) > 2: e.remove(e[-1])
    for i, (p, c) in enumerate(stops):
        el = e[i] if i < 2 else e.new(p); el.position = p; el.color = (*c, 1)
    nt.links.new(fac, r.inputs[0]); return r.outputs[0]

def _bump(nt, h, strength, dist=0.001, bevel=0.0):
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist
    nt.links.new(h, b.inputs['Height'])
    if bevel:                                         # rounded edges: the bevel shader feeds the bump's base normal
        bv = nt.nodes.new('ShaderNodeBevel'); bv.samples = 6; bv.inputs['Radius'].default_value = bevel; nt.links.new(bv.outputs[0], b.inputs['Normal'])
    return b.outputs[0]

def powder(name, col, rough=0.44, coat=0.18):
    m, nt, b = _new(name)
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.32
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2600.0; n.inputs['Detail'].default_value = 2.0
    nt.links.new(_bump(nt, n.outputs['Fac'], 0.045, 0.001, 0.0012), b.inputs['Normal'])
    _clip(nt, b.outputs[0]); return m

def brushed(name, col=(0.62, 0.63, 0.64), rough=(0.20, 0.34), metal=1.0):
    """Brushed stainless: streaks along world x (the box's length), seen in the roughness and as a faint bump."""
    m, nt, b = _new(name); s = _pos(nt)
    v = _combine(nt, _math(nt, 'MULTIPLY', s.outputs['X'], 4.0), _math(nt, 'MULTIPLY', s.outputs['Y'], 900.0), _math(nt, 'MULTIPLY', s.outputs['Z'], 900.0))
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.0; n.inputs['Detail'].default_value = 6.0; nt.links.new(v, n.inputs['Vector'])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value, mr.inputs[4].default_value = rough
    nt.links.new(n.outputs['Fac'], mr.inputs[0]); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Anisotropic'].default_value = 0.55
    tg = nt.nodes.new('ShaderNodeTangent'); tg.direction_type = 'RADIAL'; tg.axis = 'X'; nt.links.new(tg.outputs[0], b.inputs['Tangent'])
    nt.links.new(_bump(nt, n.outputs['Fac'], 0.06, 0.0003, 0.0010), b.inputs['Normal'])
    _clip(nt, b.outputs[0]); return m

def plaster(name, col, rough=0.85, scale=40.0, amt=0.06):
    m, nt, b = _new(name); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 10.0
    c = _ramp(nt, n.outputs['Fac'], [(0.3, tuple(v * (1 - amt) for v in col)), (0.7, tuple(min(1, v * (1 + amt)) for v in col))])
    nt.links.new(c, b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    nt.links.new(_bump(nt, n.outputs['Fac'], 0.05), b.inputs['Normal'])
    nt.links.new(b.outputs[0], nt.nodes['Material Output'].inputs['Surface']); return m

def timber(name, dark, light, board=0.0889, groove=0.0035, rough=0.55, coat=0.12, axis='Y', figure=1.0, plain=False):
    """Boards running along world x, `board` wide across `axis`; each board its own tone (white noise on the board index), grain
    streaks along the board, a little figure, and a V-groove between boards. plain=True: framing timber (no boards, no grooves)."""
    m, nt, b = _new(name); s = _pos(nt); X = s.outputs['X']; A = s.outputs[axis]
    idx = _math(nt, 'FLOOR', _math(nt, 'DIVIDE', A, board))
    wn = nt.nodes.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '1D'; nt.links.new(idx, wn.inputs['W'])
    tone = wn.outputs['Value']
    # grain: noise stretched along x, offset per board so neighbouring boards never line up
    off = _math(nt, 'MULTIPLY', tone, 37.0)
    v = _combine(nt, _math(nt, 'MULTIPLY', X, 0.35), _math(nt, 'ADD', _math(nt, 'MULTIPLY', A, 70.0), off), _math(nt, 'MULTIPLY', off, 0.5))
    g1 = nt.nodes.new('ShaderNodeTexNoise'); g1.inputs['Scale'].default_value = 1.0; g1.inputs['Detail'].default_value = 8.0; g1.inputs['Roughness'].default_value = 0.6
    nt.links.new(v, g1.inputs['Vector'])
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'Y'; wv.inputs['Scale'].default_value = 3.0
    wv.inputs['Distortion'].default_value = 6.0 * figure; wv.inputs['Detail'].default_value = 3.0
    nt.links.new(_combine(nt, _math(nt, 'MULTIPLY', X, 0.9), _math(nt, 'ADD', _math(nt, 'MULTIPLY', A, 9.0), off), 0.0), wv.inputs['Vector'])
    grain = _math(nt, 'ADD', _math(nt, 'MULTIPLY', g1.outputs['Fac'], 1.0 - 0.45 * figure), _math(nt, 'MULTIPLY', wv.outputs['Fac'], 0.45 * figure))
    gcol = _ramp(nt, grain, [(0.32, dark), (0.72, light)])
    # board tone: lighten/darken whole boards a little
    hsv = nt.nodes.new('ShaderNodeHueSaturation'); nt.links.new(gcol, hsv.inputs['Color']); hsv.inputs['Saturation'].default_value = 0.85
    nt.links.new(_math(nt, 'ADD', 0.75, _math(nt, 'MULTIPLY', tone, 0.5)), hsv.inputs['Value'])
    nt.links.new(_math(nt, 'ADD', 0.485, _math(nt, 'MULTIPLY', tone, 0.03)), hsv.inputs['Hue'])
    col = hsv.outputs[0]
    if not plain:                                     # V-groove: dark and recessed within `groove` of a board edge
        fr = _math(nt, 'FRACT', _math(nt, 'DIVIDE', A, board))
        d = _math(nt, 'MINIMUM', fr, _math(nt, 'SUBTRACT', 1.0, fr))
        gv = _math(nt, 'SMOOTH_MIN', _math(nt, 'DIVIDE', _math(nt, 'MULTIPLY', d, board), groove), 1.0, 0.2)
        dk = nt.nodes.new('ShaderNodeMix'); dk.data_type = 'RGBA'; dk.blend_type = 'MULTIPLY'
        nt.links.new(_math(nt, 'SUBTRACT', 1.0, gv), dk.inputs['Factor']); nt.links.new(col, dk.inputs['A']); dk.inputs['B'].default_value = (0.08, 0.05, 0.03, 1)
        col = dk.outputs['Result']
        h = _math(nt, 'ADD', _math(nt, 'MULTIPLY', gv, 1.0), _math(nt, 'MULTIPLY', g1.outputs['Fac'], 0.08))
    else:
        h = _math(nt, 'MULTIPLY', g1.outputs['Fac'], 0.1)
    nt.links.new(col, b.inputs['Base Color'])
    nt.links.new(_bump(nt, h, 0.25 if not plain else 0.08, 0.0015), b.inputs['Normal'])
    rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs[3].default_value = rough - 0.08; rr.inputs[4].default_value = rough + 0.08
    nt.links.new(g1.outputs['Fac'], rr.inputs[0]); nt.links.new(rr.outputs[0], b.inputs['Roughness'])
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.35
    b.inputs['Emission Color'].default_value = (1.0, 0.32, 0.08, 1); b.inputs['Emission Strength'].default_value = 0.0
    _clip(nt, b.outputs[0]); return m

def quartz(name):
    m, nt, b = _new(name)
    b.inputs['Base Color'].default_value = (1.0, 0.97, 0.94, 1); b.inputs['Roughness'].default_value = 0.06
    b.inputs['Transmission Weight'].default_value = 1.0; b.inputs['IOR'].default_value = 1.46
    b.inputs['Emission Color'].default_value = (1.0, 0.22, 0.04, 1); b.inputs['Emission Strength'].default_value = 0.0
    _clip(nt, b.outputs[0]); return m

QUARTZ_VERTS = 2000                                  # the quartz tubes are light meshes; the coils inside run to 234k vertices

def apply(sc, M, meshes):
    """Swap in the v5 materials (keeping the names render_hq.py reaches for) and the sky world."""
    new = {
        'trim': powder('trim5', (0.030, 0.030, 0.032), 0.50, 0.08), 'heater': powder('heater5', (0.030, 0.030, 0.032), 0.50, 0.08),
        'fascia': powder('fascia5', (0.022, 0.022, 0.024), 0.5, 0.1),
        'steel': brushed('steel5'), 'inlet': brushed('inlet5', (0.60, 0.62, 0.64)), 'outlet': brushed('outlet5', (0.64, 0.62, 0.60)),
        'fanbr': brushed('fanbr5', (0.55, 0.56, 0.58), (0.28, 0.42)),
        'barrier': brushed('barrier5', (0.88, 0.89, 0.90), (0.10, 0.18)),
        'term': powder('term5', (0.20, 0.20, 0.21), 0.5, 0.05),
        'board': timber('board5', (0.20, 0.075, 0.032), (0.36, 0.16, 0.07), groove=0.004, figure=0.6),                       # clear-finished hardwood soffit boards
        'timber': timber('timber5', (0.56, 0.40, 0.24), (0.80, 0.64, 0.44), rough=0.75, coat=0.0, axis='Z', plain=True),
        'deck': timber('deck5', (0.30, 0.20, 0.11), (0.48, 0.34, 0.20), board=1.22, rough=0.8, coat=0.0, figure=1.6),
        'beam': timber('beam5', (0.22, 0.12, 0.06), (0.42, 0.25, 0.13), board=0.3, axis='Z', plain=True),
    }
    new['chassis'] = new['steel']
    q = quartz('quartz5')
    for o in meshes:
        k = o['cat']
        if k == 'element' and len(o.data.vertices) < QUARTZ_VERTS:
            o.data.materials.clear(); o.data.materials.append(q); continue
        if k in new and k not in ('board', 'timber', 'deck', 'beam'):
            if o.data.materials and o.data.materials[0].name.startswith(('noctua',)): continue
            o.data.materials.clear(); o.data.materials.append(new[k])
    for o in sc.objects:                              # the ceiling, cavity and roof edge (scene.py boxes)
        if o.type != 'MESH' or not o.data.materials: continue
        n = o.data.materials[0].name
        for k in ('board', 'timber', 'deck', 'beam'):
            if n == k or n == M[k].name: o.data.materials.clear(); o.data.materials.append(new[k])
    room = {'wall': plaster('wall5', (0.78, 0.75, 0.70)), 'floor': plaster('floor5', (0.60, 0.54, 0.46), 0.6, 6.0, 0.15),
            'table': timber('table5', (0.30, 0.18, 0.10), (0.48, 0.31, 0.18), board=0.15, plain=True)}
    for o in sc.objects:
        if o.type == 'MESH' and o.data.materials and o.data.materials[0].name in room:
            k = o.data.materials[0].name; o.data.materials.clear(); o.data.materials.append(room[k])
    sun = bpy.data.lights.new('sun5', 'SUN'); sun.energy = 0.0; sun.angle = math.radians(2.5); sun.color = (1.0, 0.86, 0.68)
    so = bpy.data.objects.new('sun5', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(62), 0, math.radians(15))
    keep = {k: M[k] for k in ('element', 'cutout', 'insul')}
    for k, v in new.items(): M[k] = v
    M.update(keep); M['quartz'] = q
    world_setup(sc)
    return M

def world_setup(sc):
    nt = sc.world.node_tree; bg = nt.nodes['Background']
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sp.inputs[0])
    r = nt.nodes.new('ShaderNodeValToRGB'); r.name = 'sky'; nt.links.new(sp.outputs['Z'], r.inputs[0])
    mix = nt.nodes.new('ShaderNodeMix'); mix.name = 'skymix'; mix.data_type = 'RGBA'; mix.inputs['Factor'].default_value = 0.0
    nt.links.new(r.outputs[0], mix.inputs['B']); nt.links.new(mix.outputs['Result'], bg.inputs['Color'])
    sky('studio')

SKIES = {   # (factor, [(z, colour)...]): z from -1 (ground) to 1 (zenith)
    'day':   [(0.0, (0.42, 0.40, 0.36)), (0.47, (0.80, 0.78, 0.72)), (0.53, (0.96, 0.93, 0.86)), (1.0, (0.55, 0.68, 0.90))],
    'dusk':  [(0.0, (0.16, 0.12, 0.10)), (0.48, (0.55, 0.36, 0.26)), (0.53, (0.92, 0.62, 0.42)), (1.0, (0.22, 0.26, 0.44))],
}
def sky(mode, strength=None):
    """'day' / 'dusk': the sky gradient lights the scene; anything else hands the Background colour back to render_hq.py."""
    nt = bpy.context.scene.world.node_tree; mix = nt.nodes['skymix']; r = nt.nodes['sky'].color_ramp; bg = nt.nodes['Background']
    if mode not in SKIES:
        if 'sun5' in bpy.data.lights: bpy.data.lights['sun5'].energy = 0.0
        mix.inputs['Factor'].default_value = 0.0; mix.inputs['A'].default_value = bg.inputs['Color'].default_value   # render_hq.py's colour (kept on the socket)
        return
    e = r.elements
    while len(e) > 2: e.remove(e[-1])
    for i, (p, c) in enumerate(SKIES[mode]):
        el = e[i] if i < 2 else e.new(p); el.position = p; el.color = (*c, 1)
    mix.inputs['Factor'].default_value = 1.0
    sun = bpy.data.lights['sun5']; sun.energy = {'day': 3.5, 'dusk': 1.2, 'evening': 0.0}[mode]; sun.color = (1.0, 0.86, 0.68) if mode == 'day' else (1.0, 0.62, 0.38)
    if strength is not None: bg.inputs['Strength'].default_value = strength

def element(on, studio=False, k=1.0):
    """The coils' glow at level k (0..1): dark red at the start of the ramp, the deep orange of the v4 look at 1 (never white)."""
    el = bpy.data.materials['element'].node_tree.nodes['Principled BSDF']; q = bpy.data.materials['quartz5'].node_tree.nodes['Principled BSDF']
    if not on or k <= 0:
        el.inputs['Emission Strength'].default_value = 0.0; el.inputs['Base Color'].default_value = (0.16, 0.15, 0.15, 1)
        q.inputs['Emission Strength'].default_value = 0.0; return
    r, g, b = (0.55 + 0.45 * k, 0.03 + 0.17 * k, 0.01 + 0.025 * k)
    el.inputs['Emission Color'].default_value = (r, g, b, 1); el.inputs['Base Color'].default_value = (0.25, 0.05, 0.03, 1)
    el.inputs['Emission Strength'].default_value = (1.8 if studio else 3.2) * (0.25 + 0.75 * k * k)
    q.inputs['Emission Strength'].default_value = 0.12 * k; q.inputs['Emission Color'].default_value = (r, g * 1.2, b, 1)


def batts(name='batt5'):
    """Glass-wool insulation: soft, fibrous, pale yellow (noise in colour, roughness 1, sheen, a deep fuzzy bump)."""
    m, nt, b = _new(name); s_ = _pos(nt)
    n1 = nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 140.0; n1.inputs['Detail'].default_value = 12.0; n1.inputs['Roughness'].default_value = 0.7
    n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 700.0; n2.inputs['Detail'].default_value = 4.0
    c = _ramp(nt, n1.outputs['Fac'], [(0.25, (0.55, 0.36, 0.10)), (0.75, (0.88, 0.66, 0.26))])
    nt.links.new(c, b.inputs['Base Color']); b.inputs['Roughness'].default_value = 1.0
    b.inputs['Sheen Weight'].default_value = 0.6; b.inputs['Sheen Roughness'].default_value = 0.5
    h = _math(nt, 'ADD', n1.outputs['Fac'], _math(nt, 'MULTIPLY', n2.outputs['Fac'], 0.6))
    nt.links.new(_bump(nt, h, 1.0, 0.012), b.inputs['Normal'])
    _clip(nt, b.outputs[0]); return m

ROOM = {}
def build_section(sc, scene):
    """Insulation batts in the joist bay beyond each end of the kit (illustrative: clear of the kit), and the solid-cut bookkeeping."""
    import bpy as _b
    m = batts(); B, T = scene.B, scene.T
    for nm, x0, x1 in (('battL', -4.5, -1.30), ('battR', 1.25, 4.5)):
        o = scene.box(nm, x0, x1, -0.184, 0.184, B + 0.002, T - 0.004, m)
    for o in sc.objects:
        if o.type == 'MESH' and (o.name.startswith(('board', 'joist', 'deck', 'batt')) and not o.name.startswith('boardPlug')):
            ROOM[o.name] = (o.location.y - o.scale.y, o.location.y + o.scale.y, o.location.y, o.scale.y)

def section(sc, yc, solid):
    """Cut the ceiling, joists, deck and batts as SOLID boxes at y = yc (a real section with real faces, not hollow shells)."""
    for n, (y0, y1, ly, sy) in ROOM.items():
        o = sc.objects[n]
        if not solid or yc < -5: o.location.y, o.scale.y = ly, sy; o['cut'] = 0; continue
        a = max(y0, yc + 0.0004)
        if a >= y1: o.location.y, o.scale.y = ly, sy; o['cut'] = 1
        else: o.location.y, o.scale.y = (a + y1) / 2, (y1 - a) / 2; o['cut'] = 0

SKIES['evening'] = [(0.0, (0.30, 0.26, 0.22)), (0.47, (0.70, 0.60, 0.50)), (0.53, (0.95, 0.80, 0.62)), (1.0, (0.50, 0.56, 0.70))]
