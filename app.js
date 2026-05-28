// Wait for DOM to load fully
document.addEventListener("DOMContentLoaded", () => {
    
    // --- 1. REAL-TIME KAFKA EVENTS STREAM CANVAS ---
    const canvas = document.getElementById("kafka-stream-canvas");
    const ctx = canvas.getContext("2d");

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
        width = (canvas.width = window.innerWidth);
        height = (canvas.height = window.innerHeight);
    });

    // Kafka Stream Particles
    class BrokerParticle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.speed = 0.4 + Math.random() * 0.8;
            this.radius = 1 + Math.random() * 2;
            this.opacity = 0.1 + Math.random() * 0.4;
            this.color = Math.random() > 0.5 ? "#00f2fe" : "#10b981"; // Cyan or Emerald green
            this.angle = Math.random() * Math.PI * 2;
        }

        update() {
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed;

            // Fade out near borders
            if (this.x < 0 || this.x > width || this.y < 0 || this.y > height) {
                this.reset();
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.opacity;
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            ctx.fill();
            ctx.shadowBlur = 0; // Reset shadow
            ctx.globalAlpha = 1.0;
        }
    }

    // Grid Overlay Background
    function drawCyberGrid() {
        ctx.strokeStyle = "rgba(38, 52, 85, 0.08)";
        ctx.lineWidth = 1;
        const gridSize = 45;

        for (let x = 0; x < width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let y = 0; y < height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
    }

    const particles = Array.from({ length: 45 }, () => new BrokerParticle());

    function animate() {
        ctx.clearRect(0, 0, width, height);
        drawCyberGrid();
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        requestAnimationFrame(animate);
    }
    animate();


    // --- 2. DYNAMIC TELEMETRY METRIC COUNTERS ---
    const runCounters = () => {
        const duration = 2000; // 2 seconds animation
        const steps = 60;
        const stepTime = duration / steps;

        const metrics = [
            { id: "tps-counter", target: 10000, suffix: "+", stepVal: Math.ceil(10000 / steps) },
            { id: "latency-counter", target: 15, suffix: "%", stepVal: Math.ceil(15 / steps) },
            { id: "mttd-counter", target: 30, suffix: "%", stepVal: Math.ceil(30 / steps) },
            { id: "throughput-counter", target: 20, suffix: "%", stepVal: Math.ceil(20 / steps) }
        ];

        metrics.forEach(m => {
            const element = document.getElementById(m.id);
            if (!element) return;
            
            let current = 0;
            const timer = setInterval(() => {
                current += m.stepVal;
                if (current >= m.target) {
                    current = m.target;
                    clearInterval(timer);
                }
                element.innerText = current.toLocaleString() + m.suffix;
            }, stepTime);
        });
    };
    runCounters();


    // --- 3. SYSTEM ARCHITECTURE EXPLORER NODES ---
    const archNodes = document.querySelectorAll(".arch-node-box");
    const defaultMsg = document.getElementById("arch-default-msg");
    const nodeDetails = document.getElementById("arch-node-details");
    const detailsTitle = document.getElementById("details-title");
    const detailsDesc = document.getElementById("details-desc");
    const detailsMetrics = document.getElementById("details-metrics");
    const detailsNodeType = document.getElementById("details-node-type");

    const architectureSpecs = {
        react: {
            title: "React telemetry Client Gateway",
            desc: "Designed and integrated custom microservices telemetry dashboards. Provides real-time rendering of active trading pipelines, allowing operators to monitor high-volume transaction flow with latency logs under 50ms.",
            type: "FRONTEND PORTAL",
            metrics: [
                { label: "Rendering Speed", value: "60 FPS" },
                { label: "Data Pipeline", value: "REST / Server-Sent Events" },
                { label: "State Engine", value: "Redux & Modern Context" }
            ]
        },
        spring: {
            title: "Spring Boot Microservices Transaction Engine",
            desc: "Implemented high-performance transaction-handling engine using Java and Spring Boot. Applied optimistic and pessimistic database locking algorithms to maintain perfect data integrity under extreme high-concurrency requests.",
            type: "BACKEND MODULE",
            metrics: [
                { label: "Peak Capacity", value: "10K+ TPS" },
                { label: "Framework", value: "Spring Boot 3.x / Java 21" },
                { label: "Resilience", value: "Resilience4j Circuit Breakers" }
            ]
        },
        kafka: {
            title: "Apache Kafka Scalable Event Pipeline",
            desc: "Engineered real-time data pipelines leveraging Apache Kafka as a persistent distributed ledger. Strengthened message routing across 10+ core microservices, increasing transaction throughput by 20% and preventing any data loss.",
            type: "EVENT BROKER",
            metrics: [
                { label: "Broker Cluster", value: "3 Active Nodes" },
                { label: "Throughput Boost", value: "+20%" },
                { label: "Replication", value: "ISR (In-Sync Replicas)" }
            ]
        },
        db: {
            title: "Optimized Persistence Tier (PostgreSQL & Redis)",
            desc: "Designed relational and in-memory databases to process high-throughput trading state. Refactored queries and designed indexes in PostgreSQL, reducing p95 database response latency by 15%. Integrated Redis caching for fast read routes.",
            type: "DATABASE & CACHE",
            metrics: [
                { label: "Read Latency", value: "<2ms (Redis)" },
                { label: "p95 Query Latency", value: "-15% (Postgres)" },
                { label: "Locking Mode", value: "Optimistic Locking" }
            ]
        }
    };

    archNodes.forEach(node => {
        node.addEventListener("click", () => {
            // Toggle active classes
            archNodes.forEach(n => n.classList.remove("active"));
            node.classList.add("active");

            const specKey = node.getAttribute("data-node");
            const spec = architectureSpecs[specKey];

            if (spec) {
                // Populate details
                defaultMsg.classList.add("hidden");
                nodeDetails.classList.remove("hidden");
                
                detailsTitle.innerText = spec.title;
                detailsDesc.innerText = spec.desc;
                detailsNodeType.innerText = spec.type;

                // Color node types
                if (specKey === "react") detailsNodeType.className = "node-details-pill text-blue";
                if (specKey === "spring") detailsNodeType.className = "node-details-pill text-green";
                if (specKey === "kafka") detailsNodeType.className = "node-details-pill text-cyan";
                if (specKey === "db") detailsNodeType.className = "node-details-pill text-red";

                // Generate metrics HTML
                detailsMetrics.innerHTML = spec.metrics.map(m => `
                    <div class="spec-item">
                        <span class="spec-label">${m.label}:</span>
                        <span class="spec-value">${m.value}</span>
                    </div>
                `).join("");
            }
        });
    });


    // --- 4. SKILLS TAB FILTERING SYSTEM ---
    const filterTabs = document.querySelectorAll(".filter-tab");
    const skillItems = document.querySelectorAll(".skill-badge-item");

    filterTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            filterTabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");

            const filter = tab.getAttribute("data-filter");

            skillItems.forEach(item => {
                const category = item.getAttribute("data-category");
                if (filter === "all" || category === filter) {
                    item.style.display = "flex";
                } else {
                    item.style.display = "none";
                }
            });
        });
    });


    // --- 5. INTERACTIVE API PLAYGROUND TERMINAL SYSTEM ---
    const terminalInput = document.getElementById("terminal-user-input");
    const terminalOutput = document.getElementById("terminal-output-container");
    const clearBtn = document.getElementById("terminal-clear");
    const shortcutBtns = document.querySelectorAll(".api-endpoint-btn");

    // Dynamic responses representing Sumer's profile
    const terminalDatabase = {
        profile: {
            fullName: "Sumer Kumar",
            role: "Associate Software Engineer",
            organization: "Nomura Research Institute Financial Technologies India",
            location: "Kolkata, India",
            email: "sumerkumar641@gmail.com",
            phone: "+91-8210597901",
            experienceYears: 2.4,
            specialties: ["Java", "Spring Boot", "REST APIs", "Kafka", "PostgreSQL", "Microservices"]
        },
        skills: {
            languages: ["Java (11/17/21)", "JavaScript (ES6+)", "SQL", "C++"],
            backendAndApis: ["Spring Boot", "Spring Security", "REST APIs", "Hibernate", "JPA", "Microservices", "Apache Kafka", "gRPC", "Redis Caching"],
            databasesAndCloud: ["PostgreSQL", "MySQL", "MongoDB", "Oracle", "Azure", "Docker"],
            practices: ["System Design", "TDD", "CI/CD (GitHub Actions)", "SonarQube Quality Gates", "Integration Testing", "Cloud-Native Architecture"]
        },
        experience: [
            {
                role: "Associate Software Engineer",
                company: "Nomura Research Institute FT India",
                duration: "Jan 2024 - Present",
                impacts: [
                    "Delivered 4 trading microservices operating at 10K+ TPS with 99.9% uptime.",
                    "Engineered robust Kafka pipelines improving platform message throughput by 20%.",
                    "Optimized PostgreSQL queries resulting in a 15% latency drop on p95 paths.",
                    "Refactored legacy monolith modules to cloud-native microservices.",
                    "Improved test practices to reduce system MTTD by 30%."
                ]
            },
            {
                role: "Associate Software Engineer Intern",
                company: "Nomura Research Institute FT India",
                duration: "Jan 2023 - Dec 2023",
                impacts: [
                    "Developed REST API interfaces across 10+ scalable microservices.",
                    "Secured core APIs with Spring Security and JWT-based RBAC.",
                    "Engineered a Java + Selenium integration suite for UI regression tests."
                ]
            }
        ],
        achievements: {
            awards: [
                {
                    title: "Shining Star Award (Q3 2025)",
                    issuer: "Nomura Research Institute Financial Technologies",
                    reason: "Outstanding architectural contributions, high-throughput service implementations, and active mentorship of junior engineers on Spring Boot best practices."
                }
            ]
        },
        "banking-ledger": {
            projectName: "High-Concurrency Distributed Ledger (Banking Engine)",
            techStack: ["Java", "Spring Boot", "Kafka", "MySQL", "Redis", "Resilience4j", "React"],
            keyMetrics: {
                concurrencyPeak: "100+ concurrent requests",
                latencyAvg: "sub-100ms response time",
                integrityControl: "Optimistic and Pessimistic locking"
            },
            features: [
                "Kafka-based real-time audit logging for fraud prevention and instant ledger reconciliation.",
                "Circuit breaker patterns via Resilience4j to preserve total system reliability."
            ]
        }
    };

    // Auto Scroll Terminal Helper
    const scrollTerminal = () => {
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
    };

    // Format JSON with colored tags
    const syntaxHighlightJson = (jsonObj) => {
        let jsonStr = JSON.stringify(jsonObj, null, 2);
        // Clean special characters from HTML rendering
        jsonStr = jsonStr.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        
        return jsonStr.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g, (match) => {
            let cls = "term-json-val-num";
            if (/^"/.test(match)) {
                if (/:$/.test(match)) {
                    cls = "term-json-key";
                } else {
                    cls = "term-json-val-str";
                }
            } else if (/true|false/.test(match)) {
                cls = "term-json-val-bool";
            }
            return `<span class="${cls}">${match}</span>`;
        });
    };

    // Write Terminal Output line by line
    const printToTerminal = (content, delay = 0, isHtml = false) => {
        const line = document.createElement("div");
        line.className = "terminal-line";
        
        const timestamp = new Date().toLocaleTimeString();
        const timeSpan = `<span class="term-time">[${timestamp}]</span> `;
        
        if (isHtml) {
            line.innerHTML = timeSpan + content;
        } else {
            line.innerText = `[${timestamp}] ${content}`;
        }
        
        terminalOutput.appendChild(line);
        scrollTerminal();
    };

    // Commands Interpreter Engine
    const executeCommand = (rawInput) => {
        const input = rawInput.trim();
        if (!input) return;

        printToTerminal(`guest@sumer-kumar:~# <span class="term-cmd">${input}</span>`, 0, true);

        const lowerInput = input.toLowerCase();

        // 1. HELP command
        if (lowerInput === "help") {
            const helpText = `
Available API Queries and Commands:
  - <span class="term-cmd">GET /api/profile</span>       Returns Sumer's full career outline.
  - <span class="term-cmd">GET /api/skills</span>        Queries structured capabilities database.
  - <span class="term-cmd">GET /api/experience</span>    Fetches Nomura engineering timelines and metrics.
  - <span class="term-cmd">GET /api/achievements</span>  Queries shining star award and mentorship summaries.
  - <span class="term-cmd">GET /api/banking-ledger</span> Queries architecture parameters for his banking ledger.
  - <span class="term-cmd">cat resume</span>              Reads core print-optimized PDF credentials.
  - <span class="term-cmd">clear</span>                   Wipes the console stack logs.
            `;
            setTimeout(() => printToTerminal(helpText, 0, true), 100);
        }
        // 2. CLEAR command
        else if (lowerInput === "clear") {
            terminalOutput.innerHTML = "";
            printToTerminal("Console stack cleared. Type 'help' for instructions.", 0, true);
        }
        // 3. CAT RESUME command
        else if (lowerInput === "cat resume" || lowerInput === "resume") {
            setTimeout(() => {
                printToTerminal("Loading sumer_kumar_resume.pdf from storage sector...", 0, true);
                setTimeout(() => {
                    const docText = `
========================================
SUMER KUMAR - SYSTEMS SOFTWARE ENGINEER
========================================
Location: Kolkata, India | Contact: +91-8210597901
Email: sumerkumar641@gmail.com
LinkedIn: linkedin.com/in/sumer-kumar

SUMMARY:
Software Engineer with 2+ years of experience building scalable backend systems in fintech. Specializes in Java, Spring Boot, and REST APIs with strong expertise in event-driven microservices and scalable data pipelines.

EXPERIENCE:
- Nomura Research Institute | Associate Software Engineer (Jan 2024 - Present)
  * Delivered 4 high-perf services, handling 10K+ TPS with 99.9% uptime.
  * Built Kafka-based pipelines improving throughput by 20%.
  * Slashed PostgreSQL p95 response time latency by 15%.
  * Refactored monolithic structures and reduced system MTTD by 30%.
  
- Nomura Research Institute | Associate Software Intern (Jan 2023 - Dec 2023)
  * Designed secure REST APIs, JWT tokens, RBAC models, and Selenium regression tests.

PROJECTS:
- High-Concurrency Distributed Ledger (Banking Engine)
  * Java, Spring Boot, Kafka, MySQL, Redis, Resilience4j, React
  * Sub-100ms average transaction latencies under 100+ concurrent connections.

EDUCATION:
- B.Tech CSE, Sikkim Manipal Institute of Technology (2019-2023) | GPA: 8.9 / 10

AWARDS:
- Shining Star Award (Q3 2025) for trading architecture contributions.
========================================
To download full print binary file, click download link in the top bar.
========================================
`;
                    printToTerminal(docText);
                }, 400);
            }, 100);
        }
        // 4. API Endpoints
        else if (lowerInput.includes("/api/profile") || lowerInput === "profile") {
            setTimeout(() => {
                printToTerminal("HTTP/1.1 200 OK | Content-Type: application/json", 0, true);
                printToTerminal(syntaxHighlightJson(terminalDatabase.profile), 0, true);
            }, 150);
        }
        else if (lowerInput.includes("/api/skills") || lowerInput === "skills") {
            setTimeout(() => {
                printToTerminal("HTTP/1.1 200 OK | Content-Type: application/json", 0, true);
                printToTerminal(syntaxHighlightJson(terminalDatabase.skills), 0, true);
            }, 150);
        }
        else if (lowerInput.includes("/api/experience") || lowerInput === "experience") {
            setTimeout(() => {
                printToTerminal("HTTP/1.1 200 OK | Content-Type: application/json", 0, true);
                printToTerminal(syntaxHighlightJson(terminalDatabase.experience), 0, true);
            }, 150);
        }
        else if (lowerInput.includes("/api/achievements") || lowerInput === "achievements") {
            setTimeout(() => {
                printToTerminal("HTTP/1.1 200 OK | Content-Type: application/json", 0, true);
                printToTerminal(syntaxHighlightJson(terminalDatabase.achievements), 0, true);
            }, 150);
        }
        else if (lowerInput.includes("/api/banking-ledger") || lowerInput.includes("banking-ledger")) {
            setTimeout(() => {
                printToTerminal("HTTP/1.1 200 OK | Content-Type: application/json", 0, true);
                printToTerminal(syntaxHighlightJson(terminalDatabase["banking-ledger"]), 0, true);
            }, 150);
        }
        // 5. Unknown command handler
        else {
            setTimeout(() => {
                printToTerminal(`<span class="text-red">Error: Command not found: '${input}'. Type 'help' to query console commands index.</span>`, 0, true);
            }, 150);
        }

        // Reset input box
        terminalInput.value = "";
    };

    // Terminal Input Key Listener
    terminalInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            executeCommand(terminalInput.value);
        }
    });

    // Shortcut commands buttons
    shortcutBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const command = btn.getAttribute("data-cmd");
            executeCommand(command);
        });
    });

    // Clear Button listener
    clearBtn.addEventListener("click", () => {
        terminalOutput.innerHTML = "";
        printToTerminal("Console stack cleared. Type 'help' for instructions.", 0, true);
    });

    // Smooth navigation highlights
    const navItems = document.querySelectorAll(".nav-item");
    window.addEventListener("scroll", () => {
        let currentSec = "";
        const scrollPos = window.scrollY + 100;

        document.querySelectorAll("section").forEach(sec => {
            const top = sec.offsetTop;
            const height = sec.offsetHeight;
            if (scrollPos >= top && scrollPos < top + height) {
                currentSec = sec.getAttribute("id");
            }
        });

        navItems.forEach(item => {
            item.classList.remove("active");
            if (item.getAttribute("href") === `#${currentSec}`) {
                item.classList.add("active");
            }
        });
    });

});
