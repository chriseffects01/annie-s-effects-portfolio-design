'use client'

import { useState } from 'react'
import { ArrowUpRight, Camera, BriefcaseBusiness, Menu, Moon, Play, Sun, X } from 'lucide-react'

const projects = [
  {
    title: 'Kindred Objects',
    type: 'Brand story · 2024',
    image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=85',
    size: 'md:col-span-7',
  },
  {
    title: 'Paloma House',
    type: 'Social direction · 2024',
    image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85',
    size: 'md:col-span-5 md:mt-28',
  },
  {
    title: 'Studio No. 8',
    type: 'Campaign film · 2023',
    image: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1200&q=85',
    size: 'md:col-span-5',
  },
  {
    title: 'Sonder Journal',
    type: 'Editorial · 2023',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=85',
    size: 'md:col-span-7 md:mt-28',
  },
]

export function PortfolioHome() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [dark, setDark] = useState(false)

  return (
    <main className={dark ? 'portfolio dark-mode' : 'portfolio'}>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Annie Soo home">ANNIE <span>SOO</span></a>
        <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          <a href="#work" onClick={() => setMenuOpen(false)}>Work</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>
        <div className="header-actions">
          <button className="theme-button" onClick={() => setDark(!dark)} aria-label={dark ? 'Use light mode' : 'Use dark mode'}>
            {dark ? <Sun size={15} strokeWidth={1.5} /> : <Moon size={15} strokeWidth={1.5} />}
          </button>
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-kicker"><span className="eyebrow-dot" /> Independent creative studio · London / Worldwide</div>
        <h1>Stories with<br /><em>feeling.</em></h1>
        <div className="hero-bottom">
          <p className="hero-intro">I&apos;m Annie — a content creator, social media manager and video editor helping thoughtful brands find their voice and make a lasting impression.</p>
          <a className="circle-link" href="#work" aria-label="Explore selected work"><ArrowUpRight size={22} strokeWidth={1.3} /></a>
        </div>
        <div className="hero-image-wrap">
          <img className="hero-image" src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=2200&q=90" alt="Artist studio with colorful canvases and materials" />
          <div className="hero-image-caption"><span>Selected frame</span><span>01 / 04</span></div>
        </div>
      </section>

      <section className="statement" id="about">
        <div className="section-label">( 01 — About )</div>
        <div className="statement-copy"><p>Good work starts with <em>curiosity.</em> I bring strategy, instinct and a little bit of magic to every story I tell.</p><a className="text-link" href="#contact">More about me <ArrowUpRight size={15} /></a></div>
      </section>

      <section className="work-section" id="work">
        <div className="section-heading"><div className="section-label">( 02 — Selected work )</div><p>A small selection of recent things made with good people.</p></div>
        <div className="project-grid">
          {projects.map((project, index) => <a href="#contact" className={`project-card ${project.size}`} key={project.title}><div className="project-image-wrap"><img src={project.image} alt="" className="project-image" /><span className="project-number">0{index + 1}</span>{index === 2 && <span className="play-button"><Play size={14} fill="currentColor" /></span>}</div><div className="project-meta"><h3>{project.title}</h3><span>{project.type}</span></div></a>)}
        </div>
      </section>

      <section className="services-section">
        <div className="section-label">( 03 — What I do )</div>
        <div className="services-list">
          {['Content direction', 'Social media', 'Video & editing', 'Creative partnerships'].map((service, index) => <div className="service-row" key={service}><span className="service-index">0{index + 1}</span><h2>{service}</h2><ArrowUpRight size={21} strokeWidth={1.2} /></div>)}
        </div>
      </section>

      <footer className="site-footer" id="contact">
        <div className="footer-top"><div className="section-label">( 04 — Get in touch )</div><h2>Have a story<br /><em>to tell?</em></h2><a className="contact-link" href="mailto:hello@anniesoo.com">Let&apos;s talk <ArrowUpRight size={18} /></a></div>
        <div className="footer-bottom"><span>© 2024 Annie Soo</span><div className="socials"><a href="#contact" aria-label="Instagram"><Camera size={17} /></a><a href="#contact" aria-label="LinkedIn"><BriefcaseBusiness size={17} /></a></div><span>Available for select projects</span></div>
      </footer>
    </main>
  )
}
