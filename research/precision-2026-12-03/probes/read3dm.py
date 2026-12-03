import sys, collections, rhino3dm as r
f = r.File3dm.Read(sys.argv[1])
print('app', repr(f.ApplicationName), '|', repr(f.ApplicationDetails)[:200], '|', repr(f.ApplicationUrl))
print('created by', repr(f.CreatedBy), 'last', repr(f.LastEditedBy), 'rev', f.Revision, 'archive', f.ArchiveVersion)
print('units', f.Settings.ModelUnitSystem, 'abs tol', f.Settings.ModelAbsoluteTolerance)
print('layers', [(l.Name, l.FullPath) for l in f.Layers][:40])
print('materials', len(f.Materials), 'groups', len(f.Groups), 'instance defs', len(f.InstanceDefinitions))
kinds = collections.Counter(); names = []; surf = collections.Counter(); deg = collections.Counter()
for o in f.Objects:
    g = o.Geometry; kinds[type(g).__name__] += 1
    names.append((o.Attributes.Name, type(g).__name__, o.Attributes.LayerIndex))
    if isinstance(g, r.Brep):
        for i in range(len(g.Faces)):
            s = g.Faces[i].UnderlyingSurface()
            surf[type(s).__name__] += 1
            try:
                n = s.ToNurbsSurface(); deg[(n.Degree(0), n.Degree(1), n.IsRational)] += 1
            except Exception as e: pass
        kinds['brep solid' if g.IsSolid else 'brep open'] += 1
print('object kinds', dict(kinds))
print('face surface types', dict(surf))
print('nurbs degrees (u,v,rational)', dict(deg))
print('first names', names[:40])
ud = collections.Counter()
for o in f.Objects:
    for k in (o.Attributes.GetUserStrings() or []): ud[k[0] if isinstance(k, tuple) else k] += 1
print('user strings', dict(ud))
bb = None
for o in f.Objects:
    b = o.Geometry.GetBoundingBox()
    bb = b if bb is None else r.BoundingBox.Union(bb, b)
print('bbox', [round(x,4) for x in (bb.Min.X,bb.Min.Y,bb.Min.Z,bb.Max.X,bb.Max.Y,bb.Max.Z)])
