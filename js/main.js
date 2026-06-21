/* ==========================================================================
   AeroVanguard Drones - Main Application Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================
       1. Mobile Menu Navigation
       ========================================== */
    const mobileToggle = document.querySelector('.mobile-toggle');
    const header = document.querySelector('.header');
    
    mobileToggle.addEventListener('click', () => {
        document.body.classList.toggle('nav-active');
    });

    // Close menu when clicking nav link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            document.body.classList.remove('nav-active');
        });
    });

    // Change header background on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('blur-header');
        } else {
            // Keep blur-header active since we have full canvas backdrop, 
            // but we can adjust opacity
        }
    });


    /* ==========================================
       2. Canvas Flight Network Animation
       ========================================== */
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    
    let nodes = [];
    let numNodes = 70;
    const maxDistance = 120;
    let mouse = { x: null, y: null };

    // Set canvas dimensions
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        // Adjust node count based on screen size
        if (window.innerWidth < 768) {
            numNodes = 30;
        } else {
            numNodes = 70;
        }
        initNodes();
    }

    class Node {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.size = Math.random() * 2 + 1;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce off boundaries or wrap around
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 242, 254, 0.4)';
            ctx.fill();
        }
    }

    function initNodes() {
        nodes = [];
        for (let i = 0; i < numNodes; i++) {
            nodes.push(new Node());
        }
    }

    function drawConnections() {
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x;
                const dy = nodes[i].y - nodes[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < maxDistance) {
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    
                    // Draw lines, opacity maps to distance
                    const alpha = (1 - dist / maxDistance) * 0.15;
                    ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }

            // Draw interaction with mouse
            if (mouse.x !== null && mouse.y !== null) {
                const dx = nodes[i].x - mouse.x;
                const dy = nodes[i].y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 180) {
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    const alpha = (1 - dist / 180) * 0.08;
                    ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
                    ctx.stroke();
                }
            }
        }
    }

    function animateCanvas() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        nodes.forEach(node => {
            node.update();
            node.draw();
        });

        drawConnections();
        requestAnimationFrame(animateCanvas);
    }

    // Event Listeners for Canvas
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    resizeCanvas();
    animateCanvas();


    /* ==========================================
       3. Scroll Reveal Controller
       ========================================== */
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
                observer.unobserve(entry.target); // Trigger only once
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(elem => {
        revealObserver.observe(elem);
    });


    /* ==========================================
       4. Fleet Swapper Logic
       ========================================== */
    const fleetData = {
        surveillance: {
            name: "SkySentinel V2",
            category: "Tactical Surveillance",
            desc: "The SkySentinel V2 is our premier tactical quadcopter designed for security operations, boundary monitoring, and search & rescue. Equipped with multi-spectral thermal optics and optical zoom.",
            range: "12km",
            val1: "80, 100", // circular chart values (range percentage equivalent)
            duration: "45 min",
            val2: "90, 100",
            payload: "2.5kg",
            val3: "25, 100",
            img: "assets/drone_surveillance.png"
        },
        agriculture: {
            name: "TerraSprayer X8",
            category: "Precision Agriculture",
            desc: "The TerraSprayer X8 is a heavy-duty octocopter tailored for smart farming. It is equipped with automated terrain mapping, a 25-liter chemical storage unit, and micro-spraying technology.",
            range: "8km",
            val1: "53, 100",
            duration: "30 min",
            val2: "60, 100",
            payload: "25kg",
            val3: "100, 100",
            img: "assets/drone_agriculture.png"
        },
        delivery: {
            name: "AeroCourier Cargo",
            category: "Smart Logistics",
            desc: "The AeroCourier Cargo is designed for autonomous high-speed parcel logistics. Incorporating hybrid vertical takeoff and fixed-wing flight structures, it covers large distances with speed and reliability.",
            range: "15km",
            val1: "100, 100",
            duration: "40 min",
            val2: "80, 100",
            payload: "10kg",
            val3: "75, 100",
            img: "assets/drone_delivery.png"
        }
    };

    const fleetTabs = document.querySelectorAll('.fleet-tab');
    const droneImg = document.getElementById('fleet-drone-img');
    const droneName = document.getElementById('fleet-drone-name');
    const droneCategory = document.getElementById('fleet-drone-category');
    const droneDesc = document.getElementById('fleet-drone-desc');
    
    const gaugeVal1 = document.getElementById('spec-gauge-val-1');
    const gaugeText1 = document.getElementById('spec-gauge-text-1');
    const gaugeVal2 = document.getElementById('spec-gauge-val-2');
    const gaugeText2 = document.getElementById('spec-gauge-text-2');
    const gaugeVal3 = document.getElementById('spec-gauge-val-3');
    const gaugeText3 = document.getElementById('spec-gauge-text-3');

    fleetTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active classes
            fleetTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const selectedDrone = tab.getAttribute('data-drone');
            const data = fleetData[selectedDrone];

            // Transition Image out first
            droneImg.style.opacity = '0';
            droneImg.style.transform = 'translateY(10px) scale(0.95)';

            setTimeout(() => {
                // Update elements
                droneName.textContent = data.name;
                droneCategory.textContent = data.category;
                droneDesc.textContent = data.desc;
                droneImg.src = data.img;
                droneImg.alt = `${data.name} Drone`;

                // Update meters
                gaugeText1.textContent = data.range;
                gaugeVal1.setAttribute('stroke-dasharray', data.val1);
                
                gaugeText2.textContent = data.duration;
                gaugeVal2.setAttribute('stroke-dasharray', data.val2);
                
                gaugeText3.textContent = data.payload;
                gaugeVal3.setAttribute('stroke-dasharray', data.val3);

                // Transition Image back in
                droneImg.style.opacity = '1';
                droneImg.style.transform = 'translateY(0px) scale(1)';
            }, 300);
        });
    });


    /* ==========================================
       5. Live Telemetry Simulator Dashboard
       ========================================== */
    let telemetryActive = true;
    let isLanding = false;
    let landingInterval = null;

    let telemetryState = {
        altitude: 142.4,
        speed: 42.5,
        latency: 12,
        battery: 88,
        gpsCount: 18,
        lat: 28.6139,
        lng: 77.2090,
        rotorRPM: 4200
    };

    const hudAlt = document.getElementById('hud-alt');
    const hudSpd = document.getElementById('hud-spd');
    const hudBat = document.getElementById('hud-bat');
    const hudVideoImg = document.getElementById('hud-video-img');
    const metricAlt = document.getElementById('metric-altitude');
    const metricSpd = document.getElementById('metric-speed');
    const metricLatency = document.getElementById('metric-latency');
    const metricGps = document.getElementById('metric-gps');
    const metricCoords = document.getElementById('metric-coords');
    const diagBatText = document.getElementById('diagnostics-battery-text');
    const diagBatBar = document.getElementById('diagnostics-battery-bar');
    
    const statusLight = document.getElementById('telemetry-status-light');
    const btnToggleTelemetry = document.getElementById('btn-toggle-telemetry');
    const btnRelaunch = document.getElementById('btn-relaunch');
    const telemetryDroneActive = document.getElementById('telemetry-drone-active');

    // Motor list selectors
    const motor1Dot = document.getElementById('motor-1-dot');
    const motor2Dot = document.getElementById('motor-2-dot');
    const motor3Dot = document.getElementById('motor-3-dot');
    const motor4Dot = document.getElementById('motor-4-dot');

    const motor1Text = document.getElementById('motor-1-text');
    const motor2Text = document.getElementById('motor-2-text');
    const motor3Text = document.getElementById('motor-3-text');
    const motor4Text = document.getElementById('motor-4-text');

    function updateDOMTelemetry() {
        hudAlt.textContent = Math.round(telemetryState.altitude);
        hudSpd.textContent = telemetryState.speed.toFixed(1);
        hudBat.textContent = Math.round(telemetryState.battery);
        
        metricAlt.textContent = `${telemetryState.altitude.toFixed(1)} m`;
        metricSpd.textContent = `${telemetryState.speed.toFixed(1)} km/h`;
        metricLatency.textContent = `${telemetryState.latency} ms`;
        metricGps.textContent = `${telemetryState.gpsCount} Sats (RTK)`;
        metricCoords.textContent = `${telemetryState.lat.toFixed(6)}° N, ${telemetryState.lng.toFixed(6)}° E`;

        diagBatText.textContent = `${Math.round(telemetryState.battery)}%`;
        diagBatBar.style.width = `${telemetryState.battery}%`;

        // Update rotor text based on speed
        if (telemetryState.rotorRPM > 0) {
            motor1Text.textContent = `Rotor 01 - OK (${Math.round(telemetryState.rotorRPM + (Math.random() - 0.5) * 10)} RPM)`;
            motor2Text.textContent = `Rotor 02 - OK (${Math.round(telemetryState.rotorRPM - 5 + (Math.random() - 0.5) * 10)} RPM)`;
            motor3Text.textContent = `Rotor 03 - OK (${Math.round(telemetryState.rotorRPM + 5 + (Math.random() - 0.5) * 10)} RPM)`;
            motor4Text.textContent = `Rotor 04 - OK (${Math.round(telemetryState.rotorRPM + (Math.random() - 0.5) * 10)} RPM)`;
            
            // Ensure dots are green/active
            document.querySelectorAll('.motor-dot').forEach(dot => {
                dot.className = 'motor-dot online';
            });
        } else {
            motor1Text.textContent = `Rotor 01 - STOPPED (0 RPM)`;
            motor2Text.textContent = `Rotor 02 - STOPPED (0 RPM)`;
            motor3Text.textContent = `Rotor 03 - STOPPED (0 RPM)`;
            motor4Text.textContent = `Rotor 04 - STOPPED (0 RPM)`;
            
            document.querySelectorAll('.motor-dot').forEach(dot => {
                dot.className = 'motor-dot'; // inactive gray
            });
        }
    }

    // Primary telemetry interval loop
    setInterval(() => {
        if (!telemetryActive || isLanding) return;

        // Slight flight drift adjustments
        telemetryState.altitude += (Math.random() - 0.5) * 1.6;
        if (telemetryState.altitude < 110) telemetryState.altitude = 110;
        if (telemetryState.altitude > 180) telemetryState.altitude = 180;

        telemetryState.speed += (Math.random() - 0.5) * 2.2;
        if (telemetryState.speed < 30) telemetryState.speed = 30;
        if (telemetryState.speed > 55) telemetryState.speed = 55;

        telemetryState.latency = Math.floor(10 + Math.random() * 6);
        telemetryState.gpsCount = Math.floor(16 + Math.random() * 4);

        // Coordinates drift slightly
        telemetryState.lat += (Math.random() - 0.5) * 0.0001;
        telemetryState.lng += (Math.random() - 0.5) * 0.0001;

        // Battery slowly depleting
        telemetryState.battery -= 0.06;
        if (telemetryState.battery <= 5) {
            telemetryState.battery = 5;
            triggerEmergencyLanding();
        }

        updateDOMTelemetry();
    }, 1000);

    // Sync Telemetry Active drone image in dashboard when user switches fleet
    fleetTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const activeDrone = tab.getAttribute('data-drone');
            telemetryDroneActive.textContent = activeDrone.toUpperCase() === 'SURVEILLANCE' ? 'SKYSENTINEL V2' : 
                                               activeDrone.toUpperCase() === 'AGRICULTURE' ? 'TERRASPRAYER X8' : 'AEROCOURIER CARGO';
            
            // Switch image in the live stream mock as well
            hudVideoImg.style.opacity = '0';
            setTimeout(() => {
                hudVideoImg.src = fleetData[activeDrone].img;
                hudVideoImg.style.opacity = '0.45';
            }, 300);
        });
    });

    // Landing / Relaunch simulation
    btnRelaunch.addEventListener('click', () => {
        if (isLanding) {
            // Initiate Relaunch
            isLanding = false;
            btnRelaunch.classList.add('btn-glow-active');
            btnRelaunch.classList.remove('btn-secondary');
            btnRelaunch.querySelector('span').textContent = 'Simulate Landing';
            
            statusLight.className = 'status-light green';
            statusLight.textContent = 'ONLINE';

            // Ascend animation loop
            let ascendInterval = setInterval(() => {
                if (telemetryState.altitude >= 140) {
                    clearInterval(ascendInterval);
                } else {
                    telemetryState.altitude += 8;
                    telemetryState.speed += 3;
                    telemetryState.rotorRPM = 4200;
                    updateDOMTelemetry();
                }
            }, 100);
        } else {
            // Initiate Landing
            isLanding = true;
            btnRelaunch.classList.remove('btn-glow-active');
            btnRelaunch.classList.add('btn-secondary');
            btnRelaunch.querySelector('span').textContent = 'Simulate Relaunch';
            
            statusLight.className = 'status-light red';
            statusLight.textContent = 'LANDING';

            landingInterval = setInterval(() => {
                if (telemetryState.altitude <= 1) {
                    telemetryState.altitude = 0;
                    telemetryState.speed = 0;
                    telemetryState.rotorRPM = 0;
                    statusLight.textContent = 'GROUNDED';
                    clearInterval(landingInterval);
                    updateDOMTelemetry();
                } else {
                    telemetryState.altitude -= 10;
                    if (telemetryState.altitude < 0) telemetryState.altitude = 0;
                    telemetryState.speed -= 4;
                    if (telemetryState.speed < 0) telemetryState.speed = 0;
                    telemetryState.rotorRPM = 1200; // decelerating
                    updateDOMTelemetry();
                }
            }, 150);
        }
    });

    // Pause/Resume Telemetry button
    btnToggleTelemetry.addEventListener('click', () => {
        telemetryActive = !telemetryActive;
        if (telemetryActive) {
            btnToggleTelemetry.querySelector('span').textContent = 'Pause Telemetry';
            btnToggleTelemetry.classList.add('btn-secondary');
            btnToggleTelemetry.classList.remove('btn-glow-active');
            statusLight.className = isLanding ? 'status-light red' : 'status-light green';
            statusLight.textContent = isLanding ? 'LANDING' : 'ONLINE';
        } else {
            btnToggleTelemetry.querySelector('span').textContent = 'Resume Telemetry';
            btnToggleTelemetry.classList.add('btn-glow-active');
            btnToggleTelemetry.classList.remove('btn-secondary');
            statusLight.className = 'status-light red';
            statusLight.textContent = 'PAUSED';
        }
    });

    function triggerEmergencyLanding() {
        if (isLanding) return;
        isLanding = true;
        statusLight.className = 'status-light red';
        statusLight.textContent = 'EMERGENCY LAND';
        btnRelaunch.querySelector('span').textContent = 'Simulate Relaunch';
        btnRelaunch.classList.remove('btn-glow-active');
        btnRelaunch.classList.add('btn-secondary');

        landingInterval = setInterval(() => {
            if (telemetryState.altitude <= 0) {
                telemetryState.altitude = 0;
                telemetryState.speed = 0;
                telemetryState.rotorRPM = 0;
                statusLight.textContent = 'GND - RECHARGING';
                clearInterval(landingInterval);
                
                // Simulated Recharge
                setTimeout(() => {
                    telemetryState.battery = 100;
                    updateDOMTelemetry();
                }, 4000);
            } else {
                telemetryState.altitude -= 12;
                telemetryState.speed -= 5;
                telemetryState.rotorRPM = 1500;
                updateDOMTelemetry();
            }
        }, 150);
    }


    /* ==========================================
       6. Solutions Industry Tabs Swapper
       ========================================== */
    const solutionTabs = document.querySelectorAll('.solution-tab');
    const solutionPanes = document.querySelectorAll('.solution-pane');

    solutionTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active classes
            solutionTabs.forEach(t => t.classList.remove('active'));
            solutionPanes.forEach(pane => pane.classList.remove('active'));

            tab.classList.add('active');
            const targetSolution = tab.getAttribute('data-solution');
            
            const targetPane = document.getElementById(`pane-${targetSolution}`);
            if (targetPane) {
                targetPane.classList.add('active');
            }
        });
    });


    /* ==========================================
       7. Contact Form Handling & Alert
       ========================================== */
    const contactForm = document.getElementById('system-contact-form');
    const successAlert = document.getElementById('success-alert');
    const btnCloseAlert = document.getElementById('btn-close-alert');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Perform mock transmission styling trigger
            const submitBtn = document.getElementById('btn-submit-form');
            const origText = submitBtn.querySelector('span').textContent;
            
            submitBtn.disabled = true;
            submitBtn.querySelector('span').textContent = 'Transmitting Handshake...';

            setTimeout(() => {
                // Show success alert overlay
                successAlert.classList.add('show');
                
                // Reset submit button state
                submitBtn.disabled = false;
                submitBtn.querySelector('span').textContent = origText;
                
                // Clear Form
                contactForm.reset();

                // Auto-close alert after 5 seconds
                setTimeout(() => {
                    successAlert.classList.remove('show');
                }, 5000);

            }, 1200);
        });
    }

    if (btnCloseAlert) {
        btnCloseAlert.addEventListener('click', () => {
            successAlert.classList.remove('show');
        });
    }

});
