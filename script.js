/* ==========================================================================
   INTERACTIVE LOGIC - MANOJ V PORTFOLIO
   ========================================================================== */

console.log('Portfolio script loading...');

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded');
    console.log('Three.js loaded:', typeof THREE !== 'undefined');
    // 1. PRELOADER CONTROLLER
    const preloader = document.getElementById('preloader');
    document.body.classList.add('preloader-active');
    
    // Safety fallback to make sure page displays even if loading takes too long
    const preloaderTimeout = setTimeout(dismissPreloader, 3000);
    
    window.addEventListener('load', () => {
        clearTimeout(preloaderTimeout);
        dismissPreloader();
    });
    
    function dismissPreloader() {
        if (preloader && !preloader.classList.contains('fade-out')) {
            preloader.classList.add('fade-out');
            document.body.classList.remove('preloader-active');
            
            // Start animations in view
            triggerScrollReveal();
        }
    }

    // 2. THEME SWITCHER (DARK / LIGHT)
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const themeIcon = themeToggleBtn.querySelector('i');
    
    // Check saved preference
    const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        themeIcon.className = 'fa-solid fa-sun';
    } else {
        document.body.classList.remove('light-theme');
        themeIcon.className = 'fa-solid fa-moon';
    }
    
    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        
        if (isLight) {
            localStorage.setItem('portfolio-theme', 'light');
            themeIcon.className = 'fa-solid fa-sun';
        } else {
            localStorage.setItem('portfolio-theme', 'dark');
            themeIcon.className = 'fa-solid fa-moon';
        }
        
        // Redraw canvas particles with appropriate color based on theme
        init3DParticles();
    });

    // 3. MOBILE MENU NAVIGATION
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');
    
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        mobileMenu.classList.toggle('open');
        document.body.classList.toggle('preloader-active'); // Prevent scrolling behind menu
    });
    
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuBtn.classList.remove('active');
            mobileMenu.classList.remove('open');
            document.body.classList.remove('preloader-active');
        });
    });

    // 4. NAVBAR SCROLL EFFECT & ACTIVE STATE
    const header = document.querySelector('.header');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');
    
    window.addEventListener('scroll', () => {
        // Sticky Header Glassmorphism
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Active Link Highlighter on Scroll
        let currentSection = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').substring(1) === currentSection) {
                link.classList.add('active');
            }
        });
    });

    // 5. HERO TYPING EFFECT
    const typingText = document.getElementById('typing-text');
    const roles = ['Software Engineer Aspirant', 'Frontend Developer', 'Problem Solver'];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;
    
    function typeEffect() {
        if (!typingText) return;
        
        const currentRole = roles[roleIndex];
        
        if (isDeleting) {
            typingText.textContent = currentRole.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50; // Faster deleting
        } else {
            typingText.textContent = currentRole.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 120; // Regular typing speed
        }
        
        if (!isDeleting && charIndex === currentRole.length) {
            isDeleting = true;
            typingSpeed = 1500; // Pause at end of word
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            typingSpeed = 500; // Pause before typing next word
        }
        
        setTimeout(typeEffect, typingSpeed);
    }
    
    // Start typing
    setTimeout(typeEffect, 1000);

    // 6. SCROLL REVEAL (Intersection Observer)
    const revealItems = document.querySelectorAll('.reveal-item');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-visible');
                
                // Trigger stats count up when About section enters
                if (entry.target.classList.contains('about-stats-col')) {
                    startCounterAnimation();
                }
                // Trigger skills progress bar load when Skills enters
                if (entry.target.classList.contains('skills-grid')) {
                    document.body.classList.add('skills-animated');
                }
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });
    
    function triggerScrollReveal() {
        revealItems.forEach(item => {
            revealObserver.observe(item);
        });
    }

    // 7. STATS COUNTER ANIMATION
    let counterStarted = false;
    
    function startCounterAnimation() {
        if (counterStarted) return;
        counterStarted = true;
        
        const stats = document.querySelectorAll('.stat-number');
        stats.forEach(stat => {
            const target = parseFloat(stat.getAttribute('data-target'));
            const isDecimal = target % 1 !== 0;
            const duration = 2000; // 2 seconds duration
            const startTime = performance.now();
            
            function updateNumber(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Ease out cubic
                const easeProgress = 1 - Math.pow(1 - progress, 3);
                const currentVal = easeProgress * target;
                
                if (isDecimal) {
                    stat.textContent = currentVal.toFixed(1);
                } else {
                    stat.textContent = Math.floor(currentVal) + '+';
                }
                
                if (progress < 1) {
                    requestAnimationFrame(updateNumber);
                } else {
                    stat.textContent = isDecimal ? target : target + '+';
                }
            }
            
            requestAnimationFrame(updateNumber);
        });
    }

    // 8. INTERACTIVE TRUE 3D CANVAS PARTICLES
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas?.getContext('2d');
    let particles3DArray = [];
    let animationFrameId;
    const fov = 400; // Field of view / perspective depth factor
    
    const mouse = {
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
        targetX: window.innerWidth / 2,
        targetY: window.innerHeight / 2
    };
    
    window.addEventListener('mousemove', (e) => {
        mouse.targetX = e.clientX;
        mouse.targetY = e.clientY;
    });
    
    window.addEventListener('resize', () => {
        init3DParticles();
    });
    
    class Particle3D {
        constructor(x, y, z, size) {
            this.x = x;
            this.y = y;
            this.z = z;
            this.baseSize = size;
            
            // Speed of floating through depth
            this.speedZ = -0.5 - Math.random() * 0.5;
        }
        
        rotateX(angle) {
            const rad = angle * Math.PI / 180;
            const cos = Math.cos(rad);
            const sin = Math.sin(rad);
            const y1 = this.y * cos - this.z * sin;
            const z1 = this.z * cos + this.y * sin;
            this.y = y1;
            this.z = z1;
        }
        
        rotateY(angle) {
            const rad = angle * Math.PI / 180;
            const cos = Math.cos(rad);
            const sin = Math.sin(rad);
            const x1 = this.x * cos - this.z * sin;
            const z1 = this.z * cos + this.x * sin;
            this.x = x1;
            this.z = z1;
        }
        
        update(rotateSpeedX, rotateSpeedY) {
            // Apply mouse-driven camera rotations
            if (rotateSpeedX !== 0) this.rotateX(rotateSpeedX);
            if (rotateSpeedY !== 0) this.rotateY(rotateSpeedY);
            
            // Move through 3D space (towards the viewport)
            this.z += this.speedZ;
            
            // Recycle particles once they get too close to the screen
            if (this.z <= -fov) {
                this.z = fov + Math.random() * 200;
                this.x = (Math.random() - 0.5) * 800;
                this.y = (Math.random() - 0.5) * 800;
            }
        }
        
        project() {
            // 3D coordinate projection onto 2D viewport coordinates
            const scale = fov / (fov + this.z);
            const projX = this.x * scale + canvas.width / 2;
            const projY = this.y * scale + canvas.height / 2;
            const size = this.baseSize * scale;
            
            return { x: projX, y: projY, size: size, scale: scale };
        }
    }
    
    function init3DParticles() {
        if (!canvas || !ctx) return;
        
        cancelAnimationFrame(animationFrameId);
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        particles3DArray = [];
        
        // Define appropriate particle count based on display size
        const count = Math.floor((canvas.width * canvas.height) / 10000);
        
        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * 1000;
            const y = (Math.random() - 0.5) * 1000;
            const z = Math.random() * (fov * 2) - fov;
            const size = Math.random() * 2 + 1.5;
            
            particles3DArray.push(new Particle3D(x, y, z, size));
        }
        
        animate3DParticles();
    }
    
    function animate3DParticles() {
        if (!ctx || !canvas) return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Smooth mouse movement interpolation
        mouse.x += (mouse.targetX - mouse.x) * 0.05;
        mouse.y += (mouse.targetY - mouse.y) * 0.05;
        
        // Calculate camera rotation speeds based on mouse coordinates relative to center
        const rotX = (mouse.y - canvas.height / 2) * 0.0003;
        const rotY = (mouse.x - canvas.width / 2) * 0.0003;
        
        const isLight = document.body.classList.contains('light-theme');
        const particleColor = isLight ? 'rgba(8, 145, 178, ' : 'rgba(34, 211, 238, ';
        const lineColor = isLight ? 'rgba(8, 145, 178, ' : 'rgba(34, 211, 238, ';
        
        // Update positions
        particles3DArray.forEach(p => p.update(rotX, -rotY));
        
        // Draw connecting network lines in 3D
        ctx.lineWidth = 1;
        
        for (let a = 0; a < particles3DArray.length; a++) {
            const pA = particles3DArray[a];
            const projA = pA.project();
            
            // Skip drawing if particle falls out of screen boundaries
            if (projA.x < 0 || projA.x > canvas.width || projA.y < 0 || projA.y > canvas.height) continue;
            
            // Render particle node
            const alphaNode = Math.max(0, Math.min(1 - pA.z / fov, 0.7));
            ctx.beginPath();
            ctx.arc(projA.x, projA.y, Math.max(0.1, projA.size), 0, Math.PI * 2);
            ctx.fillStyle = particleColor + alphaNode + ')';
            ctx.fill();
            
            // Draw connections to nearby nodes
            for (let b = a + 1; b < particles3DArray.length; b++) {
                const pB = particles3DArray[b];
                
                // Calculate distance in 3D coordinates
                const dx = pA.x - pB.x;
                const dy = pA.y - pB.y;
                const dz = pA.z - pB.z;
                const distance3D = Math.sqrt(dx*dx + dy*dy + dz*dz);
                
                if (distance3D < 130) {
                    const projB = pB.project();
                    
                    // Alpha based on average depth and distance
                    const avgZ = (pA.z + pB.z) / 2;
                    const depthAlpha = Math.max(0, Math.min(1 - avgZ / fov, 0.7));
                    const distanceAlpha = 1 - (distance3D / 130);
                    const finalAlpha = Math.min(depthAlpha, distanceAlpha) * 0.15;
                    
                    ctx.beginPath();
                    ctx.moveTo(projA.x, projA.y);
                    ctx.lineTo(projB.x, projB.y);
                    ctx.strokeStyle = lineColor + finalAlpha + ')';
                    ctx.stroke();
                }
            }
        }
        
        animationFrameId = requestAnimationFrame(animate3DParticles);
    }
    
    init3DParticles();

    // 9. DYNAMIC 3D CARD TILT & GLOSS REFLECTION (Stripe & Apple Style)
    const tiltCards = document.querySelectorAll('.tilt-target');
    
    tiltCards.forEach(card => {
        // Inject a glare element dynamically to maintain clean HTML markup
        if (!card.querySelector('.card-glare')) {
            const glare = document.createElement('div');
            glare.className = 'card-glare';
            card.appendChild(glare);
        }
        
        const glare = card.querySelector('.card-glare');
        
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // mouse x position inside the card
            const y = e.clientY - rect.top;  // mouse y position inside the card
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Calculate dynamic rotation angle (max 15 degrees tilt)
            const rotateX = ((centerY - y) / centerY) * 15;
            const rotateY = ((x - centerX) / centerX) * 15;
            
            // Apply Card Tilt Transform
            card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
            
            // Calculate mouse percentage for glare gradient direction
            const percentX = (x / rect.width) * 100;
            const percentY = (y / rect.height) * 100;
            
            // Apply radial gradient shifts reflecting glare off glass surface
            const isLight = document.body.classList.contains('light-theme');
            if (isLight) {
                glare.style.background = `radial-gradient(circle at ${percentX}% ${percentY}%, rgba(8, 145, 178, 0.08) 0%, transparent 65%)`;
            } else {
                glare.style.background = `radial-gradient(circle at ${percentX}% ${percentY}%, rgba(255, 255, 255, 0.12) 0%, transparent 60%)`;
            }
        });
        
        card.addEventListener('mouseleave', () => {
            // Smoothly snap back to origin
            card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
            glare.style.background = 'transparent';
        });
    });

    // 10. CONTACT FORM INTERACTION
    const contactForm = document.getElementById('portfolio-contact-form');
    const toast = document.getElementById('contact-success-toast');
    
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('.btn-submit');
            const originalText = submitBtn.innerHTML;
            
            // Show sending state
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="btn-text">Sending...</span> <i class="fa-solid fa-circle-notch fa-spin"></i>';
            
            const name = document.getElementById('form-name').value;
            const email = document.getElementById('form-email').value;
            const subject = document.getElementById('form-subject').value;
            const message = document.getElementById('form-message').value;

            // Send actual AJAX request to backend Express API
            fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, subject, message })
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    showToast();
                    contactForm.reset();
                } else {
                    alert(data.error || 'Something went wrong. Please try again.');
                }
            })
            .catch(err => {
                console.error('Contact submission error:', err);
                alert('Could not submit. Server connection failed. Please try again.');
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            });
        });
    }
    
    function showToast() {
        if (toast) {
            toast.classList.add('show');
            // Auto hide after 5 seconds
            setTimeout(closeToast, 5000);
        }
    }
    
    window.closeToast = function() {
        if (toast) {
            toast.classList.remove('show');
        }
    };
    
    // 11. RESUME BUTTON ALERT (Placeholder Resume Setup)
    const resumeBtns = document.querySelectorAll('.resume-btn');
    resumeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            alert("Manoj V's Resume is being prepared! In a production deployment, this link can connect directly to a resume PDF file hosted on your repository.");
        });
    });

    // 12. CURSOR GLOW FOLLOWER
    const cursorGlow = document.getElementById('cursor-glow');
    let glowX = 0, glowY = 0;
    let curGlowX = 0, curGlowY = 0;
    
    if (cursorGlow) {
        document.addEventListener('mousemove', (e) => {
            glowX = e.clientX;
            glowY = e.clientY;
        });
        
        function animateGlow() {
            // Smooth interpolation
            curGlowX += (glowX - curGlowX) * 0.08;
            curGlowY += (glowY - curGlowY) * 0.08;
            
            cursorGlow.style.left = curGlowX + 'px';
            cursorGlow.style.top = curGlowY + 'px';
            
            requestAnimationFrame(animateGlow);
        }
        animateGlow();
    }

    // 13. SCROLL PARALLAX FOR 3D GEOMETRIC SHAPES
    const geoShapesContainer = document.querySelector('.geo-shapes-container');
    const geoShapes = document.querySelectorAll('.geo-shape');
    
    if (geoShapesContainer && geoShapes.length > 0) {
        let scrollParallaxFrame;
        
        window.addEventListener('scroll', () => {
            if (scrollParallaxFrame) cancelAnimationFrame(scrollParallaxFrame);
            
            scrollParallaxFrame = requestAnimationFrame(() => {
                const scrollY = window.scrollY;
                const viewportHeight = window.innerHeight;
                const scrollProgress = scrollY / (document.body.scrollHeight - viewportHeight);
                
                geoShapes.forEach((shape, index) => {
                    // Each shape gets a different parallax speed
                    const speed = 0.3 + (index * 0.15);
                    const yOffset = scrollY * speed * 0.1;
                    const rotation = scrollProgress * 360 * (index % 2 === 0 ? 1 : -1);
                    
                    shape.style.transform = `translateY(${-yOffset}px) rotate(${rotation}deg)`;
                });
            });
        });
    }

    // 14. ENHANCED PARTICLE MOUSE REACTIVITY (Repulsion Effect)
    if (canvas && ctx) {
        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            const mouseCanvasX = e.clientX - rect.left;
            const mouseCanvasY = e.clientY - rect.top;
            
            particles3DArray.forEach(p => {
                const proj = p.project();
                const dx = proj.x - mouseCanvasX;
                const dy = proj.y - mouseCanvasY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                // Repel nearby particles
                if (dist < 100) {
                    const force = (100 - dist) / 100;
                    p.x += (dx / dist) * force * 2;
                    p.y += (dy / dist) * force * 2;
                }
            });
        });
    }

    // 15. SMOOTH SECTION SCROLL WITH NAVBAR
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                e.preventDefault();
                const headerHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height'));
                const targetPosition = targetSection.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 16. ANIMATED SECTION TITLE GLOW (data-text attribute sync)
    document.querySelectorAll('.section-title').forEach(title => {
        title.setAttribute('data-text', title.textContent);
    });

    // 17. THREE.JS 3D HERO ELEMENT - Interactive Geometric Lattice
    function initThreeHero() {
        console.log('Initializing Three.js...');
        try {
            const canvas = document.getElementById('three-hero-canvas');
            if (!canvas) {
                console.warn('Three.js canvas not found');
                return;
            }
            
            if (typeof THREE === 'undefined') {
                console.warn('Three.js library not loaded - skipping 3D effects');
                // Hide the canvas if Three.js is not available
                canvas.style.display = 'none';
                // Show fallback message
                const fallback = document.getElementById('threejs-fallback');
                if (fallback) fallback.style.display = 'block';
                return;
            }

            console.log('Three.js is available, creating scene...');
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
            const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
            
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            console.log('Three.js renderer created successfully');

        // Create main geometric sphere with wireframe
        const geometry = new THREE.IcosahedronGeometry(2, 2);
        const material = new THREE.MeshBasicMaterial({
            color: 0x06B6D4,
            wireframe: true,
            transparent: true,
            opacity: 0.15
        });
        const sphere = new THREE.Mesh(geometry, material);
        scene.add(sphere);

        // Create inner glowing core
        const coreGeometry = new THREE.IcosahedronGeometry(1, 1);
        const coreMaterial = new THREE.MeshBasicMaterial({
            color: 0x3B82F6,
            wireframe: true,
            transparent: true,
            opacity: 0.1
        });
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        scene.add(core);

        // Create floating particles around sphere
        const particlesGeometry = new THREE.BufferGeometry();
        const particlesCount = 200;
        const posArray = new Float32Array(particlesCount * 3);

        for (let i = 0; i < particlesCount * 3; i++) {
            posArray[i] = (Math.random() - 0.5) * 8;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        const particlesMaterial = new THREE.PointsMaterial({
            size: 0.02,
            color: 0x06B6D4,
            transparent: true,
            opacity: 0.6
        });
        const particles = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particles);

        // Position camera
        camera.position.z = 5;

        // Mouse interaction
        let mouseX = 0;
        let mouseY = 0;
        let targetX = 0;
        let targetY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
        });

        // Handle resize
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Animation loop
        function animate() {
            requestAnimationFrame(animate);

            // Smooth mouse following
            targetX += (mouseX - targetX) * 0.05;
            targetY += (mouseY - targetY) * 0.05;

            // Rotate sphere based on mouse
            sphere.rotation.x += 0.002 + targetY * 0.01;
            sphere.rotation.y += 0.003 + targetX * 0.01;

            // Rotate core in opposite direction
            core.rotation.x -= 0.003;
            core.rotation.y -= 0.002;

            // Rotate particles slowly
            particles.rotation.y += 0.001;
            particles.rotation.x += 0.0005;

            // Gentle floating animation
            const time = Date.now() * 0.001;
            sphere.position.y = Math.sin(time) * 0.1;
            core.position.y = Math.sin(time * 1.5) * 0.05;

            // Update colors based on theme
            const isLight = document.body.classList.contains('light-theme');
            if (isLight) {
                material.color.setHex(0x0891B2);
                coreMaterial.color.setHex(0x3B82F6);
                particlesMaterial.color.setHex(0x0891B2);
            } else {
                material.color.setHex(0x06B6D4);
                coreMaterial.color.setHex(0x3B82F6);
                particlesMaterial.color.setHex(0x06B6D4);
            }

            renderer.render(scene, camera);
        }

        animate();
        } catch (error) {
            console.error('Three.js initialization error:', error);
        }
    }

    // Initialize Three.js after a short delay
    setTimeout(initThreeHero, 500);

    // 18. CURSOR PARTICLE TRAIL EFFECT
    function initCursorTrail() {
        try {
            const canvas = document.getElementById('cursor-trail-canvas');
            if (!canvas) {
                console.warn('Cursor trail canvas not found');
                return;
            }

            const ctx = canvas.getContext('2d');
            if (!ctx) {
                console.warn('Could not get 2D context for cursor trail');
                return;
            }
            
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;

        const trail = [];
        const maxTrailLength = 20;

        let mouseX = 0;
        let mouseY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });

        function animateTrail() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Add new point
            trail.push({ x: mouseX, y: mouseY, age: 0 });

            // Remove old points
            if (trail.length > maxTrailLength) {
                trail.shift();
            }

            // Draw trail
            const isLight = document.body.classList.contains('light-theme');
            const baseColor = isLight ? '8, 145, 178' : '6, 182, 212';

            for (let i = 0; i < trail.length; i++) {
                const point = trail[i];
                point.age++;

                const alpha = (i / trail.length) * 0.5;
                const size = (i / trail.length) * 8;

                ctx.beginPath();
                ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${baseColor}, ${alpha})`;
                ctx.fill();
            }

            // Connect trail points with lines
            if (trail.length > 1) {
                ctx.beginPath();
                ctx.moveTo(trail[0].x, trail[0].y);
                for (let i = 1; i < trail.length; i++) {
                    ctx.lineTo(trail[i].x, trail[i].y);
                }
                ctx.strokeStyle = `rgba(${baseColor}, 0.2)`;
                ctx.lineWidth = 2;
                ctx.stroke();
            }

            requestAnimationFrame(animateTrail);
        }

        animateTrail();
        } catch (error) {
            console.error('Cursor trail initialization error:', error);
        }
    }

    // Initialize cursor trail
    setTimeout(initCursorTrail, 500);

    // 19. SCROLL PROGRESS INDICATOR
    function initScrollProgress() {
        try {
            const scrollProgress = document.getElementById('scroll-progress');
            if (!scrollProgress) {
                console.warn('Scroll progress element not found');
                return;
            }

            window.addEventListener('scroll', () => {
                const scrollTop = window.scrollY;
                const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercent = (scrollTop / docHeight) * 100;
                scrollProgress.style.width = scrollPercent + '%';
            });
        } catch (error) {
            console.error('Scroll progress initialization error:', error);
        }
    }

    initScrollProgress();

    // 20. MAGNETIC BUTTON EFFECT
    function initMagneticButtons() {
        try {
            const buttons = document.querySelectorAll('.btn-primary, .btn-outline');
            
            buttons.forEach(btn => {
                btn.classList.add('magnetic-btn');
                
                btn.addEventListener('mousemove', (e) => {
                    const rect = btn.getBoundingClientRect();
                    const x = e.clientX - rect.left - rect.width / 2;
                    const y = e.clientY - rect.top - rect.height / 2;
                    
                    btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
                });
                
                btn.addEventListener('mouseleave', () => {
                    btn.style.transform = 'translate(0, 0)';
                });
            });
        } catch (error) {
            console.error('Magnetic buttons initialization error:', error);
        }
    }

    initMagneticButtons();

    // 21. ENHANCED PARALLAX EFFECT
    function initParallax() {
        try {
            const parallaxElements = document.querySelectorAll('.geo-shape, .blob');
            
            window.addEventListener('scroll', () => {
                const scrollY = window.scrollY;
                
                parallaxElements.forEach((el, index) => {
                    const speed = 0.1 + (index * 0.05);
                    const yPos = scrollY * speed;
                    el.style.transform = `translateY(${yPos}px)`;
                });
            });
        } catch (error) {
            console.error('Parallax initialization error:', error);
        }
    }

    initParallax();

    // 22. CERTIFICATE MODAL FUNCTIONALITY
    function initCertificateModal() {
        try {
            const modal = document.getElementById('cert-modal');
            const modalTitle = document.getElementById('cert-modal-title');
            const modalImg = document.getElementById('cert-modal-img');
            const modalDownload = document.getElementById('cert-modal-download');
            const viewButtons = document.querySelectorAll('.cert-view-btn');
            const closeElements = modal.querySelectorAll('[data-close="true"]');

            if (!modal || !modalTitle || !modalImg || !modalDownload) {
                console.warn('Certificate modal elements not found');
                return;
            }

            // Open modal when view button is clicked
            viewButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const imgSrc = btn.getAttribute('data-img');
                    const pdfSrc = btn.getAttribute('data-pdf');
                    const title = btn.getAttribute('data-title');

                    if (imgSrc && title) {
                        modalImg.src = imgSrc;
                        modalTitle.textContent = title;
                        modalDownload.href = pdfSrc;
                        modal.classList.add('active');
                        document.body.style.overflow = 'hidden';
                    }
                });
            });

            // Close modal functions
            function closeModal() {
                modal.classList.remove('active');
                document.body.style.overflow = '';
                modalImg.src = '';
            }

            // Close on backdrop click or close button
            closeElements.forEach(el => {
                el.addEventListener('click', closeModal);
            });

            // Close on Escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal.classList.contains('active')) {
                    closeModal();
                }
            });

            // Close on click outside modal content
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    closeModal();
                }
            });
        } catch (error) {
            console.error('Certificate modal initialization error:', error);
        }
    }

    initCertificateModal();

    // 15. DYNAMIC PROJECTS FILTER & 3D VISUALIZER DASHBOARD
    function initProjectsVisualizer() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        const projectCards = document.querySelectorAll('.project-card');
        const visualizerCanvas = document.getElementById('project-3d-canvas');
        const modelNameEl = document.getElementById('3d-model-name');
        const modelVerticesEl = document.getElementById('model-vertices');

        // A. Filter functionality
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.getAttribute('data-filter');

                projectCards.forEach(card => {
                    const category = card.getAttribute('data-category');
                    if (filter === 'all' || category === filter) {
                        card.classList.remove('hidden');
                        card.style.opacity = '0';
                        setTimeout(() => {
                            card.style.transition = 'opacity 0.4s ease';
                            card.style.opacity = '1';
                        }, 50);
                    } else {
                        card.classList.add('hidden');
                    }
                });
            });
        });

        // B. Three.js 3D Geometric Hologram Engine
        if (!visualizerCanvas || typeof THREE === 'undefined') {
            console.warn('Three.js or projects visualizer canvas not available.');
            return;
        }

        try {
            const width = visualizerCanvas.clientWidth;
            const height = visualizerCanvas.clientHeight;

            const scene = new THREE.Scene();
            
            // Camera
            const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
            camera.position.z = 5;

            // Renderer
            const renderer = new THREE.WebGLRenderer({
                canvas: visualizerCanvas,
                antialias: true,
                alpha: true
            });
            renderer.setSize(width, height);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

            // Lights
            const ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
            scene.add(ambientLight);

            const dirLight = new THREE.DirectionalLight(0x06B6D4, 1.3);
            dirLight.position.set(5, 5, 5);
            scene.add(dirLight);

            const pointLight = new THREE.PointLight(0x3B82F6, 1.5, 10);
            pointLight.position.set(-3, -3, 3);
            scene.add(pointLight);

            // Group to hold our models
            const group = new THREE.Group();
            scene.add(group);

            // Mesh Material - High-tech Cyan Hologram Wireframe
            const material = new THREE.MeshPhongMaterial({
                color: 0x06B6D4,
                wireframe: true,
                transparent: true,
                opacity: 0.8,
                shininess: 100
            });

            // Secondary Glow Solid Core Material
            const coreMaterial = new THREE.MeshBasicMaterial({
                color: 0x3B82F6,
                transparent: true,
                opacity: 0.2
            });

            let currentMesh = null;
            let currentCore = null;

            // Helper to generate different geometries
            function getGeometry(shapeName) {
                switch (shapeName) {
                    case 'octahedron':
                        return {
                            mesh: new THREE.OctahedronGeometry(1.3, 0),
                            core: new THREE.OctahedronGeometry(0.5, 0),
                            label: 'MODEL: AGRI_OCTAHEDRON',
                            vertices: 'VERTICES: 6'
                        };
                    case 'torus':
                        return {
                            mesh: new THREE.TorusGeometry(0.9, 0.35, 8, 24),
                            core: new THREE.SphereGeometry(0.4, 8, 8),
                            label: 'MODEL: NEURAL_TORUS',
                            vertices: 'VERTICES: 192'
                        };
                    case 'cone':
                        return {
                            mesh: new THREE.ConeGeometry(1.0, 1.8, 6),
                            core: new THREE.ConeGeometry(0.4, 0.8, 6),
                            label: 'MODEL: BUILD_PRISM_CONE',
                            vertices: 'VERTICES: 8'
                        };
                    case 'tetrahedron':
                        return {
                            mesh: new THREE.TetrahedronGeometry(1.4, 0),
                            core: new THREE.TetrahedronGeometry(0.5, 0),
                            label: 'MODEL: PATHWAY_TETRA',
                            vertices: 'VERTICES: 4'
                        };
                    case 'cylinder':
                        return {
                            mesh: new THREE.CylinderGeometry(0.8, 0.8, 1.6, 8),
                            core: new THREE.CylinderGeometry(0.3, 0.3, 0.8, 8),
                            label: 'MODEL: COORDINATE_CYL',
                            vertices: 'VERTICES: 18'
                        };
                    case 'cube':
                        return {
                            mesh: new THREE.BoxGeometry(1.2, 1.2, 1.2),
                            core: new THREE.BoxGeometry(0.5, 0.5, 0.5),
                            label: 'MODEL: SECURE_TOKEN_CUBE',
                            vertices: 'VERTICES: 8'
                        };
                    default:
                        // Default Core System Model
                        return {
                            mesh: new THREE.IcosahedronGeometry(1.2, 1),
                            core: new THREE.IcosahedronGeometry(0.6, 0),
                            label: 'MODEL: PORTFOLIO_CORE',
                            vertices: 'VERTICES: 42'
                        };
                }
            }

            // Set the mesh
            function setShape(shapeName) {
                // Clear existing
                if (currentMesh) group.remove(currentMesh);
                if (currentCore) group.remove(currentCore);

                const shapes = getGeometry(shapeName);

                currentMesh = new THREE.Mesh(shapes.mesh, material);
                currentCore = new THREE.Mesh(shapes.core, coreMaterial);

                group.add(currentMesh);
                group.add(currentCore);

                // Update Telemetry Panel UI
                if (modelNameEl) modelNameEl.textContent = shapes.label;
                if (modelVerticesEl) modelVerticesEl.textContent = shapes.vertices;
            }

            // Initialize default shape
            setShape('default');

            // Responsive Scaling
            function resizeCanvas() {
                const w = visualizerCanvas.parentElement.clientWidth;
                const h = visualizerCanvas.parentElement.clientHeight;
                renderer.setSize(w, h);
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
            }

            // Listen to parent resize
            const resizeObserver = new ResizeObserver(() => {
                resizeCanvas();
            });
            resizeObserver.observe(visualizerCanvas.parentElement);

            // Set up hover triggers on cards
            projectCards.forEach(card => {
                card.addEventListener('mouseenter', () => {
                    const modelName = card.getAttribute('data-model');
                    if (modelName) {
                        setShape(modelName);
                        // Trigger custom color burst matching the hovered theme
                        material.color.setHex(0x22D3EE);
                        setTimeout(() => {
                            material.color.setHex(0x06B6D4);
                        }, 200);
                    }
                });
            });

            // Animation Loop
            let clock = new THREE.Clock();
            function animate() {
                requestAnimationFrame(animate);

                const elapsedTime = clock.getElapsedTime();

                // Continuous rotations
                group.rotation.y = elapsedTime * 0.45;
                group.rotation.x = elapsedTime * 0.18;

                // Breathing/hover scaling oscillation
                const scale = 1 + Math.sin(elapsedTime * 2.2) * 0.05;
                if (currentMesh) {
                    currentMesh.scale.set(scale, scale, scale);
                }

                renderer.render(scene, camera);
            }

            animate();

        } catch (err) {
            console.error('Three.js Projects Visualizer Error:', err);
        }
    }

    initProjectsVisualizer();

    // 17. INTERACTIVE 3D EDUCATION GEOMETRY ENGINE
    function initEducationVisualizer() {
        const eduCanvas = document.getElementById('education-3d-canvas');
        const eduModelName = document.getElementById('edu-model-name');
        const eduModelVertices = document.getElementById('edu-model-vertices');
        const eduItems = document.querySelectorAll('.timeline-item[data-edu-model]');

        if (!eduCanvas || typeof THREE === 'undefined') {
            console.warn('Three.js or Education 3D Canvas not available.');
            return;
        }

        try {
            const width = eduCanvas.clientWidth;
            const height = eduCanvas.clientHeight;

            const scene = new THREE.Scene();
            
            // Camera
            const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
            camera.position.z = 4.5;

            // Renderer
            const renderer = new THREE.WebGLRenderer({
                canvas: eduCanvas,
                antialias: true,
                alpha: true
            });
            renderer.setSize(width, height);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

            // Lights
            const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
            scene.add(ambientLight);

            // Double point lights for high-tech shadows
            const purpleLight = new THREE.PointLight(0x8B5CF6, 1.8, 10);
            purpleLight.position.set(3, 3, 3);
            scene.add(purpleLight);

            const cyanLight = new THREE.PointLight(0x06B6D4, 1.8, 10);
            cyanLight.position.set(-3, -3, 3);
            scene.add(cyanLight);

            // Group for rotating shapes
            const group = new THREE.Group();
            scene.add(group);

            // High-tech Neon Material
            const material = new THREE.MeshPhongMaterial({
                color: 0x8B5CF6,
                wireframe: true,
                transparent: true,
                opacity: 0.85,
                shininess: 120
            });

            // Glowing inner core material
            const coreMaterial = new THREE.MeshBasicMaterial({
                color: 0x06B6D4,
                transparent: true,
                opacity: 0.25,
                wireframe: false
            });

            // Academic satellite ring
            const ringGeometry = new THREE.RingGeometry(1.6, 1.62, 32);
            const ringMaterial = new THREE.MeshBasicMaterial({
                color: 0x06B6D4,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.4
            });
            const orbitRing = new THREE.Mesh(ringGeometry, ringMaterial);
            orbitRing.rotation.x = Math.PI / 2.5;
            group.add(orbitRing);

            let currentMesh = null;
            let currentCore = null;

            // Helper to generate different geometries
            function getEduGeometry(shape) {
                switch (shape) {
                    case 'torusknot':
                        return {
                            mesh: new THREE.TorusKnotGeometry(0.7, 0.22, 60, 8, 2, 3),
                            core: new THREE.SphereGeometry(0.35, 12, 12),
                            label: 'MODEL: CSE_ALGO_KNOT',
                            vertices: 'VERTICES: 480',
                            color: 0x8B5CF6,
                            coreColor: 0x06B6D4
                        };
                    case 'octahedron':
                        return {
                            mesh: new THREE.OctahedronGeometry(1.1, 1),
                            core: new THREE.OctahedronGeometry(0.5, 0),
                            label: 'MODEL: SCIENCE_LATTICE',
                            vertices: 'VERTICES: 24',
                            color: 0x3B82F6,
                            coreColor: 0x06B6D4
                        };
                    case 'tetrahedron':
                        return {
                            mesh: new THREE.TetrahedronGeometry(1.3, 0),
                            core: new THREE.SphereGeometry(0.4, 8, 8),
                            label: 'MODEL: SSLC_FOUNDATION',
                            vertices: 'VERTICES: 4',
                            color: 0x06B6D4,
                            coreColor: 0x3B82F6
                        };
                    default:
                        return {
                            mesh: new THREE.IcosahedronGeometry(1.1, 1),
                            core: new THREE.IcosahedronGeometry(0.55, 0),
                            label: 'MODEL: ACADEMIC_CORE',
                            vertices: 'VERTICES: 42',
                            color: 0x8B5CF6,
                            coreColor: 0x06B6D4
                        };
                }
            }

            function setEduShape(shape) {
                if (currentMesh) group.remove(currentMesh);
                if (currentCore) group.remove(currentCore);

                const data = getEduGeometry(shape);

                currentMesh = new THREE.Mesh(data.mesh, material);
                currentCore = new THREE.Mesh(data.core, coreMaterial);

                material.color.setHex(data.color);
                coreMaterial.color.setHex(data.coreColor);

                group.add(currentMesh);
                group.add(currentCore);

                if (eduModelName) eduModelName.textContent = data.label;
                if (eduModelVertices) eduModelVertices.textContent = data.vertices;
            }

            // Init default
            setEduShape('default');

            // Resize setup
            function resizeEduCanvas() {
                const w = eduCanvas.parentElement.clientWidth;
                const h = eduCanvas.parentElement.clientHeight;
                renderer.setSize(w, h);
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
            }

            const resizeObserver = new ResizeObserver(() => {
                resizeEduCanvas();
            });
            resizeObserver.observe(eduCanvas.parentElement);

            // Hook up mouse over timeline items
            eduItems.forEach(item => {
                item.addEventListener('mouseenter', () => {
                    const modelType = item.getAttribute('data-edu-model');
                    if (modelType) {
                        setEduShape(modelType);
                        
                        // Burst effect
                        material.opacity = 1.0;
                        setTimeout(() => {
                            material.opacity = 0.85;
                        }, 200);
                    }
                });
            });

            // Animation Loop
            let clock = new THREE.Clock();
            function animate() {
                requestAnimationFrame(animate);

                const elapsed = clock.getElapsedTime();

                // Rotate group
                group.rotation.y = elapsed * 0.4;
                group.rotation.x = elapsed * 0.15;

                // Animate orbit ring separately for high-tech feeling
                orbitRing.rotation.z = -elapsed * 0.8;

                // Simple breathing scale oscillation
                const breathing = 1 + Math.sin(elapsed * 2.0) * 0.04;
                if (currentMesh) {
                    currentMesh.scale.set(breathing, breathing, breathing);
                }

                renderer.render(scene, camera);
            }

            animate();

        } catch (error) {
            console.error('Three.js Education Visualizer error:', error);
        }
    }

    initEducationVisualizer();

    // 16. CHATBOT INTERACTION CONTROLLER (GEMINI INTEGRATION)
    function initAIChatbot() {
        const toggleBtn = document.getElementById('ai-chat-toggle');
        const chatContainer = document.getElementById('ai-chat-container');
        const closeBtn = document.getElementById('ai-chat-close');
        const chatForm = document.getElementById('ai-chat-form');
        const chatInput = document.getElementById('ai-chat-input');
        const messagesContainer = document.getElementById('ai-chat-messages');

        if (!toggleBtn || !chatContainer || !chatForm || !chatInput || !messagesContainer) {
            console.warn('AI Chatbot elements not found');
            return;
        }

        // Store chat history context
        let messageHistory = [
            { role: "assistant", content: "Hello! I am Manoj's Virtual AI Assistant, powered by Gemini. Ask me anything about his CGPA, technical skills, projects, or certifications!" }
        ];

        // Toggle open/close
        toggleBtn.addEventListener('click', () => {
            const isActive = chatContainer.classList.toggle('active');
            chatContainer.setAttribute('aria-hidden', !isActive);
            if (isActive) {
                setTimeout(() => chatInput.focus(), 150);
            }
        });

        const closeChat = () => {
            chatContainer.classList.remove('active');
            chatContainer.setAttribute('aria-hidden', 'true');
        };

        if (closeBtn) {
            closeBtn.addEventListener('click', closeChat);
        }

        // Close on ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && chatContainer.classList.contains('active')) {
                closeChat();
            }
        });

        // Submit form
        chatForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const text = chatInput.value.trim();
            if (!text) return;

            // Clear input
            chatInput.value = '';

            // 1. Add user message to UI
            appendMessage('user', text);
            messageHistory.push({ role: 'user', content: text });

            // 2. Add typing indicator
            const typingIndicator = appendTypingIndicator();

            try {
                // 3. Request Express API proxy
                const res = await fetch('/api/gemini/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ messages: messageHistory })
                });

                const data = await res.json();
                
                // Remove typing loader
                typingIndicator.remove();

                if (res.ok && data.response) {
                    appendMessage('assistant', data.response);
                    messageHistory.push({ role: 'assistant', content: data.response });
                } else {
                    appendMessage('assistant', data.error || 'I apologize, I encountered a communication issue. Please check back shortly.');
                }
            } catch (err) {
                typingIndicator.remove();
                console.error('Chat API failure:', err);
                appendMessage('assistant', 'I could not connect to the server core. Please verify your connection and try again.');
            }
        });

        function appendMessage(role, content) {
            const msgDiv = document.createElement('div');
            msgDiv.className = `ai-msg ${role}`;
            
            const avatarDiv = document.createElement('div');
            avatarDiv.className = 'ai-msg-avatar';
            avatarDiv.innerHTML = role === 'assistant' ? '<i class="fa-solid fa-robot"></i>' : '<i class="fa-solid fa-user"></i>';

            const bubbleDiv = document.createElement('div');
            bubbleDiv.className = 'ai-msg-bubble';
            
            // Format simple links or email if present in content
            let formattedContent = content
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/(https?:\/\/[^\s\)]+)/g, '<a href="$1" target="_blank" class="text-accent underline">$1</a>')
                .replace(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/g, '<a href="mailto:$1" class="text-accent underline">$1</a>');

            bubbleDiv.innerHTML = formattedContent;

            msgDiv.appendChild(avatarDiv);
            msgDiv.appendChild(bubbleDiv);
            messagesContainer.appendChild(msgDiv);

            // Auto-scroll
            scrollToBottom();
        }

        function appendTypingIndicator() {
            const md = document.createElement('div');
            md.className = 'ai-msg assistant typing-indicator';

            const av = document.createElement('div');
            av.className = 'ai-msg-avatar';
            av.innerHTML = '<i class="fa-solid fa-robot"></i>';

            const bb = document.createElement('div');
            bb.className = 'ai-msg-bubble';
            bb.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';

            md.appendChild(av);
            md.appendChild(bb);
            messagesContainer.appendChild(md);

            scrollToBottom();
            return md;
        }

        function scrollToBottom() {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    }

    initAIChatbot();
    
    console.log('All portfolio features initialized successfully');
});

