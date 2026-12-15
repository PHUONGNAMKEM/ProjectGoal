/**
 * Draws a night sky on a canvas: twinkling stars (near and far layers), star dust, shooting stars.
 * No framework needed. Returns a stop function (cancels the loop and removes the listeners).
 *
 *   const stop = startStarfield(canvas, { density: 1.5 });
 */

export type StarfieldOptions = {
    /** Multiplier for the number of stars and dust */
    density?: number;
    /** Multiplier for the drift speed (0 = still, but twinkling) */
    speed?: number;
    /** Multiplier for the brightness */
    brightness?: number;
    shootingStars?: boolean;
    /** Pause between two shooting stars [min, max], ms */
    shootingInterval?: [number, number];
    /** Star colors, as "r,g,b" */
    colors?: string[];
};

type Star = {
    x: number;
    y: number;
    r: number;
    alpha: number;
    twinkleSpeed: number;
    phase: number;
    vx: number; // px / ms
    color: string;
};

type ShootingStar = { x: number; y: number; vx: number; vy: number; life: number; maxLife: number };

const DEFAULT_COLORS = ["255,255,255", "220,232,255", "200,220,255", "255,244,220"];
const DUST_COLOR = "190,210,255";

const rand = (min: number, max: number) => Math.random() * (max - min) + min;

export const startStarfield = (canvas: HTMLCanvasElement, options: StarfieldOptions = {}): (() => void) => {
    const {
        density = 1,
        speed = 1,
        brightness = 1,
        shootingStars = true,
        shootingInterval = [4000, 9000],
        colors = DEFAULT_COLORS,
    } = options;

    const ctx = canvas.getContext("2d");
    if (!ctx) return () => {};

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let particles: Star[] = [];
    const shooting: ShootingStar[] = [];
    let nextShootAt = performance.now() + rand(2500, 6000);
    let raf = 0;
    let last = performance.now();

    const createParticles = (): Star[] => {
        // Count follows the screen area, capped for large screens
        const area = w * h;
        const starCount = Math.round(Math.min(420, area / 4200) * density);
        const dustCount = Math.round(Math.min(700, area / 2600) * density);

        const base = () => ({ x: Math.random() * w, y: Math.random() * h, phase: Math.random() * Math.PI * 2 });

        const dust = Array.from({ length: dustCount }, () => ({
            ...base(),
            r: rand(0.2, 0.5),
            alpha: rand(0.08, 0.3),
            twinkleSpeed: rand(0.2, 0.8),
            vx: rand(0.001, 0.004),
            color: DUST_COLOR,
        }));
        const stars = Array.from({ length: starCount }, () => {
            const near = Math.random() < 0.18; // "near" stars: bigger, brighter, faster, which gives depth
            return {
                ...base(),
                r: near ? rand(0.9, 1.6) : rand(0.35, 0.9),
                alpha: near ? rand(0.65, 1) : rand(0.35, 0.8),
                twinkleSpeed: rand(0.6, 2.2),
                vx: near ? rand(0.012, 0.03) : rand(0.003, 0.01),
                color: colors[Math.floor(Math.random() * colors.length)],
            };
        });
        return [...dust, ...stars]; // dust first, so it sits under the stars
    };

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        particles = createParticles();
    };

    const drawDot = (x: number, y: number, r: number, color: string, alpha: number) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color},${alpha})`;
        ctx.fill();
    };

    const drawParticles = (t: number) => {
        for (const p of particles) {
            const twinkle = 0.55 + 0.45 * Math.sin(t * p.twinkleSpeed + p.phase);
            const alpha = Math.min(1, p.alpha * twinkle * brightness);
            drawDot(p.x, p.y, p.r, p.color, alpha);
            if (p.r > 1.1) drawDot(p.x, p.y, p.r * 3.2, p.color, alpha * 0.08); // glow
        }
    };

    const spawnShootingStar = () => {
        const angle = rand(Math.PI * 0.12, Math.PI * 0.28); // diagonal, down to the right
        const v = rand(0.7, 1.1);
        shooting.push({
            x: rand(w * 0.05, w * 0.7),
            y: rand(0, h * 0.35),
            vx: Math.cos(angle) * v,
            vy: Math.sin(angle) * v,
            life: 0,
            maxLife: rand(700, 1200),
        });
    };

    const drawShootingStars = (dt: number) => {
        for (let i = shooting.length - 1; i >= 0; i--) {
            const s = shooting[i];
            s.life += dt;
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            const p = s.life / s.maxLife;
            if (p >= 1) {
                shooting.splice(i, 1);
                continue;
            }
            const fade = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8; // appears fast, then fades out
            const tx = s.x - s.vx * 110;
            const ty = s.y - s.vy * 110;
            const grad = ctx.createLinearGradient(s.x, s.y, tx, ty);
            grad.addColorStop(0, `rgba(255,255,255,${Math.min(1, 0.9 * fade * brightness)})`);
            grad.addColorStop(1, "rgba(255,255,255,0)");
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.4;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(tx, ty);
            ctx.stroke();
        }
    };

    const frame = (now: number) => {
        // dt keeps the same speed at 60Hz and 144Hz; capped at 50ms so nothing jumps when the tab is shown again
        const dt = Math.max(0, Math.min(now - last, 50));
        last = now;

        ctx.clearRect(0, 0, w, h);
        for (const p of particles) {
            p.x += p.vx * speed * dt;
            if (p.x > w) p.x -= w;
        }
        drawParticles(now / 1000);

        if (shootingStars && now >= nextShootAt) {
            spawnShootingStar();
            nextShootAt = now + rand(shootingInterval[0], shootingInterval[1]);
        }
        drawShootingStars(dt);

        raf = requestAnimationFrame(frame);
    };

    const start = () => {
        cancelAnimationFrame(raf);
        if (reduceMotion) {
            ctx.clearRect(0, 0, w, h);
            drawParticles(0);
            return;
        }
        last = performance.now();
        raf = requestAnimationFrame(frame);
    };

    const onResize = () => {
        resize();
        if (reduceMotion) start();
    };
    const onVisibility = () => {
        if (document.hidden) cancelAnimationFrame(raf);
        else start();
    };

    resize();
    start();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", onVisibility);
    };
};
