# Sumer Kumar - Systems Telemetry & API Dashboard Portfolio

An ultra-premium, high-performance systems dashboard portfolio customized specifically for **Sumer Kumar**, a Systems & Fintech Software Engineer at **Nomura Research Institute Financial Technologies**. 

Instead of a generic developer portfolio website, this project is themed as a **Fintech System Monitoring & API Dashboard**. It serves as a live, interactive proof-of-concept demonstrating Sumer's backend capabilities in real-time.

---

## 🚀 Key Systems & Architectural Features

1. **Live System Telemetry (Hero Section)**:
   - Dynamic real-time dials displaying core metrics on entry: **10K+ TPS peak throughput**, **-15% p95 DB Latency**, **-30% System MTTD**, and **+20% Broker Pipeline speedup**.
   - Live **Apache Kafka Event-Driven pipeline simulation** rendered on high-performance HTML5 Canvas, animating floating event packets across brokers.

2. **Active System Architecture Visualizer**:
   - An interactive block diagram modeling the *High-Concurrency Distributed Ledger (Banking Engine)* project.
   - Clickable nodes (**React UI**, **Spring Boot Engine**, **Kafka Broker**, and **Redis/MySQL Tier**) that dynamically load corresponding architectural design specifications and metrics (e.g. locking protocols, circuit breaker triggers).

3. **Live API Terminal Playground**:
   - A fully functional custom client-side terminal shell.
   - Supports GET request parsing with pretty-printed, syntax-colored JSON payloads representing Sumer's profile, skills matrix, experience logs, achievements, and ledgers.
   - **Supported Command Set**:
     * `GET /api/profile` - Streams full profile credentials.
     * `GET /api/skills` - Queries categorized expert languages, databases, and practices.
     * `GET /api/experience` - Streams detailed Nomura engineering timelines and impacts.
     * `GET /api/achievements` - Queries Shining Star Awards and team leadership items.
     * `GET /api/banking-ledger` - Returns technical parameters for the custom ledger engine.
     * `cat resume` - Prints the full formatted resume content inside the console container.
     * `help` - Lists all executable commands.
     * `clear` - Wipes console stack logs.

4. **Skills Registry Schema**:
   - Tab-based modular filtering separating Core Languages, Backend Engines, Cloud Platforms, and Architectural Practices.

---

## 🎨 Design & Aesthetic Parameters

- **Theme Palette**: Deep Obsidian dark mode (`#070a13`), Neon Amber accents, Glowing Cyber Green status colors (`#10b981`), and Electric Cyan (`#00f2fe`) system indicators.
- **Glassmorphism Grid Layouts**: Modern high-end cards utilizing `backdrop-filter: blur` to blend sleek layouts with background particle streams.
- **Micro-Animations**: Custom hover-to-pulsate ring scaling on architecture nodes, slide-in node updates, flowing connection lines, and glowing CSS texts.
- **Typography**: Clean monospaced fonts (`JetBrains Mono`) for console logs combined with high-tech geometry (`Space Grotesk` & `Plus Jakarta Sans`) for text grids.

---

## 🛠️ File Structure

The project has been engineered with zero heavy dependencies to ensure sub-100ms loading speeds:

```text
portfolio/
│
├── index.html              # Core Semantic HTML5 structure with custom SEO keywords & meta-tags
├── style.css               # Clean responsive Grid custom Design System & glassmorphic styles
├── app.js                  # Canvas particles stream, Terminal interpreter, & telemetry listeners
├── README.md               # Project documentation (this file)
└── Sumer_Kumar_Resume.pdf  # Downloadable printable credentials binary
```

---

## 💻 Local Launch Instructions

To launch the systems dashboard:

1. Clone or download this repository locally:
   ```bash
   git clone <repository-url>
   ```
2. Navigate into the directory and open `index.html` directly in any web browser (Chrome, Edge, Safari, Firefox):
   ```bash
   # Windows Command Prompt
   start index.html

   # macOS Terminal
   open index.html
   ```
3. Alternately, serve it locally using a lightweight server:
   ```bash
   # Using Node.js live-server
   npx live-server
   
   # Or using Python's built-in server
   python -m http.server 8000
   ```
   *Then access `http://localhost:8000` in your web browser.*

---

## 🏆 Credentials Summary

- **Company**: Nomura Research Institute Financial Technologies India (Associate Software Engineer).
- **Core Stack**: Java (11/17/21), Spring Boot, Spring Security, Apache Kafka, PostgreSQL, Redis Caching, microservices architecture, gRPC, React UI.
- **Honors**: Received the prestigious **Shining Star Award (Q3 2025)** for core platform engineering and team mentorship contributions.
