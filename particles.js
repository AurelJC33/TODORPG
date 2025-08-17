class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.enabled = true;
        
        this.resizeCanvas();
        this.bindEvents();
        this.startAnimation();
        
        // Create ambient particles
        this.createAmbientParticles();
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    bindEvents() {
        window.addEventListener('resize', () => {
            this.resizeCanvas();
        });
    }
    
    startAnimation() {
        const animate = () => {
            this.update();
            this.render();
            requestAnimationFrame(animate);
        };
        animate();
    }
    
    createAmbientParticles() {
        if (!this.enabled) return;
        
        // Create floating magical orbs
        for (let i = 0; i < 8; i++) {
            this.particles.push(new AmbientParticle(
                Math.random() * this.canvas.width,
                Math.random() * this.canvas.height,
                this.canvas.width,
                this.canvas.height
            ));
        }
        
        // Continuously spawn new ambient particles
        setInterval(() => {
            if (this.enabled && this.particles.filter(p => p instanceof AmbientParticle).length < 8) {
                this.particles.push(new AmbientParticle(
                    Math.random() * this.canvas.width,
                    Math.random() * this.canvas.height,
                    this.canvas.width,
                    this.canvas.height
                ));
            }
        }, 3000);
    }
    
    createLevelUpEffect() {
        if (!this.enabled) return;
        
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        // Create star burst effect
        for (let i = 0; i < 20; i++) {
            const angle = (Math.PI * 2 / 20) * i;
            const speed = 3 + Math.random() * 4;
            
            this.particles.push(new LevelUpParticle(
                centerX,
                centerY,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed
            ));
        }
        
        // Create golden sparkles
        for (let i = 0; i < 30; i++) {
            this.particles.push(new SparkleParticle(
                centerX + (Math.random() - 0.5) * 200,
                centerY + (Math.random() - 0.5) * 200,
                '#FFD700'
            ));
        }
    }
    
    createQuestCompleteEffect() {
        if (!this.enabled) return;
        
        // Create effect at random position in viewport
        const x = this.canvas.width * 0.3 + Math.random() * this.canvas.width * 0.4;
        const y = this.canvas.height * 0.3 + Math.random() * this.canvas.height * 0.4;
        
        // Create green sparkles
        for (let i = 0; i < 15; i++) {
            this.particles.push(new SparkleParticle(
                x + (Math.random() - 0.5) * 100,
                y + (Math.random() - 0.5) * 100,
                '#228B22'
            ));
        }
        
        // Create completion burst
        for (let i = 0; i < 10; i++) {
            const angle = (Math.PI * 2 / 10) * i;
            const speed = 2 + Math.random() * 3;
            
            this.particles.push(new QuestCompleteParticle(
                x,
                y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed
            ));
        }
    }
    
    update() {
        this.particles = this.particles.filter(particle => {
            particle.update();
            return particle.life > 0;
        });
    }
    
    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (!this.enabled) return;
        
        this.particles.forEach(particle => {
            particle.render(this.ctx);
        });
    }
    
    reset() {
        this.particles = [];
        this.createAmbientParticles();
    }
}

class Particle {
    constructor(x, y, vx, vy, life = 1) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.life = life;
        this.maxLife = life;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= 0.01;
    }
    
    render(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
    }
}

class AmbientParticle extends Particle {
    constructor(x, y, canvasWidth, canvasHeight) {
        super(x, y, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, 100);
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.baseRadius = 1 + Math.random() * 2;
        this.pulseSpeed = 0.02 + Math.random() * 0.02;
        this.pulse = 0;
        this.hue = Math.random() * 60 + 30; // Gold to orange range
    }
    
    update() {
        super.update();
        this.pulse += this.pulseSpeed;
        
        // Wrap around screen
        if (this.x < 0) this.x = this.canvasWidth;
        if (this.x > this.canvasWidth) this.x = 0;
        if (this.y < 0) this.y = this.canvasHeight;
        if (this.y > this.canvasHeight) this.y = 0;
        
        // Reset life for ambient particles (they don't die)
        if (this.life <= 0) this.life = this.maxLife;
    }
    
    render(ctx) {
        const radius = this.baseRadius * (1 + Math.sin(this.pulse) * 0.3);
        const alpha = 0.3 + Math.sin(this.pulse) * 0.2;
        
        // Create gradient
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, radius * 2);
        gradient.addColorStop(0, `hsla(${this.hue}, 70%, 60%, ${alpha})`);
        gradient.addColorStop(1, `hsla(${this.hue}, 70%, 60%, 0)`);
        
        ctx.globalAlpha = 1;
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius * 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

class SparkleParticle extends Particle {
    constructor(x, y, color) {
        super(x, y, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4, 60);
        this.color = color;
        this.size = 2 + Math.random() * 3;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.2;
    }
    
    update() {
        super.update();
        this.rotation += this.rotationSpeed;
        this.vy += 0.1; // Gravity
        this.vx *= 0.98; // Air resistance
    }
    
    render(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // Draw sparkle as a 4-pointed star
        ctx.fillStyle = this.color;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            const radius = (i % 2 === 0) ? this.size : this.size / 3;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }
}

class LevelUpParticle extends Particle {
    constructor(x, y, vx, vy) {
        super(x, y, vx, vy, 80);
        this.color = '#FFD700';
        this.size = 3 + Math.random() * 4;
        this.trail = [];
    }
    
    update() {
        // Store trail positions
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 8) {
            this.trail.shift();
        }
        
        super.update();
        this.vy += 0.05; // Slight gravity
        this.vx *= 0.99; // Air resistance
    }
    
    render(ctx) {
        const alpha = this.life / this.maxLife;
        
        // Draw trail
        for (let i = 0; i < this.trail.length; i++) {
            const point = this.trail[i];
            const trailAlpha = (i / this.trail.length) * alpha * 0.5;
            const trailSize = this.size * (i / this.trail.length);
            
            ctx.globalAlpha = trailAlpha;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(point.x, point.y, trailSize, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Draw main particle
        ctx.globalAlpha = alpha;
        
        // Create glowing effect
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 2);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw core
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

class QuestCompleteParticle extends Particle {
    constructor(x, y, vx, vy) {
        super(x, y, vx, vy, 50);
        this.color = '#228B22';
        this.size = 2 + Math.random() * 2;
        this.pulse = 0;
        this.pulseSpeed = 0.1;
    }
    
    update() {
        super.update();
        this.pulse += this.pulseSpeed;
        this.vy += 0.08; // Gravity
        this.vx *= 0.97; // Air resistance
    }
    
    render(ctx) {
        const alpha = this.life / this.maxLife;
        const pulseSize = this.size * (1 + Math.sin(this.pulse) * 0.3);
        
        ctx.globalAlpha = alpha;
        
        // Create glowing effect
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, pulseSize * 2);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, pulseSize * 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw core
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, pulseSize, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Export for use in other scripts
window.ParticleSystem = ParticleSystem;