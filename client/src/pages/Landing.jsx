import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Dumbbell,
  FileSpreadsheet,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BlurText from '../components/ui/BlurText';
import SpotlightCard from '../components/ui/SpotlightCard';
import CountUp from '../components/ui/CountUp';
import Tilt3D from '../components/ui/Tilt3D';

const SHOWCASE_CARDS = [
  {
    image: '/images/workout-strength.jpg',
    alt: 'Bright sunlit strength training studio with barbell and dumbbells',
    badge: 'Workout Tracking',
    title: 'Strength & Routine Builder',
    desc: 'Log sets, reps, lifted weights, categories, and custom tags — edit or filter any routine in seconds.',
  },
  {
    image: '/images/nutrition-halal.jpg',
    alt: 'Fresh halal healthy meal prep bowls with grilled chicken, quinoa, avocado and greens',
    badge: 'Halal Nutrition',
    title: 'Clean Meals & Macro Balance',
    desc: 'Track breakfast, lunch, dinner, and snacks with calorie goals and live Protein, Carbs & Fat charts.',
  },
  {
    image: '/images/cardio-track.jpg',
    alt: 'Morning park running path with clean running shoes, fitness smartwatch and water bottle',
    badge: 'Cardio & Progress',
    title: 'Measurable Daily Progress',
    desc: 'Record weight, body measurements, 5K run times, and strength PRs with smooth interactive progress graphs.',
  },
];

const FEATURES = [
  {
    icon: Dumbbell,
    title: 'Structured Workouts',
    desc: 'Create routines with exercises, sets, reps, weights, notes, categories, and searchable tags.',
  },
  {
    icon: Utensils,
    title: 'Daily Nutrition & Macros',
    desc: 'Monitor daily calorie budgets and protein, carbs, and fat ratios with clear donut charts.',
  },
  {
    icon: BarChart3,
    title: 'Visual Analytics',
    desc: 'Analyze lifting progression, 7-day workout frequency, exercise personal bests, and calorie trends.',
  },
  {
    icon: Bell,
    title: 'Smart Reminders & Alerts',
    desc: 'Schedule daily workout, meal, and goal reminders plus get automatic milestone notifications.',
  },
  {
    icon: FileSpreadsheet,
    title: 'CSV & PDF Reports',
    desc: 'Generate clean date-range reports and export CSV spreadsheets or print-ready PDF summaries.',
  },
  {
    icon: ShieldCheck,
    title: 'Real Auth & Privacy',
    desc: 'Encrypted bcrypt passwords, JWT sessions, strict per-user authorization, and GDPR data export.',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Create Your Profile',
    desc: 'Register with a unique username, set your fitness goal, measurement units (kg/lbs), and daily calorie targets.',
  },
  {
    num: '02',
    title: 'Log Workouts & Meals',
    desc: 'Record training routines, healthy meals, and body progress snapshots effortlessly from mobile or desktop.',
  },
  {
    num: '03',
    title: 'Visualize & Export Growth',
    desc: 'Watch your strength and consistency charts grow, hit milestones, and export PDF/CSV reports anytime.',
  },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="grid-backdrop ambient-3d-wrap" style={{ minHeight: '100vh' }}>
      <div className="orb-3d orb-3d-mint" aria-hidden="true" />
      <div className="orb-3d orb-3d-violet" aria-hidden="true" />
      {/* Clean Sticky Light Navigation */}
      <header className="landing-header">
        <nav className="landing-nav" aria-label="Landing navigation">
          <Link to="/" className="brand" style={{ padding: 0 }}>
            <span className="brand-badge">
              <Activity size={18} strokeWidth={2.5} />
            </span>
            <span>PulseFit</span>
          </Link>

          <div className="landing-nav-links">
            <a href="#programs">Highlights</a>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
          </div>

          <div className="flex-row">
            {user ? (
              <Link to="/dashboard" className="btn btn-primary btn-pill">
                <LayoutDashboard size={15} /> Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-pill">
                  Log In
                </Link>
                <Link to="/register" className="btn btn-primary btn-pill">
                  Get Started <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Split Editorial Light Hero */}
      <section className="landing-container">
        <div className="hero-split">
          <div>
            <span className="tag" style={{ marginBottom: '0.5rem' }}>
              <Sparkles size={13} /> Clean MERN Stack Fitness &amp; Wellness Platform
            </span>
            <h1 className="hero-title">
              <BlurText text="Build Healthy Habits With Clarity & Consistency" />
            </h1>
            <p className="muted" style={{ fontSize: '1.03rem', maxWidth: 530, marginBottom: '1.7rem' }}>
              Track workouts, halal nutrition, macros, body measurements, reminders, and progress analytics in one calm,
              fast, light-themed full-stack application.
            </p>

            <div className="flex-row" style={{ marginBottom: '1.8rem' }}>
              {user ? (
                <Link to="/dashboard" className="btn btn-primary btn-pill">
                  Open My Dashboard <ArrowRight size={16} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-pill">
                    Create Free Account <ArrowRight size={16} />
                  </Link>
                  <Link to="/login" className="btn btn-pill">
                    Sign In
                  </Link>
                </>
              )}
            </div>

            <div className="flex-row" style={{ gap: '1.25rem', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              <span className="flex-row" style={{ gap: '0.35rem' }}>
                <CheckCircle2 size={15} color="var(--accent)" /> JWT Auth &amp; Bcrypt Security
              </span>
              <span className="flex-row" style={{ gap: '0.35rem' }}>
                <CheckCircle2 size={15} color="var(--accent)" /> Metric &amp; Imperial Units
              </span>
              <span className="flex-row" style={{ gap: '0.35rem' }}>
                <CheckCircle2 size={15} color="var(--accent)" /> PDF &amp; CSV Export
              </span>
            </div>
          </div>

          <Tilt3D maxTilt={7}>
            <div className="hero-media-frame">
              <img
                src="/images/hero-fitness.jpg"
                alt="Sunlit minimalist fitness studio with kettlebells, dumbbells, exercise mat, smartwatch and water bottle"
              />
              <div className="float-3d-top">
                <span className="brand-badge" style={{ width: 28, height: 28 }}>
                  <Activity size={15} />
                </span>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.78rem', lineHeight: 1.1 }}>Live 3D Insights</div>
                  <div className="muted" style={{ fontSize: '0.7rem' }}>Real-time MongoDB sync</div>
                </div>
              </div>
              <div className="hero-floating-pill">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Daily Wellness Overview</div>
                  <div className="muted" style={{ fontSize: '0.76rem' }}>
                    Workouts • Nutrition • Body Progress • Live Charts
                  </div>
                </div>
                <span className="tag">100% Free MERN App</span>
              </div>
            </div>
          </Tilt3D>
        </div>

        {/* Animated KPI Strip */}
        <div className="grid-3" style={{ paddingBottom: '1.5rem' }}>
          <SpotlightCard>
            <div className="muted">Integrated Modules</div>
            <div className="kpi-value" style={{ color: 'var(--accent)', marginTop: '0.2rem' }}>
              <CountUp to={10} suffix="+" />
            </div>
            <div className="muted" style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
              Workouts, meals, progress charts, reminders, search &amp; reports
            </div>
          </SpotlightCard>
          <SpotlightCard spotlightColor="rgba(109, 40, 217, 0.1)">
            <div className="muted">Privacy &amp; Data Control</div>
            <div className="kpi-value" style={{ color: 'var(--accent-2)', marginTop: '0.2rem' }}>
              <CountUp to={100} suffix="%" />
            </div>
            <div className="muted" style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
              Strict user ownership authorization + 1-click GDPR JSON export
            </div>
          </SpotlightCard>
          <SpotlightCard>
            <div className="muted">Fast MERN Performance</div>
            <div className="kpi-value" style={{ color: 'var(--accent)', marginTop: '0.2rem' }}>
              &lt;<CountUp to={1} suffix="s" />
            </div>
            <div className="muted" style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
              Clean React + Express + MongoDB code with zero bloated overhead
            </div>
          </SpotlightCard>
        </div>
      </section>

      {/* 3-Column Visual Showcase (MotionSites Bento Layout with Halal Generated Images) */}
      <section id="programs" className="landing-section">
        <div className="landing-container">
          <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 2.2rem' }}>
            <span className="tag" style={{ marginBottom: '0.6rem' }}>Designed For Real Life</span>
            <h2 className="page-title" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
              Everything Your Daily Fitness Routine Needs
            </h2>
            <p className="muted">
              A calm, distraction-free workspace for strength training, wholesome halal nutrition, and steady personal progress.
            </p>
          </div>

          <div className="grid-3">
            {SHOWCASE_CARDS.map((card) => (
              <SpotlightCard key={card.title} className="showcase-card" maxTilt={6}>
                <div className="showcase-img-wrap">
                  <img src={card.image} alt={card.alt} loading="lazy" />
                </div>
                <div className="showcase-body">
                  <span className="tag" style={{ alignSelf: 'flex-start' }}>
                    {card.badge}
                  </span>
                  <h3 className="section-title" style={{ fontSize: '1.12rem', marginTop: '0.2rem' }}>
                    {card.title}
                  </h3>
                  <p className="muted" style={{ fontSize: '0.86rem' }}>
                    {card.desc}
                  </p>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* Full Feature Grid */}
      <section id="features" className="landing-section" style={{ background: 'linear-gradient(180deg, rgba(226, 244, 235, 0.72) 0%, rgba(237, 233, 254, 0.55) 100%)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="landing-container">
          <div className="flex-between" style={{ marginBottom: '2rem' }}>
            <div>
              <span className="tag tag-violet" style={{ marginBottom: '0.5rem' }}>Complete Feature Suite</span>
              <h2 className="page-title" style={{ fontSize: '1.9rem' }}>Built End-to-End On MongoDB, Express, React &amp; Node</h2>
            </div>
            <Link to={user ? '/dashboard' : '/register'} className="btn btn-primary btn-pill">
              {user ? 'Open App' : 'Start Free Today'} <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <SpotlightCard key={f.title}>
                  <div className="icon-3d">
                    <Icon size={20} />
                  </div>
                  <h3 className="section-title" style={{ marginBottom: '0.35rem' }}>
                    {f.title}
                  </h3>
                  <p className="muted" style={{ fontSize: '0.86rem' }}>
                    {f.desc}
                  </p>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3-Step How It Works */}
      <section id="how-it-works" className="landing-section">
        <div className="landing-container">
          <div style={{ textAlign: 'center', maxWidth: 560, margin: '0 auto 2.2rem' }}>
            <span className="tag" style={{ marginBottom: '0.55rem' }}>Simple 3-Step Workflow</span>
            <h2 className="page-title" style={{ fontSize: '1.9rem' }}>Start Tracking In Under A Minute</h2>
          </div>

          <div className="grid-3" style={{ marginBottom: '3rem' }}>
            {STEPS.map((s) => (
              <SpotlightCard key={s.num}>
                <div className="step-badge mono">{s.num}</div>
                <h3 className="section-title" style={{ marginBottom: '0.35rem' }}>
                  {s.title}
                </h3>
                <p className="muted" style={{ fontSize: '0.86rem' }}>
                  {s.desc}
                </p>
              </SpotlightCard>
            ))}
          </div>

          {/* CTA Banner */}
          <div className="cta-banner">
            <h2 className="page-title" style={{ fontSize: '1.9rem', marginBottom: '0.55rem' }}>
              Ready To Take Charge Of Your Fitness Journey?
            </h2>
            <p className="muted" style={{ maxWidth: 540, margin: '0 auto 1.5rem' }}>
              Create your secure account in seconds — log workouts, balance your halal nutrition, and visualize your progress.
            </p>
            <div className="flex-row" style={{ justifyContent: 'center' }}>
              <Link to={user ? '/dashboard' : '/register'} className="btn btn-primary btn-pill">
                {user ? 'Go to Dashboard' : 'Create Free Account'} <ArrowRight size={16} />
              </Link>
              {!user && (
                <Link to="/login" className="btn btn-pill">
                  I Already Have An Account
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="landing-footer">
        <div className="landing-container flex-between">
          <div className="brand" style={{ padding: 0, fontSize: '1rem' }}>
            <span className="brand-badge" style={{ width: 28, height: 28 }}>
              <Activity size={15} strokeWidth={2.5} />
            </span>
            <span>PulseFit</span>
          </div>
          <p className="muted" style={{ fontSize: '0.82rem' }}>
            MERN Stack Fitness Tracker • Built with MongoDB, Express, React &amp; Node.js
          </p>
          <div className="flex-row" style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
            {user && <Link to="/dashboard">Dashboard</Link>}
          </div>
        </div>
      </footer>
    </div>
  );
}
