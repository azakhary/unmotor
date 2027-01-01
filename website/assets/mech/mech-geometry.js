// Hard-surface mesh builder. Author units are "plate units": pixels of the
// 1932px working plate (y down, z toward viewer). Output is registered to the
// 1000 x 1000 reference, centred on the origin, y up.
import * as THREE from 'three';

export const PLATE = 1932;
export const S = 1000 / PLATE;
export const MAT = { ivory: 0, graphite: 1, red: 2, brass: 3, glass: 4, leather: 5, vent: 6,
  // 10 and up sit under the canopy glass: same enamels, painted from canopy.webp
  cIvory: 10, cGraphite: 11, cRed: 12, cBrass: 13, cVisor: 14, cLeather: 15, cSuit: 16, cStrap: 17,
  reactorBrass: 18, reactorGraphite: 19, reactorIvory: 20 };
export const toWorld = (p) => [(p[0] - PLATE / 2) * S, (PLATE / 2 - p[1]) * S, (p[2] || 0) * S];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mean = (ps) => { let c = [0, 0, 0]; for (const p of ps) c = add(c, p, 1 / ps.length); return c; };
function newell(ps) {
  const n = [0, 0, 0];
  for (let i = 0; i < ps.length; i++) {
    const a = ps[i], b = ps[(i + 1) % ps.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]);
    n[1] += (a[2] - b[2]) * (a[0] + b[0]);
    n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  }
  return norm(n);
}
const area2 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

export class Builder {
  constructor(boneIndex) {
    this.boneIndex = boneIndex;
    this.pos = []; this.nor = []; this.smo = []; this.info = [];
    this.la = []; this.lb = []; this.li = [];
    this.dots = []; this.di = [];
    this.part = 0; this.bone = 0;
  }

  begin(bone) {
    if (!(bone in this.boneIndex)) throw new Error('unknown bone ' + bone);
    this.part++; this.bone = this.boneIndex[bone];
    this.v0 = this.pos.length / 3;
    this.edges = new Map(); this.seenDots = new Set();
  }

  tri(a, b, c, na, nb, nc, m) {
    for (const [p, n] of [[a, na], [b, nb], [c, nc]]) {
      this.pos.push(p[0], p[1], p[2]); this.nor.push(n[0], n[1], n[2]);
      this.info.push(this.bone, this.part, m, 0);
    }
  }

  key(p) { return `${Math.round(p[0] * 20)},${Math.round(p[1] * 20)},${Math.round(p[2] * 20)}`; }

  line(a, b, kind = 0) { // kind 1 = structural rim
    const ka = this.key(a), kb = this.key(b);
    if (ka === kb) return;
    const k = ka < kb ? ka + '|' + kb : kb + '|' + ka;
    if (this.edges.has(k)) return;
    this.edges.set(k, 1);
    this.la.push(...a); this.lb.push(...b); this.li.push(this.bone, kind, 0, 0);
  }

  dot(p) {
    const k = this.key(p);
    if (this.seenDots.has(k)) return;
    this.seenDots.add(k); this.dots.push(...p); this.di.push(this.bone, 0);
  }

  // polygon whose projection on xy is simple; dir +1 faces viewer, -1 faces away
  flat(ps, m, dir) {
    let n = newell(ps);
    if (n[2] * dir < 0) n = [-n[0], -n[1], -n[2]];
    const ts = THREE.ShapeUtils.triangulateShape(ps.map((p) => new THREE.Vector2(p[0], p[1])), []);
    for (const [i, j, k] of ts) {
      if (area2(ps[i], ps[j], ps[k]) * dir > 0) this.tri(ps[i], ps[j], ps[k], n, n, n, m);
      else this.tri(ps[i], ps[k], ps[j], n, n, n, m);
    }
  }

  quad(a, b, c, d, m) {
    const n = newell([a, b, c, d]);
    this.tri(a, b, c, n, n, n, m); this.tri(a, c, d, n, n, n, m);
  }

  // area-weighted normals at coincident points, used to grow the ink shell
  end() {
    const acc = new Map(), n0 = this.v0, n1 = this.pos.length / 3;
    for (let i = n0; i < n1; i += 3) {
      const P = [0, 1, 2].map((k) => this.pos.slice((i + k) * 3, (i + k) * 3 + 3));
      const n = cross(sub(P[1], P[0]), sub(P[2], P[0]));
      for (const p of P) {
        const k = this.key(p), o = acc.get(k);
        if (o) { o[0] += n[0]; o[1] += n[1]; o[2] += n[2]; } else acc.set(k, n.slice());
      }
    }
    for (let i = n0; i < n1; i++) this.smo.push(...norm(acc.get(this.key(this.pos.slice(i * 3, i * 3 + 3)))));
  }

  // Closed armour hull: faceted front, chamfer on each facet, two-stage
  // tapering walls and a faceted back. Faces may start with a material name.
  hull(bone, mat, verts, faces, o = {}) {
    this.begin(bone);
    const V = verts.map(toWorld), d = (o.d ?? 60) * S, m0 = MAT[mat];
    const F = (faces || [verts.map((_, i) => i)]).map((f) => {
      const m = typeof f[0] === 'string' ? MAT[f[0]] : m0;
      const ix = typeof f[0] === 'string' ? f.slice(1) : f.slice();
      let a = 0;
      for (let i = 0; i < ix.length; i++) {
        const p = V[ix[i]], q = V[ix[(i + 1) % ix.length]];
        a += p[0] * q[1] - q[0] * p[1];
      }
      if (a < 0) ix.reverse();
      return { m, ix };
    });
    const dir = new Map();
    for (const f of F) f.ix.forEach((a, i) => dir.set(a + '_' + f.ix[(i + 1) % f.ix.length], f.m));
    for (const f of F) {
      const ps = f.ix.map((i) => V[i]), c = mean(ps);
      const star = ps.every((p, i) => area2(c, p, ps[(i + 1) % ps.length]) > 2);
      ps.forEach((p, i) => { this.line(p, ps[(i + 1) % ps.length], 0); this.dot(p); });
      if (star && o.bevel !== 0) {
        const r = Math.min(...ps.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
        const k = Math.min(0.3, (o.bevel ?? 7) * S / Math.max(r, 1));
        const lift = (o.lift ?? 4) * S;
        const qs = ps.map((p) => { const q = mix(p, c, k); q[2] += lift; return q; });
        ps.forEach((p, i) => {
          const j = (i + 1) % ps.length;
          this.quad(p, ps[j], qs[j], qs[i], f.m);
          this.line(qs[i], qs[j], 0);
        });
        this.flat(qs, f.m, 1);
      } else this.flat(ps, f.m, 1);
    }
    // walls from every unmatched directed edge
    const rim = [];
    for (const [k, m] of dir) {
      const [a, b] = k.split('_').map(Number);
      if (!dir.has(b + '_' + a)) rim.push([a, b, m]);
    }
    const ids = [...new Set(rim.flatMap((r) => [r[0], r[1]]))];
    const c = mean(ids.map((i) => V[i])), R1 = {}, R2 = {};
    const tp = o.taper ?? 0.2;
    for (const i of ids) {
      const p = V[i];
      R1[i] = [c[0] + (p[0] - c[0]) * 0.985, c[1] + (p[1] - c[1]) * 0.985, p[2] - d * 0.5];
      R2[i] = [c[0] + (p[0] - c[0]) * (1 - tp), c[1] + (p[1] - c[1]) * (1 - tp), p[2] * 0.6 + c[2] * 0.4 - d];
    }
    for (const [a, b, m] of rim) {
      this.quad(V[a], R1[a], R1[b], V[b], m);
      this.quad(R1[a], R2[a], R2[b], R1[b], m);
      this.line(V[a], V[b], 1); this.line(R1[a], R1[b], 1); this.line(R2[a], R2[b], 1);
      this.line(V[a], R1[a], 1); this.line(R1[a], R2[a], 1);
    }
    // back: follow the rim loops so concave outlines stay closed
    const next = new Map(rim.map((r) => [r[0], r[1]])), done = new Set();
    for (const s of next.keys()) {
      if (done.has(s)) continue;
      const loop = [];
      let i = s;
      while (i !== undefined && !done.has(i)) { done.add(i); loop.push(R2[i]); i = next.get(i); }
      if (loop.length > 2) this.flat(loop, m0, -1);
    }
    this.end();
  }

  // rows[i][j] lattice -> hull with true cross-section rings
  grid(bone, mat, rows, o = {}) {
    const w = rows[0].length, f = [];
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < w - 1; j++) {
      f.push([i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j]);
    }
    this.hull(bone, mat, rows.flat(), f, { bevel: 0, ...o });
  }

  // rings: [[centre, radiusU, radiusV, material]] swept on a frame
  sweep(rings, frames, seg, smooth, every) {
    const pts = rings.map((r, i) => {
      const [u, v] = frames[i], out = [];
      for (let k = 0; k < seg; k++) {
        const a = (k + 0.5) / seg * Math.PI * 2;
        out.push(add(add(r[0], u, Math.cos(a) * r[1]), v, Math.sin(a) * r[2]));
      }
      return out;
    });
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < seg; k++) {
      const j = (k + 1) % seg;
      const q = [pts[i][k], pts[i][j], pts[i + 1][j], pts[i + 1][k]];
      const mid = mix(rings[i][0], rings[i + 1][0], 0.5);
      let n = newell(q);
      const ax = norm(sub(rings[rings.length - 1][0], rings[0][0]));
      const same = Math.hypot(...sub(rings[i][0], rings[i + 1][0])) < 1e-3;
      // step faces point along the axis, toward the smaller ring
      const out = same ? [ax[0], ax[1], ax[2]].map((x) => x * (rings[i][1] > rings[i + 1][1] ? 1 : -1)) : sub(mean(q), mid);
      const flip = dot(n, out) < 0;
      if (flip) n = [-n[0], -n[1], -n[2]];
      let ns = [n, n, n, n];
      if (smooth && !same) {
        const r0 = norm(sub(pts[i][k], rings[i][0])), r1 = norm(sub(pts[i][j], rings[i][0]));
        ns = [r0, r1, r1, r0];
      }
      const m = rings[i][3];
      if (flip) { this.tri(q[0], q[2], q[1], ns[0], ns[2], ns[1], m); this.tri(q[0], q[3], q[2], ns[0], ns[3], ns[2], m); }
      else { this.tri(q[0], q[1], q[2], ns[0], ns[1], ns[2], m); this.tri(q[0], q[2], q[3], ns[0], ns[2], ns[3], m); }
      if (k % every === 0) this.line(q[0], q[3], 0);
    }
    rings.forEach((r, i) => { for (let k = 0; k < seg; k++) this.line(pts[i][k], pts[i][(k + 1) % seg], i === 0 || i === rings.length - 1 ? 1 : 0); });
    for (const e of [0, rings.length - 1]) {
      const c = rings[e][0], o = norm(sub(c, rings[e ? e - 1 : 1][0]));
      const o2 = dot(o, o) > 0.5 ? o : norm(sub(c, rings[e ? 0 : rings.length - 1][0]));
      for (let k = 0; k < seg; k++) {
        const a = pts[e][k], b = pts[e][(k + 1) % seg];
        if (dot(cross(sub(a, c), sub(b, c)), o2) > 0) this.tri(c, a, b, o2, o2, o2, rings[e][3]);
        else this.tri(c, b, a, o2, o2, o2, rings[e][3]);
      }
    }
  }

  // smooth closed lattice: rows of plate points, each row a ring. `mat` is a
  // name or (row, column) -> name | null, where null leaves an opening.
  form(bone, rows, mat, { every = 2 } = {}) {
    this.begin(bone);
    const P = rows.map((r) => r.map(toWorld)), n = P[0].length, c = mean(P.flat());
    const acc = P.map((r) => r.map(() => [0, 0, 0])), faces = [];
    let facing = 0;
    for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) {
      const k = (j + 1) % n, q = [P[i][j], P[i][k], P[i + 1][k], P[i + 1][j]];
      const f = cross(sub(q[2], q[0]), sub(q[3], q[1]));
      facing += dot(f, sub(mean(q), c));
      for (const [a, b] of [[i, j], [i, k], [i + 1, k], [i + 1, j]]) acc[a][b] = add(acc[a][b], f);
      const m = typeof mat === 'string' ? mat : mat(i, j);
      if (m) faces.push([i, j, k, MAT[m]]);
    }
    const sign = facing < 0 ? -1 : 1;
    // a ring collapsed to a pole shares one normal
    const N = acc.map((r, i) => {
      const pole = Math.hypot(...sub(P[i][0], P[i][n >> 1])) < 1e-3;
      const all = r.reduce((a, b) => add(a, b), [0, 0, 0]);
      return r.map((v) => norm((pole ? all : v).map((x) => x * sign)));
    });
    const put = (a, b, d, m) => {
      const [A, B, D] = sign > 0 ? [a, b, d] : [a, d, b];
      if (Math.hypot(...cross(sub(P[b[0]][b[1]], P[a[0]][a[1]]), sub(P[d[0]][d[1]], P[a[0]][a[1]]))) < 1e-5) return;
      this.tri(P[A[0]][A[1]], P[B[0]][B[1]], P[D[0]][D[1]], N[A[0]][A[1]], N[B[0]][B[1]], N[D[0]][D[1]], m);
    };
    for (const [i, j, k, m] of faces) {
      put([i, j], [i, k], [i + 1, k], m); put([i, j], [i + 1, k], [i + 1, j], m);
      if (j % every === 0) this.line(P[i][j], P[i + 1][j], 0);
      this.line(P[i][j], P[i][k], 0);
    }
    this.end();
  }

  // turned part: profile [[t, radius, material?]...] along p0 -> p1
  lathe(bone, mat, p0, p1, profile, seg = 20) {
    this.begin(bone);
    const a = toWorld(p0), b = toWorld(p1), ax = norm(sub(b, a));
    const u = norm(cross(ax, Math.abs(ax[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(ax, u);
    let m = MAT[mat];
    const rings = profile.map(([t, r, mm]) => { if (mm) m = MAT[mm]; return [mix(a, b, t), r * S, r * S, m]; });
    this.sweep(rings, rings.map(() => [u, v]), seg, true, 2);
    this.end();
  }

  // chamfered, tapered link (phalanges, struts)
  link(bone, mat, p0, p1, w0, w1, depth = 1) {
    this.begin(bone);
    const a = toWorld(p0), b = toWorld(p1), ax = norm(sub(b, a));
    const u = norm(cross(ax, [0, 0, 1])), v = cross(ax, u), m = MAT[mat];
    const rings = [[0, 0.72], [0.14, 1], [0.8, 1], [1, 0.66]].map(([t, k]) => {
      const r = (w0 + (w1 - w0) * t) * 0.54 * k * S;
      return [mix(a, b, t), r, r * depth, m];
    });
    this.sweep(rings, rings.map(() => [u, v]), 8, false, 1);
    this.end();
  }

  hose(bone, points, r, n = 18) {
    this.begin(bone);
    const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...toWorld(p))));
    const fr = c.computeFrenetFrames(n, false), rings = [], frames = [];
    for (let i = 0; i <= n; i++) {
      const collar = i % 6 === 3;
      rings.push([c.getPointAt(i / n).toArray(), r * S * (collar ? 1.13 : 1), r * S * (collar ? 1.13 : 1), collar ? MAT.brass : MAT.graphite]);
      frames.push([fr.normals[i].toArray(), fr.binormals[i].toArray()]);
    }
    // smooth=true uses radial normals, valid on a bend too
    this.sweep(rings, frames, 12, true, 2);
    this.end();
  }

  // louvre stack across a quad (tl, tr, br, bl)
  louvre(bone, mat, q, n, r = 4) {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      this.link(bone, mat, mix(q[0], q[3], t), mix(q[1], q[2], t), r * 2, r * 2, 1);
    }
  }
}
