import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './landing.css';
import { HERO_IMAGES, SECTION_IMAGES } from '../../lib/images';
import { useTheme } from '../../context/ThemeContext';

const FEATURES = [
  { icon: '⟳', title: 'GitOps Reconciliation', text: 'Git is the single source of truth. The control plane continuously reconciles desired state, detects drift, and rolls back in one click.', img: SECTION_IMAGES.code },
  { icon: '⚡', title: 'Chaos Engineering', text: 'Inject pod kills, CPU & memory pressure, network latency and node drains. Measure blast radius and time-to-recovery in real time.', img: SECTION_IMAGES.chaos },
  { icon: '☁', title: 'Cloud Simulation', text: 'AWS-equivalent layers — ALB, Auto Scaling, EC2, CloudWatch — mapped onto native Kubernetes primitives. No cloud account, no bill.', img: SECTION_IMAGES.datacenter },
  { icon: '◈', title: 'Real-time Observability', text: 'Streaming telemetry, SLO health scoring, event timelines and per-pod metrics — all updating live in a single command center.', img: SECTION_IMAGES.circuit },
];

const STATS = [
  { value: '6', label: 'Control-plane modules' },
  { value: '5', label: 'Chaos experiments' },
  { value: '$0', label: 'Cloud spend' },
  { value: '100%', label: 'Local & reproducible' },
];

const PIPELINE = [
  { icon: '⎇', label: 'Commit', sub: 'Push to Git' },
  { icon: '◎', label: 'Detect', sub: 'Reconciler polls' },
  { icon: '⚙', label: 'Apply', sub: 'Manifests synced' },
  { icon: '☸', label: 'Run', sub: 'Live on K8s' },
  { icon: '⚡', label: 'Break', sub: 'Inject chaos' },
  { icon: '◈', label: 'Observe', sub: 'Recover & learn' },
];

export default function Landing() {
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();
  const [heroIdx, setHeroIdx] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const revealRefs = useRef([]);

  useEffect(() => {
    const t = setInterval(() => setHeroIdx((i) => (i + 1) % HERO_IMAGES.length), 6000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('in-view')),
      { threshold: 0.15 }
    );
    revealRefs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const addRef = (el) => el && !revealRefs.current.includes(el) && revealRefs.current.push(el);

  return (
    <div className="landing">
      {/* Nav */}
      <nav className={`lp-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="lp-nav-brand">
          <div className="lp-nav-logo">L</div>
          <span>LCCP</span>
        </div>
        <div className="lp-nav-links">
          <a href="#features">Features</a>
          <a href="#pipeline">How it works</a>
          <a href="#architecture">Architecture</a>
          <a href="#chaos">Chaos</a>
        </div>
        <div className="lp-nav-actions">
          <button className="lp-theme" onClick={toggle} title="Toggle theme">{theme === 'dark' ? '☀' : '☾'}</button>
          <button className="lp-nav-cta" onClick={() => navigate('/dashboard')}>Launch Console →</button>
        </div>
      </nav>

      {/* Hero */}
      <header className="lp-hero">
        <div className="lp-hero-bg">
          {HERO_IMAGES.map((img, i) => (
            <div key={img.id} className={`lp-hero-img ${i === heroIdx ? 'active' : ''}`}
              style={{ backgroundImage: `url(${img.url})` }} role="img" aria-label={img.alt} />
          ))}
          <div className="lp-hero-overlay" />
          <div className="lp-hero-grid-lines" />
        </div>

        <div className="lp-hero-content">
          <div className="lp-hero-badge">
            <span className="lp-hero-badge-dot" /> Open-source · Self-hosted · Cloud-free
          </div>
          <h1 className="lp-hero-title">
            The <span className="lp-grad">Local Cloud</span><br />Control Plane
          </h1>
          <p className="lp-hero-sub">
            A production-grade command center that unifies <b>GitOps delivery</b>,
            <b> chaos engineering</b> and <b>cloud simulation</b> on Kubernetes —
            running entirely on your machine, at zero cloud cost.
          </p>
          <div className="lp-hero-actions">
            <button className="lp-btn-primary" onClick={() => navigate('/dashboard')}>
              Launch the Live Console
            </button>
            <a className="lp-btn-ghost" href="#features">Explore Features</a>
          </div>
          <div className="lp-hero-stats">
            {STATS.map((s) => (
              <div key={s.label} className="lp-hero-stat">
                <span className="lp-hero-stat-value">{s.value}</span>
                <span className="lp-hero-stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="lp-hero-scroll"><span /></div>
      </header>

      {/* Marquee */}
      <div className="lp-marquee">
        <div className="lp-marquee-track">
          {['GitOps', 'Kubernetes', 'Chaos Engineering', 'Reconciliation', 'Drift Detection', 'Auto Scaling', 'Observability', 'Self-Healing', 'Infrastructure as Code', 'Resilience'].concat(
           ['GitOps', 'Kubernetes', 'Chaos Engineering', 'Reconciliation', 'Drift Detection', 'Auto Scaling', 'Observability', 'Self-Healing', 'Infrastructure as Code', 'Resilience']).map((t, i) => (
            <span key={i} className="lp-marquee-item">{t} <i>◆</i></span>
          ))}
        </div>
      </div>

      {/* Features */}
      <section className="lp-section" id="features">
        <div className="lp-section-head" ref={addRef}>
          <span className="lp-eyebrow">Capabilities</span>
          <h2 className="lp-h2">One coherent system. <span className="lp-grad">Three disciplines.</span></h2>
          <p className="lp-lead">Most teams stitch ArgoCD, Chaos Mesh and a cloud dashboard together. LCCP collapses them into a single, elegant control plane.</p>
        </div>
        <div className="lp-features">
          {FEATURES.map((f, i) => (
            <article key={f.title} className={`lp-feature ${i % 2 ? 'reverse' : ''}`} ref={addRef}>
              <div className="lp-feature-text">
                <div className="lp-feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
              <div className="lp-feature-media">
                <div className="lp-feature-img" style={{ backgroundImage: `url(${f.img.url})` }} />
                <div className="lp-feature-img-glow" />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Pipeline */}
      <section className="lp-section lp-section-alt" id="pipeline">
        <div className="lp-section-head" ref={addRef}>
          <span className="lp-eyebrow">Workflow</span>
          <h2 className="lp-h2">Commit. Reconcile. Break. Recover.</h2>
          <p className="lp-lead">A continuous loop from a Git push to a self-healed cluster — observable at every step.</p>
        </div>
        <div className="lp-pipeline" ref={addRef}>
          {PIPELINE.map((p, i) => (
            <React.Fragment key={p.label}>
              <div className="lp-pipe-step" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="lp-pipe-icon">{p.icon}</div>
                <div className="lp-pipe-label">{p.label}</div>
                <div className="lp-pipe-sub">{p.sub}</div>
              </div>
              {i < PIPELINE.length - 1 && <div className="lp-pipe-arrow">→</div>}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* Architecture */}
      <section className="lp-section" id="architecture">
        <div className="lp-arch" ref={addRef}>
          <div className="lp-arch-text">
            <span className="lp-eyebrow">Cloud, simulated</span>
            <h2 className="lp-h2">AWS patterns, <span className="lp-grad">zero AWS bill.</span></h2>
            <p className="lp-lead">Every cloud building block maps cleanly to a Kubernetes primitive, so you learn and demonstrate real architecture without provisioning a thing.</p>
            <ul className="lp-arch-list">
              <li><b>EC2 / ECS</b> → Pods & Deployments</li>
              <li><b>Application Load Balancer</b> → Ingress</li>
              <li><b>Auto Scaling Groups</b> → HorizontalPodAutoscaler</li>
              <li><b>CloudWatch</b> → Metrics Server & Events</li>
              <li><b>IAM</b> → ServiceAccounts & RBAC</li>
            </ul>
            <button className="lp-btn-primary" onClick={() => navigate('/dashboard')}>See it live →</button>
          </div>
          <div className="lp-arch-media">
            <div className="lp-arch-img" style={{ backgroundImage: `url(${SECTION_IMAGES.globe.url})` }} />
          </div>
        </div>
      </section>

      {/* Chaos CTA */}
      <section className="lp-section lp-chaos" id="chaos" style={{ backgroundImage: `url(${SECTION_IMAGES.chaos.url})` }}>
        <div className="lp-chaos-overlay" />
        <div className="lp-chaos-content" ref={addRef}>
          <span className="lp-eyebrow light">Resilience, proven</span>
          <h2 className="lp-h2">Break it on purpose.<br />Watch it heal itself.</h2>
          <p className="lp-lead light">Run controlled experiments and measure exactly how fast your system recovers. Confidence comes from evidence, not hope.</p>
          <button className="lp-btn-primary" onClick={() => navigate('/dashboard')}>Open the Chaos Lab</button>
        </div>
      </section>

      {/* Final CTA */}
      <section className="lp-cta" ref={addRef}>
        <h2 className="lp-h2">Ready to take the controls?</h2>
        <p className="lp-lead">Launch the live console — fully interactive, no setup, running right in your browser.</p>
        <div className="lp-hero-actions center">
          <button className="lp-btn-primary" onClick={() => navigate('/dashboard')}>Launch Console →</button>
          <a className="lp-btn-ghost" href="https://github.com/shahriar-ahmed-seam/local-cloud-control-plane" target="_blank" rel="noreferrer">View on GitHub</a>
        </div>
      </section>

      {/* Footer */}
      <footer className="lp-footer">
        <div className="lp-footer-grid">
          <div>
            <div className="lp-nav-brand"><div className="lp-nav-logo">L</div><span>LCCP</span></div>
            <p className="lp-footer-tag">GitOps · Chaos · Cloud Simulation — collapsed into one control plane.</p>
          </div>
          <div className="lp-footer-col">
            <h4>Product</h4>
            <a href="#features">Features</a>
            <a href="#architecture">Architecture</a>
            <button onClick={() => navigate('/dashboard')}>Live Console</button>
          </div>
          <div className="lp-footer-col">
            <h4>Resources</h4>
            <a href="https://github.com/shahriar-ahmed-seam/local-cloud-control-plane" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://kubernetes.io/docs/" target="_blank" rel="noreferrer">Kubernetes Docs</a>
            <a href="https://principlesofchaos.org/" target="_blank" rel="noreferrer">Principles of Chaos</a>
          </div>
        </div>
        <div className="lp-footer-bottom">
          <span>© {new Date().getFullYear()} LCCP · MIT License</span>
          <span>Imagery via Unsplash · Built with React</span>
        </div>
      </footer>
    </div>
  );
}
