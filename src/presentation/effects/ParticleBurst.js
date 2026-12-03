/**
 * Camada: Apresentação
 *
 * Explosão de partículas usada quando uma tarefa é concluída (Lei 7, Emoção).
 */
class ParticleBurst {
  static LIFE_MS = 700;

  constructor() {
    this.particles = [];
  }

  /**
   * Cria uma explosão no ponto indicado.
   * @param {number} x
   * @param {number} y
   * @param {string} hexColor cor das partículas
   * @param {number} radius raio do círculo que "explode" (define velocidade e tamanho)
   */
  spawn(x, y, hexColor, radius) {
    const count = Math.round(10 + radius * 0.25);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = radius * (2 + Math.random() * 3); // píxeis por segundo, proporcional ao tamanho
      this.particles.push({
        x: x + Math.cos(angle) * radius * 0.5,
        y: y + Math.sin(angle) * radius * 0.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: radius * (0.12 + Math.random() * 0.18),
        age: 0,
        hexColor,
      });
    }
  }

  /** @param {number} deltaMs */
  update(deltaMs) {
    const dt = deltaMs / 1000;
    this.particles.forEach((p) => {
      p.age += deltaMs;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.05, dt); // atrito: abrandam ao afastar-se
      p.vy *= Math.pow(0.05, dt);
    });
    this.particles = this.particles.filter((p) => p.age < ParticleBurst.LIFE_MS);
  }

  draw() {
    noStroke();
    this.particles.forEach((p) => {
      const life = 1 - p.age / ParticleBurst.LIFE_MS;
      const c = color(p.hexColor);
      c.setAlpha(255 * life);
      fill(c);
      circle(p.x, p.y, 2 * p.size * life);
    });
  }

  /** @returns {boolean} */
  isEmpty() {
    return this.particles.length === 0;
  }
}
