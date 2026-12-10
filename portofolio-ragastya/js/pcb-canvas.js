/* =========================================================
   ANIMATED HTML5 CANVAS PCB CIRCUIT BACKGROUND
   ========================================================= */

const PcbBackground = (() => {
    let animationsRunning = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let canvas = null;
    let ctx = null;
    let width = 0;
    let height = 0;
    let pulses = [];
    const gridSize = 48;
    const mouse = { x: -999, y: -999 };

    function createPulse() {
        const cols = Math.floor(width / gridSize);
        const rows = Math.floor(height / gridSize);
        const startX = Math.floor(Math.random() * (cols + 1)) * gridSize;
        const startY = Math.floor(Math.random() * (rows + 1)) * gridSize;
        const dirs = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 }
        ];
        const dir = dirs[Math.floor(Math.random() * dirs.length)];
        return {
            x: startX,
            y: startY,
            dx: dir.dx,
            dy: dir.dy,
            speed: 1.2 + Math.random() * 1.4,
            color: Math.random() > 0.5 ? '#10B981' : '#06B6D4',
            trail: [],
            maxTrail: 14 + Math.floor(Math.random() * 14),
            life: 120 + Math.random() * 160
        };
    }

    function initPulses() {
        const count = Math.min(24, Math.max(10, Math.floor(window.innerWidth / 65)));
        pulses = Array.from({ length: count }, createPulse);
    }

    function resizeCanvas() {
        if (!canvas) return;
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initPulses();
    }

    function draw() {
        if (!ctx) return;
        ctx.clearRect(0, 0, width, height);

        // Orthogonal PCB grid
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.045)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x <= width; x += gridSize) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
        }
        for (let y = 0; y <= height; y += gridSize) {
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
        }
        ctx.stroke();

        // Mouse proximity glow
        if (mouse.x > 0 && mouse.y > 0) {
            const nearestX = Math.round(mouse.x / gridSize) * gridSize;
            const nearestY = Math.round(mouse.y / gridSize) * gridSize;
            const grad = ctx.createRadialGradient(nearestX, nearestY, 2, nearestX, nearestY, 120);
            grad.addColorStop(0, 'rgba(6, 182, 212, 0.14)');
            grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(nearestX, nearestY, 120, 0, Math.PI * 2);
            ctx.fill();
        }

        // Data pulses
        pulses.forEach((p, idx) => {
            if (animationsRunning) {
                p.trail.push({ x: p.x, y: p.y });
                if (p.trail.length > p.maxTrail) p.trail.shift();

                p.x += p.dx * p.speed;
                p.y += p.dy * p.speed;
                p.life--;

                if (Math.abs(p.x % gridSize) < p.speed && Math.abs(p.y % gridSize) < p.speed && Math.random() < 0.25) {
                    p.x = Math.round(p.x / gridSize) * gridSize;
                    p.y = Math.round(p.y / gridSize) * gridSize;
                    if (p.dx !== 0) {
                        p.dx = 0;
                        p.dy = Math.random() > 0.5 ? 1 : -1;
                    } else {
                        p.dy = 0;
                        p.dx = Math.random() > 0.5 ? 1 : -1;
                    }
                }

                if (p.life <= 0 || p.x < -50 || p.x > width + 50 || p.y < -50 || p.y > height + 50) {
                    pulses[idx] = createPulse();
                }
            }

            if (p.trail.length > 1) {
                ctx.beginPath();
                ctx.moveTo(p.trail[0].x, p.trail[0].y);
                for (let i = 1; i < p.trail.length; i++) {
                    ctx.lineTo(p.trail[i].x, p.trail[i].y);
                }
                ctx.strokeStyle = p.color;
                ctx.globalAlpha = 0.28;
                ctx.lineWidth = 1.6;
                ctx.stroke();
            }

            ctx.globalAlpha = 0.85;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        });

        requestAnimationFrame(draw);
    }

    function init(canvasId = 'pcb-canvas') {
        canvas = document.getElementById(canvasId);
        if (!canvas) return;
        ctx = canvas.getContext('2d');
        document.body.classList.toggle('animations-paused', !animationsRunning);

        window.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });
        window.addEventListener('resize', resizeCanvas);

        resizeCanvas();
        draw();
    }

    function toggle() {
        animationsRunning = !animationsRunning;
        document.body.classList.toggle('animations-paused', !animationsRunning);
        return animationsRunning;
    }

    function isRunning() {
        return animationsRunning;
    }

    return { init, toggle, isRunning };
})();

