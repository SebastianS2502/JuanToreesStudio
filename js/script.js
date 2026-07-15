/* ================================================================
FRAGMA SALON BOUTIQUE - SCRIPT PRINCIPAL
Este archivo contiene:
Efecto de partículas en el hero
Menú móvil
Animaciones al hacer scroll
Navegación suave
================================================================ */
document.addEventListener('DOMContentLoaded', function() {
    // ============================================================
    // 1. EFECTO DE PARTÍCULAS EN EL HERO
    // ============================================================
    const canvas = document.getElementById('particles-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let animationId = null;
        
        // Detectar preferencias de accesibilidad
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        // Configuración de partículas
        const config = {
            particleCount: prefersReducedMotion ? 20 : 60,
            maxSpeed: prefersReducedMotion ? 0.2 : 0.5,
            particleSize: 2,
            connectionDistance: 120,
            lineOpacity: 0.2,
            mouseRadius: 150
        };
        
        // Función debounce para optimizar resize
        function debounce(func, wait) {
            let timeout;
            return function(...args) {
                clearTimeout(timeout);
                timeout = setTimeout(() => func.apply(this, args), wait);
            }
        }
        
        function resizeCanvas() {
            const hero = document.querySelector('.hero');
            if (hero) {
                canvas.width = hero.offsetWidth;
                canvas.height = hero.offsetHeight;
            }
        }
        
        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * config.maxSpeed;
                this.vy = (Math.random() - 0.5) * config.maxSpeed;
                this.radius = Math.random() * config.particleSize + 1;
            }
            
            update() {
                this.x += this.vx;
                this.y += this.vy;
                
                if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
                if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
                
                this.x = Math.max(0, Math.min(canvas.width, this.x));
                this.y = Math.max(0, Math.min(canvas.height, this.y));
            }
            
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(212, 175, 55, 0.8)`; // ✅ Corregido
                ctx.fill();
            }
        }
        
        function initParticles() {
            particles = [];
            const isMobile = window.innerWidth < 768;
            const count = isMobile ? Math.floor(config.particleCount * 0.4) : config.particleCount;
            
            for (let i = 0; i < count; i++) {
                particles.push(new Particle());
            }
        }
        
        function drawConnections() {
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance < config.connectionDistance) {
                        const opacity = (1 - distance / config.connectionDistance) * config.lineOpacity;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(212, 175, 55, ${opacity})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
        }
        
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            particles.forEach(particle => {
                particle.update();
                particle.draw();
            });
            
            drawConnections();
            animationId = requestAnimationFrame(animate);
        }
        
        resizeCanvas();
        initParticles();
        animate();
        
        // Resize con debounce
        window.addEventListener('resize', debounce(() => {
            resizeCanvas();
            initParticles();
        }, 250));
        
        // Pausar cuando no es visible
        const heroObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !animationId) {
                    animate();
                } else if (!entry.isIntersecting && animationId) {
                    cancelAnimationFrame(animationId);
                    animationId = null;
                }
            });
        });
        
        const hero = document.querySelector('.hero');
        if (hero) heroObserver.observe(hero);
    }
    
    // ============================================================
    // 2. MENÚ MÓVIL
    // ============================================================
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (mobileMenuToggle && navLinks) {
        mobileMenuToggle.addEventListener('click', function() {
            this.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
    }
    
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            if (mobileMenuToggle) mobileMenuToggle.classList.remove('active');
            if (navLinks) navLinks.classList.remove('active');
        });
    });
    
    // ============================================================
    // 3. ANIMACIONES AL SCROLL
    // ============================================================
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                if (entry.target.classList.contains('pricing-card') || 
                    entry.target.classList.contains('review-card') || 
                    entry.target.classList.contains('gallery-item')) {
                    const index = Array.from(entry.target.parentElement.children).indexOf(entry.target);
                    entry.target.style.transitionDelay = `${index * 0.1}s`;
                }
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.pricing-card, .gallery-item, .review-card').forEach(el => {
        observer.observe(el);
    });
    
    // ============================================================
    // 4. SMOOTH SCROLL
    // ============================================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            
            if (target) {
                const navbar = document.querySelector('.navbar');
                const navbarHeight = navbar ? navbar.offsetHeight : 80;
                const offsetTop = target.offsetTop - navbarHeight - 20;
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // ============================================================
    // 5. EFECTO NAVBAR AL SCROLL
    // ============================================================
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 100) {
                navbar.style.background = 'rgba(26, 26, 26, 0.98)';
                navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.3)';
            } else {
                navbar.style.background = 'rgba(26, 26, 26, 0.95)';
                navbar.style.boxShadow = 'none';
            }
        });
    }
    
    // ============================================================
    // 6. LAZY LOADING PARA IMÁGENES (OPCIONAL)
    // ============================================================
    const images = document.querySelectorAll('.gallery-img[data-src]');
    if (images.length > 0) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    }
    
    console.log('✨ Juan Torres Studio - Website cargado correctamente');
});