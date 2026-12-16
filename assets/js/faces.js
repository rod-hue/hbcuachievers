/* Face boxes for every people photo on the site: [x0, y0, x1, y1, faceHeight], all as fractions of the image.
   Used by HA.fitFaces so no crop ever cuts a face or the top of a head. Rule: every face fully visible. */
HA.faces = {
  /* past honorees (2024, 2025), cut from the 2026 program booklet */
  "alma-adams.jpg": [0.319, 0.295, 0.757, 0.758, 0.463],
  "andi-pringle.jpg": [0.226, 0.195, 0.766, 0.77, 0.575],
  "anthony-holloman.jpg": [0.406, 0.007, 0.702, 0.319, 0.312],
  "bennie-thompson.jpg": [0.218, 0.032, 0.715, 0.553, 0.521],
  "britton-smith.jpg": [0.275, 0.031, 0.755, 0.537, 0.506],
  "chris-rey.jpg": [0.346, 0.096, 0.748, 0.521, 0.425],
  "derrick-johnson.jpg": [0.292, 0.0, 0.632, 0.353, 0.353],
  "erika-west.jpg": [0.277, 0.156, 0.676, 0.577, 0.421],
  "glenda-glover.jpg": [0.348, 0.171, 0.736, 0.579, 0.408],
  "harold-love.jpg": [0.295, 0.066, 0.724, 0.517, 0.451],
  "heavenly-kimes.jpg": [0.431, 0.119, 0.689, 0.391, 0.272],
  "inga-willis.jpg": [0.126, 0.108, 0.747, 0.76, 0.652],
  "jonathan-jackson.jpg": [0.296, 0.148, 0.652, 0.522, 0.374],
  "k-edwin-bryant.jpg": [0.318, 0.066, 0.715, 0.49, 0.424],
  "keenan-austin-reed.jpg": [0.32, 0.162, 0.638, 0.498, 0.336],
  "kevin-harris.jpg": [0.324, 0.135, 0.833, 0.676, 0.541],
  "kevin-kelley.jpg": [0.273, 0.04, 0.734, 0.525, 0.485],
  "killer-mike.jpg": [0.176, 0.068, 0.757, 0.687, 0.619],
  "lance-gross.jpg": [0.418, 0.076, 0.676, 0.35, 0.274],
  "lanoral-thomas.jpg": [0.377, 0.11, 0.703, 0.454, 0.344],
  "lemia-jenkins.jpg": [0.318, 0.113, 0.653, 0.467, 0.354],
  "meredith-lilly.jpg": [0.363, 0.128, 0.704, 0.487, 0.359],
  "nicole-venable.jpg": [0.211, 0.233, 0.785, 0.839, 0.606],
  "nina-packer.jpg": [0.257, 0.095, 0.56, 0.415, 0.32],
  "rahsheim-wright.jpg": [0.343, 0.108, 0.633, 0.414, 0.306],
  "robert-west.jpg": [0.3, 0.015, 0.625, 0.359, 0.344],
  "stefanie-brown-james.jpg": [0.313, 0.147, 0.68, 0.533, 0.386],
  "steven-reed.jpg": [0.24, 0.05, 0.762, 0.601, 0.551],
  "tezlyn-figaro.jpg": [0.283, 0.164, 0.672, 0.574, 0.41],
  "toni-rose.jpg": [0.286, 0.178, 0.712, 0.624, 0.446],
  "trey-daniels.jpg": [0.384, 0.077, 0.682, 0.393, 0.316],
  "waikinya-clanton.jpg": [0.208, 0.013, 0.794, 0.632, 0.619],
  "frederica-wilson.jpg": [0.256, 0.315, 0.764, 0.658, 0.343],
  "nathan-fluellen.jpg": [0.2, 0.306, 0.795, 0.772, 0.466],
  "hamilton-grant.jpg": [0.411, 0.136, 0.658, 0.53, 0.394],
  "alan-williams.jpg": [0.215, 0.053, 0.916, 0.527, 0.474],
  "terrance-woodbury.jpg": [0.406, 0.118, 0.71, 0.382, 0.265],
  "amaris-johnson.jpg": [0.326, 0.147, 0.727, 0.415, 0.268],
  "brittany-holloman.jpg": [0.307, 0.155, 0.677, 0.402, 0.247],
  "campus.jpg": [0.367, 0.635, 0.477, 0.723, 0.088],
  "chris-mic.jpg": [0.326, 0.177, 0.584, 0.349, 0.172],
  "chris-portrait.jpg": [0.33, 0.112, 0.631, 0.313, 0.2],
  "chris-stage.jpg": [0.21, 0.099, 0.418, 0.238, 0.139],
  "crowd-2.jpg": [0.02, 0.45, 0.98, 0.72, 0.13],
  "crowd.jpg": [0.05, 0.38, 0.96, 0.66, 0.1],
  "group-brothers.jpg": [0.141, 0.226, 0.939, 0.605, 0.17],
  "group-delta.jpg": [0.25, 0.23, 0.826, 0.408, 0.13],
  "group-sisters.jpg": [0.102, 0.272, 0.965, 0.496, 0.14],
  "keisha-mulfort.jpg": [0.246, 0.158, 0.66, 0.435, 0.277],
  "lounge.jpg": [0.2, 0.3, 0.88, 0.5, 0.1],
  "makeda-mclune.jpg": [0.273, 0.142, 0.771, 0.474, 0.33],
  "makeda-mic.jpg": [0.33, 0.09, 0.56, 0.37, 0.21],
  "presentation.jpg": [0.349, 0.151, 0.734, 0.381, 0.14],
  "room.jpg": [0.4, 0.28, 0.99, 0.95, 0.3],
  "stage-wide.jpg": [0.396, 0.133, 0.86, 0.403, 0.21],
  "stage.jpg": [0.288, 0.147, 0.748, 0.4, 0.144],
  "wilson-tribute.jpg": [0.199, 0.233, 0.576, 0.694, 0.216]
};
/* Position each cover-cropped photo so the padded face box (head top + chin + sides) stays inside the frame.
   If it can't fit at this box shape, show the whole photo (contain) over a blurred copy instead of cutting anyone.
   Every photo is re-fitted whenever its frame changes size (ResizeObserver), so layout shifts can't cut a face. */
(() => {
  const faceOf = img => img.dataset.face ? img.dataset.face.split(",").map(Number) : HA.faces[(img.getAttribute("src") || "").split("/").pop().split("?")[0]];
  const fit = img => {
    const f = faceOf(img); if (!f) return;
    const W = img.clientWidth, H = img.clientHeight, w = img.naturalWidth, h = img.naturalHeight;
    if (!W || !H || !w || !h) return;
    const [x0, y0, x1, y1, fh] = f, fw = fh * h / w;
    const bx0 = Math.max(0, x0 - fw * 0.35), bx1 = Math.min(1, x1 + fw * 0.35);
    const by0 = Math.max(0, y0 - fh * 0.6), by1 = Math.min(1, y1 + fh * 0.3);
    const s = Math.max(W / w, H / h), rw = w * s, rh = h * s;
    const wrap = img.parentElement;
    if ((bx1 - bx0) * rw > W + 1 || (by1 - by0) * rh > H + 1) {
      img.style.objectFit = "contain"; img.style.objectPosition = "50% 50%";
      wrap.classList.add("face-contain"); wrap.style.setProperty("--ph", `url("${img.currentSrc || img.src}")`); return;
    }
    img.style.objectFit = "cover"; wrap.classList.remove("face-contain");
    const cx = (bx0 + bx1) / 2 * rw, cy = (by0 + by1) / 2 * rh;
    const ox = Math.min(Math.max(cx - W / 2, 0), rw - W);
    let oy = Math.min(Math.max(cy - H / 2, 0), rh - H);
    oy = Math.min(oy, by0 * rh); // never push the top of a head out of frame
    img.style.objectPosition = `${-ox}px ${-oy}px`;
  };
  const ro = new ResizeObserver(es => es.forEach(e => fit(e.target)));
  const seen = new WeakSet();
  HA.fitFaces = (root = document) => root.querySelectorAll("img").forEach(img => {
    if (!faceOf(img)) return;
    if (!seen.has(img)) { seen.add(img); ro.observe(img); img.addEventListener("load", () => fit(img)); }
    if (img.complete) fit(img);
  });
  let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => HA.fitFaces(), 20); }).observe(document.documentElement, { childList: true, subtree: true });
})();
