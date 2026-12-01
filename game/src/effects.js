// Particles, floating coin texts, day banners and a small harvest shake.
export function makeGardenEffects() {
  const particles = [];
  const floats = [];
  let banner = null;
  let shake = 0;
  return {
    get shake() { return shake; },
    get banner() { return banner; },
    burst(x, y, color, count) {
      for (let i = 0; i < (count || 14); i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 3.2;
        particles.push({
          x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1.2,
          life: 1, color, size: 2 + Math.random() * 4,
        });
      }
    },
    floatText(x, y, text, color) {
      floats.push({ x, y, text, color: color || '#fff7cc', life: 1 });
    },
    showBanner(text, sub, seconds) {
      banner = { text, sub: sub || '', until: performance.now() + (seconds || 1800) * 1 };
    },
    addShake(amount) {
      shake = Math.min(7, shake + amount);
    },
    update(dt) {
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life -= dt * 1.6;
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        if (particles[i].life <= 0) particles.splice(i, 1);
      }
      for (const f of floats) { f.y -= 0.7; f.life -= dt * 1.1; }
      for (let i = floats.length - 1; i >= 0; i--) {
        if (floats[i].life <= 0) floats.splice(i, 1);
      }
      if (banner && performance.now() > banner.until) banner = null;
      shake = Math.max(0, shake - dt * 22);
    },
    draw(ctx) {
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const f of floats) {
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = f.color;
        ctx.strokeStyle = 'rgba(0,0,0,.55)';
        ctx.lineWidth = 4;
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;
      if (banner) {
        const cx = 640;
        ctx.textAlign = 'center';
        ctx.font = 'bold 44px sans-serif';
        ctx.fillStyle = 'rgba(20,40,18,.72)';
        const w = ctx.measureText(banner.text).width + 90;
        ctx.fillRect(cx - w / 2, 300, w, 86);
        ctx.fillStyle = '#fff7cc';
        ctx.fillText(banner.text, cx, 340);
        if (banner.sub) {
          ctx.font = '20px sans-serif';
          ctx.fillStyle = '#e8f5d8';
          ctx.fillText(banner.sub, cx, 372);
        }
      }
    },
  };
}
