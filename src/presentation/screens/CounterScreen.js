/**
 * Camada: Apresentação
 *
 * Ecrã do contador (RF12–RF15).
 * - Tocar em qualquer ponto: +1, com uma onda coral no sítio do toque.
 * - Arrastar na vertical (acima de um limiar): −1, uma vez por gesto.
 * - Pressão longa: repor a zero.
 */
class CounterScreen extends Screen {
  static RIPPLE_MS = 600;
  static DECREMENT_THRESHOLD = 0.08; // fração da unidade do layout

  /**
   * @param {Counter} counter
   * @param {object} options ver Screen
   */
  constructor(counter, options) {
    super(options);
    this.counter = counter;
    this.ripples = []; // ondas de feedback: { x, y, age, maxRadius }
    this.bump = 0; // animação do número: >0 cresce (+1), <0 encolhe (−1)
    this.decrementedThisGesture = false;
  }

  update(deltaMs) {
    this.ripples.forEach((ripple) => { ripple.age += deltaMs; });
    this.ripples = this.ripples.filter((ripple) => ripple.age < CounterScreen.RIPPLE_MS);
    // O "salto" do número regressa suavemente a zero.
    this.bump *= Math.pow(0.002, deltaMs / 1000);
    if (Math.abs(this.bump) < 0.001) this.bump = 0;
  }

  onTap(x, y) {
    this.counter.increment();
    this.addRipple(x, y, this.layout.unit * 0.22);
    this.bump = 1;
    this.notifyChange();
  }

  onDragStart() {
    this.decrementedThisGesture = false;
  }

  onDrag(dx, dy) {
    if (this.decrementedThisGesture) return;
    if (Math.abs(dy) < this.layout.unit * CounterScreen.DECREMENT_THRESHOLD) return;
    this.decrementedThisGesture = true;
    if (this.counter.decrement()) {
      this.bump = -1;
      this.notifyChange();
    }
  }

  onLongPress(x, y) {
    if (this.counter.getValue() === 0) return;
    this.counter.reset();
    this.addRipple(x, y, this.layout.unit * 0.6);
    this.bump = -1;
    this.notifyChange();
  }

  getAccentColor() {
    return Theme.colors.coral;
  }

  /** Acrescenta uma onda de feedback no ponto tocado (Lei 7, Emoção). */
  addRipple(x, y, maxRadius) {
    this.ripples.push({ x, y, age: 0, maxRadius });
  }

  draw() {
    const { width, height, centerX, centerY, bigNumberSize } = this.layout;
    noStroke();
    fill(Theme.colors.background);
    rect(0, 0, width, height);

    // Ondas: crescem e desvanecem.
    noFill();
    this.ripples.forEach((ripple) => {
      const t = ripple.age / CounterScreen.RIPPLE_MS; // 0 → 1
      const eased = 1 - Math.pow(1 - t, 3);
      const ringColor = color(Theme.colors.coral);
      ringColor.setAlpha(200 * (1 - t));
      stroke(ringColor);
      strokeWeight(this.layout.unit * 0.012 * (1 - t) + 1);
      circle(ripple.x, ripple.y, 2 * ripple.maxRadius * eased);
    });

    // Número: encolhe a letra quando tem muitos algarismos, para caber na largura.
    const label = String(this.counter.getValue());
    const fitScale = Math.min(1, 3 / Math.max(3, label.length));
    const bumpScale = 1 + 0.12 * this.bump;
    noStroke();
    fill(Theme.colors.ink);
    textFont(Theme.fontFamily);
    textAlign(CENTER, CENTER);
    textSize(bigNumberSize * fitScale * bumpScale);
    text(label, centerX, centerY);
  }
}
