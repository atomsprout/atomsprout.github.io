const canvas = document.querySelector('.seed-canvas');
const panel = canvas.closest('.seed-panel');
const toggle = panel.querySelector('.seed-motion');
const ctx = canvas.getContext('2d');

if (ctx) {
  const rings = [
    [0, -.79, .09], [.19, -.64, .15], [.38, -.40, .20],
    [.49, -.12, .23], [.48, .16, .20], [.35, .40, .15],
    [.17, .57, .10], [0, .65, .06],
  ];
  const count = 8;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let phase = 0;
  let previousTime;
  let width;
  let height;
  let manualPause = false;
  let visible = true;

  function line(from, to, color, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function atom(x, y, radius, color, halo) {
    ctx.beginPath();
    if (halo) {
      ctx.arc(x, y, radius + 4, 0, 2 * Math.PI);
      ctx.fillStyle = halo;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function draw() {
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);
    const cx = width * .50;
    const cy = height * .535;
    const unit = Math.min(width * .36, height * .47);

    ctx.save();
    ctx.translate(cx, cy);
    const orbits = [[0.20, .42, 2.23], [0.19, .54, .66], [0, .72, -.10]];
    orbits.forEach(([offset, depth, angle], index) => {
      const radius = unit * (.99 - index * .035);
      ctx.beginPath();
      ctx.ellipse(0, unit * offset, radius, unit * depth, angle, 0, 2 * Math.PI);
      ctx.setLineDash(index === 0 ? [2, 5] : []);
      ctx.strokeStyle = index === 1 ? '#3c77574d' : '#50856b4f';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.restore();

    const turn = .35 + Math.sin(phase) * .34;
    const tilt = -.37;
    function project(x, y, z) {
      const flattenedY = y + z * .27;
      return {
        x: cx + unit * (x * Math.cos(tilt) - flattenedY * Math.sin(tilt)),
        y: cy + unit * (x * Math.sin(tilt) + flattenedY * Math.cos(tilt)),
        z,
      };
    }
    const lattice = rings.map(([radius, y, taper], ring) => Array.from({length: count}, (_, i) => {
      const angle = turn + (i + (ring % 2) * .5) * 2 * Math.PI / count;
      return project(Math.cos(angle) * radius - y * taper, y, Math.sin(angle) * radius * .72);
    }));

    // Draw back edges first so the front of the seed is easier to read.
    const bonds = [];
    for (let row = 0; row < lattice.length; row++) {
      for (let i = 0; i < count; i++) {
        const from = lattice[row][i];
        const next = (i + 1) % count;
        if (row > 0 && row < lattice.length - 1) bonds.push([from, lattice[row][next]]);
        if (row > 0 && row < lattice.length - 1) {
          bonds.push([from, lattice[row - 1][i]], [from, lattice[row - 1][(i + count + (row % 2 ? 1 : -1)) % count]]);
        }
        if (row === lattice.length - 1) bonds.push([from, lattice[row - 1][i]]);
      }
    }
    bonds.sort(([a, b], [c, d]) => a.z + b.z - c.z - d.z);
    for (const [a, b] of bonds) {
      const depth = (a.z + b.z) / 2;
      line(a, b, depth > 0 ? '#205849b8' : '#54896565', depth > 0 ? 1.4 : 1);
    }
    for (const point of lattice.slice(1, -1).flat().sort((a, b) => a.z - b.z)) {
      atom(point.x, point.y, 2.2 + point.z * 2.5, point.z > 0 ? '#27644f' : '#78a18c');
    }
    for (const ring of [lattice[0], lattice.at(-1)]) {
      atom(ring[0].x, ring[0].y, 3.8, '#27644f', '#42866c28');
    }

    const tip = lattice[0][0];
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.bezierCurveTo(tip.x + .07 * unit, tip.y - .25 * unit, tip.x + .22 * unit, tip.y - .30 * unit, tip.x + .32 * unit, tip.y - .31 * unit);
    ctx.bezierCurveTo(tip.x + .28 * unit, tip.y - .11 * unit, tip.x + .17 * unit, tip.y - .04 * unit, tip.x, tip.y);
    ctx.fillStyle = '#80ad662e';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#427956';
    ctx.stroke();
    line(tip, {x:tip.x + .21 * unit, y:tip.y - .21 * unit}, '#42795670');
    const travelingAtoms = [
      [-.79, -.17, '#336e57', '#45886b26'], [.74, .37, '#a45b2c', '#c1844d3b'],
      [-.61, .75, '#59866f', '#5b99752a'], [.64, -.48, '#609271', '#77a7762d'],
    ];
    travelingAtoms.forEach(([x, y, color, halo], index) => {
      const shift = Math.sin(phase * .55 + index) * .055;
      atom(cx + unit * (x + shift), cy + unit * y, index < 2 ? 4.4 : 3.1, color, halo);
    });
  }

  function animate(time) {
    if (previousTime !== undefined) phase += Math.min(time - previousTime, 50) / 2600;
    previousTime = time;
    draw();
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previousTime = undefined;
    toggle.hidden = motion.matches;
    toggle.setAttribute('aria-label', manualPause ? 'Play seed animation' : 'Pause seed animation');
    toggle.textContent = manualPause ? '▶' : 'Ⅱ';
    if (!manualPause && !motion.matches && visible && !document.hidden) frame = requestAnimationFrame(animate);
    else draw();
  }

  function resize() {
    const {width: nextWidth, height: nextHeight} = canvas.getBoundingClientRect();
    width = nextWidth;
    height = nextHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
  }

  panel.classList.add('has-art');
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }).observe(panel);
  toggle.addEventListener('click', () => {
    manualPause = !manualPause;
    syncMotion();
  });
  motion.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  resize();
  syncMotion();
}
