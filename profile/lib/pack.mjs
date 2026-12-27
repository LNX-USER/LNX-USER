// Settles circles in the dome of the machine: the same input always gives the same pile,
// so the picture changes only when the numbers do.
const STEPS = 5000;

export function settle(radii, { cx, cy, r, floor }) {
  const balls = radii.map((radius, i) => ({
    r: radius,
    x: cx + Math.sin(i * 2.4) * r * 0.45,
    y: cy - r * 0.2 - i * 46,
  }));
  for (let step = 0; step < STEPS; step += 1) {
    const pull = step < STEPS * 0.8 ? 4 : 1;
    for (const ball of balls) ball.y += pull;
    for (let pass = 0; pass < 10; pass += 1) {
      separate(balls);
      for (const ball of balls) contain(ball, { cx, cy, r, floor });
    }
  }
  return balls;
}

function separate(balls) {
  for (let i = 0; i < balls.length; i += 1) {
    for (let j = i + 1; j < balls.length; j += 1) {
      const a = balls[i];
      const b = balls[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const gap = Math.hypot(dx, dy) || 0.01;
      const overlap = a.r + b.r - gap;
      if (overlap <= 0) continue;
      const push = overlap / 2 / gap;
      a.x -= dx * push;
      a.y -= dy * push;
      b.x += dx * push;
      b.y += dy * push;
    }
  }
}

function contain(ball, { cx, cy, r, floor }) {
  if (ball.y > floor - ball.r) ball.y = floor - ball.r;
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const limit = r - ball.r;
  // Balls wait for their turn in a column above the dome: only the sides hold them there
  if (dy < 0 && ball.y < cy - r) {
    ball.x = cx + Math.max(-limit * 0.4, Math.min(limit * 0.4, dx));
    return;
  }
  const distance = Math.hypot(dx, dy);
  if (distance > limit && (dy > 0 || Math.abs(dx) > limit * 0.4)) {
    ball.x = cx + (dx / distance) * limit;
    ball.y = cy + (dy / distance) * limit;
  }
}
