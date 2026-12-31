/**
 * Procedural garment geometry, ported from the original VELNQO Product360
 * mesh generator (product-360.js). Genuine 3D geometry built from a 2D
 * garment silhouette draped into a volumetric cloth surface — not an image.
 *
 * Returns a packed Float32Array, 10 floats per vertex:
 * [position(3), normal(3), uv(2), ink(1), metal(1)]
 */
export function buildGarmentMesh(tile, detail = 7) {
  const a = [];
  const push = (p, n, u, v, ink = 0, metal = 0) => a.push(...p, ...n, u, v, ink, metal);
  const norm = (v) => {
    const l = Math.hypot(...v) || 1;
    return v.map((x) => x / l);
  };
  const sub = (p, q) => p.map((x, i) => x - q[i]);
  const cross = (p, q) => [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0]
  ];

  function tri(p, q, r, uv, ink = 0, metal = 0, ns = null) {
    const n = norm(cross(sub(q, p), sub(r, p)));
    [p, q, r].forEach((v, i) => push(v, ns ? ns[i] : n, ...uv[i], ink, metal));
  }
  function quad(p, q, r, s, uv, ink = 0, metal = 0, ns = null) {
    tri(p, q, r, [uv[0], uv[1], uv[2]], ink, metal, ns && [ns[0], ns[1], ns[2]]);
    tri(p, r, s, [uv[0], uv[2], uv[3]], ink, metal, ns && [ns[0], ns[2], ns[3]]);
  }
  // Extrude a concave garment silhouette using horizontal inside spans;
  // drape it into a volumetric cloth surface with front/back seams connected.
  function shape(poly, depth, ink = 1, metal = 0) {
    const xs = poly.map((p) => p[0]);
    const ys = poly.map((p) => p[1]);
    const xmin = Math.min(...xs), xmax = Math.max(...xs);
    const ymin = Math.min(...ys), ymax = Math.max(...ys);
    const cloth = tile <= 3;
    const uv = (x, y, back = false) => {
      const u = (x - xmin) / (xmax - xmin);
      return [back ? 1 - u : u, (y - ymin) / (ymax - ymin)];
    };
    function height(x, y) {
      if (!cloth) return depth;
      const nx = x / (Math.max(Math.abs(xmin), Math.abs(xmax)) || 1);
      const ny = (y - ymin) / (ymax - ymin);
      return (
        depth * 0.62 +
        0.125 * (1 - Math.min(1, nx * nx)) +
        0.027 * Math.sin(x * 8.5 + y * 3.1) * Math.sin(ny * Math.PI) +
        0.014 * Math.cos(x * 16.0 - y * 2.5)
      );
    }
    const pos = (q, back = false) => [q[0], q[1], height(...q) * (back ? -1 : 1)];
    const normal = (q, back = false) => {
      if (!cloth) return [0, 0, back ? -1 : 1];
      const [x, y] = q, e = 0.002;
      const dx = (height(x + e, y) - height(x - e, y)) / (2 * e);
      const dy = (height(x, y + e) - height(x, y - e)) / (2 * e);
      return norm([-dx, -dy, back ? -1 : 1]);
    };
    let ps = poly.slice();
    const area = ps.reduce(
      (z, p, i) => z + p[0] * ps[(i + 1) % ps.length][1] - ps[(i + 1) % ps.length][0] * p[1],
      0
    );
    if (area < 0) ps.reverse();
    const orient = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    const inside = (p, x, y, z) =>
      orient(x, y, p) >= -1e-7 && orient(y, z, p) >= -1e-7 && orient(z, x, p) >= -1e-7;
    const n = cloth ? detail : 1;

    for (let i = 0; i < poly.length; i++) {
      const pA = poly[i], pB = poly[(i + 1) % poly.length];
      for (let j = 0; j < n; j++) {
        const p = pA.map((v, k) => v + (pB[k] - v) * (j / n));
        const q = pA.map((v, k) => v + (pB[k] - v) * ((j + 1) / n));
        quad(
          pos(p), pos(p, true), pos(q, true), pos(q),
          [[...uv(...p)], [...uv(...p)], [...uv(...q)], [...uv(...q)]],
          0, metal
        );
      }
    }

    function patch(p0, p1, p2) {
      const at = (i, j) => [
        p0[0] + (p1[0] - p0[0]) * (i / n) + (p2[0] - p0[0]) * (j / n),
        p0[1] + (p1[1] - p0[1]) * (i / n) + (p2[1] - p0[1]) * (j / n)
      ];
      function emit(u, v, w) {
        tri(pos(u), pos(v), pos(w), [uv(...u), uv(...v), uv(...w)], ink, metal, [
          normal(u), normal(v), normal(w)
        ]);
        tri(pos(w, true), pos(v, true), pos(u, true), [uv(...w, true), uv(...v, true), uv(...u, true)], ink === 1 ? 2 : ink, metal, [
          normal(w, true), normal(v, true), normal(u, true)
        ]);
      }
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n - i; j++) {
          const u = at(i, j), v = at(i + 1, j), w = at(i, j + 1);
          emit(u, v, w);
          if (i + j < n - 1) emit(v, at(i + 1, j + 1), w);
        }
      }
    }

    let limit = ps.length ** 2;
    while (ps.length > 2 && limit--) {
      let found = false;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[(i + ps.length - 1) % ps.length], q = ps[i], r = ps[(i + 1) % ps.length];
        if (orient(p, q, r) <= 1e-6 || ps.some((v) => v !== p && v !== q && v !== r && inside(v, p, q, r))) continue;
        patch(p, q, r);
        ps.splice(i, 1);
        found = true;
        break;
      }
      if (!found) break;
    }
  }

  if (tile === 0 || tile === 1) {
    shape(
      [[-0.72, -1.4], [0.72, -1.4], [0.49, 0.35], [0.66, 0.02], [0.94, 0.16], [0.75, 0.82], [0.48, 1.16], [0.22, 1.25], [0.12, 1.04], [-0.12, 1.04], [-0.22, 1.25], [-0.48, 1.16], [-0.75, 0.82], [-0.94, 0.16], [-0.66, 0.02], [-0.49, 0.35]],
      0.19
    );
  } else if (tile === 2) {
    shape(
      [[-0.63, -1.08], [0.63, -1.08], [0.63, 0.35], [0.83, 0.14], [1.1, 0.43], [0.87, 0.85], [0.43, 1.04], [0.29, 1.11], [0.26, 1.015], [0.2, 0.955], [0.11, 0.918], [0, 0.906], [-0.11, 0.918], [-0.2, 0.955], [-0.26, 1.015], [-0.29, 1.11], [-0.43, 1.04], [-0.87, 0.85], [-1.1, 0.43], [-0.83, 0.14], [-0.63, 0.35]],
      0.21
    );
  } else if (tile === 3) {
    shape(
      [[-0.66, -1.35], [-0.25, -1.35], [0, 0.12], [0.25, -1.35], [0.66, -1.35], [0.7, 0.97], [0.61, 1.25], [-0.61, 1.25], [-0.7, 0.97]],
      0.18
    );
  }

  return new Float32Array(a);
}
