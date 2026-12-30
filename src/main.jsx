import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import PayPalTestCheckout from './PayPalTestCheckout.jsx';
import { ArrowUpRight, ShieldCheck, Radar, Code2, Network, CloudCog, Menu, X, GraduationCap, ShoppingCart, Plus, Check, Search, Minus } from 'lucide-react';
import './styles.css';
import './radar.css';
import './pricing.css';
import { certificationCatalog } from './catalog.js';
import { stripBase, withBase } from './paths.js';
import './checkout.css';
import './validation.css';
import './processing.css';
import './extras.css';

const services = [
  {
    icon: Code2,
    no: '01',
    title: 'Application Security',
    text: 'Adversary-minded testing for the web applications and APIs your customers trust.',
    engagement: 'Penetration testing',
    duration: '2–3 WEEKS',
    summary: 'Deep manual testing across authentication, business logic, authorization boundaries, and APIs—going far beyond automated scanners.',
    scope: ['Web apps & SPAs', 'REST / GraphQL APIs', 'Auth, sessions & RBAC', 'Business logic abuse'],
    deliverables: ['Executive risk brief', 'Reproducible PoC report', 'Retest verification'],
  },
  {
    icon: Network,
    no: '02',
    title: 'Infrastructure Testing',
    text: 'Uncover the attack paths hiding across your external and internal environment.',
    engagement: 'Penetration testing',
    duration: '1–2 WEEKS',
    summary: 'Map exposed services, lateral movement paths, and Active Directory weaknesses across perimeter and internal networks.',
    scope: ['External perimeter', 'Internal network & AD', 'VPN & remote access', 'Privilege escalation'],
    deliverables: ['Attack-path map', 'Prioritized findings', 'Remediation walkthrough'],
  },
  {
    icon: CloudCog,
    no: '03',
    title: 'Cloud Security',
    text: 'Practical reviews that harden your cloud configuration without slowing delivery.',
    engagement: 'Cloud security assessment',
    duration: '1–2 WEEKS',
    summary: 'Review IAM policies, container workloads, storage permissions, and CI/CD pipelines across AWS, Azure, and GCP.',
    scope: ['IAM & role chaining', 'Kubernetes & containers', 'Public exposure audit', 'CI/CD secrets & runners'],
    deliverables: ['Architecture review', 'Terraform/IAM fixes', 'Hardening checklist'],
  },
  {
    icon: Radar,
    no: '04',
    title: 'Red Team Operations',
    text: 'Objective-led simulations that measure how your people, process, and tech respond.',
    engagement: 'Red team operation',
    duration: '4–6 WEEKS',
    summary: 'Full-scope adversary emulation targeting specific crown-jewel objectives while testing detection and response under realistic conditions.',
    scope: ['Initial access simulation', 'Stealth & evasion', 'Detection engineering gap test', 'Purple-team debrief'],
    deliverables: ['Timeline & TTP log', 'SOC detection tuning', 'Leadership debrief'],
  },
];

const LEVELS = ['ALL', 'FOUNDATIONAL', 'ASSOCIATE', 'INTERMEDIATE', 'ADVANCED', 'BUNDLE'];

function readStoredCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('blackops_cart') || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function handleSpaClick(event, navigate, to) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  navigate(to);
}

function Modal({ label, title, onClose, children }) {
  useEffect(() => {
    const onKeyDown = event => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="modal-panel" onClick={event => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="section-label">{label}</div>
            <h3>{title}</h3>
          </div>
          <button className="modal-close" type="button" onClick={onClose} aria-label="Close dialog">
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function PrivacyModal({ onClose }) {
  return (
    <Modal label="[ PRIVACY NOTICE ]" title="Privacy &amp; Local Storage" onClose={onClose}>
      <p>
        This website is a personal frontend learning project. No account data, inquiry submissions, or payment
        details are sent to an external server or stored in a remote database.
      </p>
      <p>
        To keep your cart and simulated checkout state working across browser tabs, this app stores temporary
        cart items and simulated order summaries strictly inside your browser&apos;s <code>localStorage</code>.
      </p>
      <div className="modal-actions">
        <button className="primary" type="button" onClick={onClose}>Got it</button>
      </div>
    </Modal>
  );
}

function App({ onNavigate, onOpenPrivacy }) {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState(0);
  const [selectedService, setSelectedService] = useState(null);
  const [engagement, setEngagement] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!menu) return undefined;
    const onKeyDown = event => {
      if (event.key === 'Escape') setMenu(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menu]);

  const scroll = id => {
    setMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const requestEngagement = service => {
    setEngagement(service.engagement);
    setSent(false);
    setSelectedService(null);
    setTimeout(() => scroll('contact'), 60);
  };

  return <>
    <div className="signal"><span className="pulse"/> NOW ACCEPTING Q1 ENGAGEMENTS <span className="signal-copy">— Reserve your assessment window</span></div>
    <header>
      <button className="brand" onClick={() => scroll('top')}><span className="mark">B</span><span>BLACK<span>OPS</span></span></button>
      <nav className={menu ? 'open' : ''}>
        <button onClick={() => scroll('services')}>Capabilities</button>
        <button onClick={() => scroll('method')}>Methodology</button>
        <button onClick={() => scroll('proof')}>Why BlackOps</button>
        <a href={withBase('/certifications')} onClick={event => { setMenu(false); handleSpaClick(event, onNavigate, '/certifications'); }}>Certifications</a>
        <button onClick={() => scroll('contact')}>Insights</button>
      </nav>
      <button className="nav-cta" onClick={() => scroll('contact')}>Start a conversation <ArrowUpRight size={15}/></button>
      <button className="menu" onClick={() => setMenu(!menu)} aria-label="Toggle menu">{menu ? <X/> : <Menu/>}</button>
    </header>
    <main id="top">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span/> Offensive security, measured impact</div>
          <h1>Know what<br/><em>breaks</em> first.</h1>
          <p>BlackOps is an independent offensive security partner for teams that need clarity—not just another vulnerability report.</p>
          <div className="hero-actions"><button className="primary" onClick={() => scroll('contact')}>Plan an assessment <ArrowUpRight size={18}/></button><button className="text-btn" onClick={() => scroll('services')}>Explore capabilities <span>↓</span></button></div>
        </div>
        <div className="console" aria-label="Security operations visualization">
          <div className="console-bar"><span>BLACKOPS / OPERATIONAL VIEW</span><span className="online">● LIVE</span></div>
          <div className="scope">
            <div className="radar-stage">
              <div className="radar-axis horizontal"/><div className="radar-axis vertical"/>
              <div className="rings"/><div className="sweep"><span/></div><div className="radar-core"/>
              <div className="contact-point contact-a"><i/><span>EXTERNAL API<br/><b>RISK: HIGH</b></span></div>
              <div className="contact-point contact-b"><i/><span>VPN GATEWAY<br/><b>RISK: MED</b></span></div>
              <div className="contact-point contact-c"><i/><span>WEB APP<br/><b>RISK: LOW</b></span></div>
              <div className="radar-scale scale-n">N / 000°</div><div className="radar-scale scale-e">090°</div><div className="radar-scale scale-s">180°</div><div className="radar-scale scale-w">270°</div>
            </div>
            <div className="radar-readout"><span>SCAN RANGE <b>24 KM</b></span><span>CONTACTS <b>03</b></span><span>MODE <b>ACTIVE</b></span></div>
          </div>
          <div className="console-foot"><span>THREAT SURFACE</span><strong>VISIBLE</strong><span>ATTACK PATHS</span><strong>03</strong></div>
        </div>
        <div className="hero-index"><span>SCROLL TO EXPLORE</span><div/><b>01 — 04</b></div>
      </section>
      <section className="marquee"><span>RED TEAMING</span><i/> <span>REAL-WORLD TESTING</span><i/> <span>NO ASSUMPTIONS</span><i/> <span>RED TEAMING</span></section>
      <section className="intro" id="proof"><div className="section-label">[ WHO WE ARE ]</div><div><h2>The adversary<br/>doesn&apos;t use a checklist.</h2><p>Neither do we. BlackOps tests how an actual attacker thinks, moves, and persists—then gives your team the exact context to act with confidence.</p><a href="#method" onClick={(e)=>{e.preventDefault();scroll('method')}}>OUR APPROACH <ArrowUpRight size={17}/></a></div></section>
      <section className="services" id="services">
        <div className="section-top"><div className="section-label">[ WHAT WE DO ]</div><h2>Built for the<br/><em>real</em> attack surface.</h2></div>
        <div className="service-grid">{services.map((s,i)=>{const Icon=s.icon;return <article className={'service-card '+(active===i?'selected':'')} key={s.no} onMouseEnter={()=>setActive(i)}><div className="card-top"><span>{s.no}</span><Icon size={25}/></div><h3>{s.title}</h3><p>{s.text}</p><button type="button" onClick={() => setSelectedService(s)}>LEARN MORE <ArrowUpRight size={16}/></button></article>})}</div>
      </section>
      <section className="method" id="method"><div className="method-visual"><div className="method-circ"><span>BLACKOPS<br/>FIELDWORK</span></div><div className="orbit o1"/><div className="orbit o2"/><b className="point p1">01</b><b className="point p2">02</b><b className="point p3">03</b></div><div className="method-copy"><div className="section-label">[ OUR METHOD ]</div><h2>Less noise.<br/>More signal.</h2><p>We take the time to understand your environment, your objectives, and what keeps your team awake at night.</p><div className="steps">{[['01','Frame the mission','Scope around the outcomes that matter.'],['02','Operate like an adversary','Human-led testing, tailored to your reality.'],['03','Make it actionable','Clear findings with a route to remediation.']].map(([n,t,d])=><div className="step" key={n}><span>{n}</span><div><h4>{t}</h4><p>{d}</p></div></div>)}</div></div></section>
      <section className="stats"><div><strong>14<span>+</span></strong><p>Years in the field</p></div><div><strong>400<span>+</span></strong><p>Mission engagements</p></div><div><strong>31</strong><p>Countries supported</p></div><div><strong>24<span>/7</span></strong><p>Security mindset</p></div></section>
      <section className="contact" id="contact">
        <div><div className="section-label">[ MAKE CONTACT ]</div><h2>Ready to see<br/>what&apos;s <em>there?</em></h2><p>Tell us what you&apos;re up against. We&apos;ll bring the questions worth asking.</p></div>
        <form onSubmit={e=>{e.preventDefault();setSent(true)}}>
          {sent ? (
            <div className="thanks"><ShieldCheck size={32}/><h3>Message received.</h3><p>We&apos;ll be in touch shortly.</p></div>
          ) : <>
            <label>Name<input required placeholder="Your name"/></label>
            <label>Work email<input type="email" required placeholder="you@company.com"/></label>
            <label>What can we help with?
              <select required value={engagement} onChange={event => setEngagement(event.target.value)}>
                <option value="" disabled>Select an engagement</option>
                <option value="Penetration testing">Penetration testing</option>
                <option value="Red team operation">Red team operation</option>
                <option value="Cloud security assessment">Cloud security assessment</option>
              </select>
            </label>
            <button className="primary">Send inquiry <ArrowUpRight size={18}/></button>
          </>}
        </form>
      </section>
    </main>
    <footer>
      <div className="brand"><span className="mark">B</span><span>BLACK<span>OPS</span></span></div>
      <p>Independent offensive security for ambitious teams.</p>
      <div>
        <a href={withBase('/certifications')} onClick={event => handleSpaClick(event, onNavigate, '/certifications')}>Certifications</a>
        <button className="footer-link" type="button" onClick={onOpenPrivacy}>Privacy</button>
        <span>© {new Date().getFullYear()} BLACKOPS</span>
      </div>
    </footer>
    {selectedService && (
      <Modal label={`[ CAPABILITY ${selectedService.no} ]`} title={selectedService.title} onClose={() => setSelectedService(null)}>
        <span className="modal-meta">TYPICAL WINDOW: {selectedService.duration}</span>
        <p>{selectedService.summary}</p>
        <div className="modal-columns">
          <div>
            <h4>EXAMPLE SCOPE</h4>
            <ul>{selectedService.scope.map(item => <li key={item}>{item}</li>)}</ul>
          </div>
          <div>
            <h4>DELIVERABLES</h4>
            <ul>{selectedService.deliverables.map(item => <li key={item}>{item}</li>)}</ul>
          </div>
        </div>
        <div className="modal-actions">
          <button className="drawer-clear" type="button" onClick={() => setSelectedService(null)}>Close</button>
          <button className="primary" type="button" onClick={() => requestEngagement(selectedService)}>
            Request this engagement <ArrowUpRight size={16}/>
          </button>
        </div>
      </Modal>
    )}
  </>;
}

function Certifications({ search, onNavigate, onOpenPrivacy }) {
  const params = new URLSearchParams(search);
  const urlStep = params.get('step');
  const initialStep = urlStep === 'paypal-check' || urlStep === 'code' ? urlStep : 'details';
  const initialComplete = params.get('complete') === '1';
  const initialCheckout = params.get('checkout') === '1' || Boolean(urlStep) || initialComplete;

  const [cart, setCart] = useState(readStoredCart);
  const [checkout, setCheckout] = useState(initialCheckout);
  const [complete, setComplete] = useState(initialComplete);
  const [showNotice, setShowNotice] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    setCheckout(initialCheckout);
    setComplete(initialComplete);
  }, [initialCheckout, initialComplete]);

  useEffect(() => {
    try {
      localStorage.setItem('blackops_cart', JSON.stringify(cart));
    } catch {
      // Ignore storage write errors
    }
  }, [cart]);

  useEffect(() => {
    const onStorage = event => {
      if (event.key === 'blackops_payment_complete' && event.newValue) {
        setCheckout(true);
        setComplete(true);
        setCart([]);
      }
      if (event.key === 'blackops_cart') {
        setCart(readStoredCart());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!cartOpen) return undefined;
    const onKeyDown = event => {
      if (event.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartOpen]);

  const filteredCerts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const list = certificationCatalog.filter(cert => {
      const matchesLevel = levelFilter === 'ALL' || cert.level === levelFilter;
      const matchesQuery = !normalized
        || cert.name.toLowerCase().includes(normalized)
        || cert.provider.toLowerCase().includes(normalized)
        || cert.track.toLowerCase().includes(normalized);
      return matchesLevel && matchesQuery;
    });
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.amount - b.amount);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.amount - a.amount);
    return list;
  }, [query, levelFilter, sortBy]);

  const add = cert => setCart(items => items.some(item => item.id === cert.id) ? items : [...items, cert]);
  const remove = id => setCart(items => items.filter(item => item.id !== id));
  const cartSubtotal = cart.reduce((sum, item) => sum + item.amount, 0);

  const openCheckout = () => {
    localStorage.removeItem('blackops_payment_complete');
    setCartOpen(false);
    onNavigate('/certifications?checkout=1');
  };

  const handleCheckoutComplete = () => {
    setComplete(true);
    setCart([]);
  };

  const returnToCatalog = () => {
    if (complete) setShowNotice(true);
    setComplete(false);
    setCheckout(false);
    onNavigate('/certifications');
  };

  if (checkout) {
    return (
      <PayPalTestCheckout
        cart={cart}
        remove={remove}
        complete={complete}
        initialStep={initialStep}
        onBack={returnToCatalog}
        onSubmit={handleCheckoutComplete}
      />
    );
  }

  return <div className="academy-page">
    <header className="academy-header">
      <a className="brand" href={withBase('/')} onClick={event => handleSpaClick(event, onNavigate, '/')}><span className="mark">B</span><span>BLACK<span>OPS</span></span></a>
      <nav>
        <a href={withBase('/')} onClick={event => handleSpaClick(event, onNavigate, '/')}>Security services</a>
        <a className="active" href={withBase('/certifications')} onClick={event => handleSpaClick(event, onNavigate, '/certifications')}>Certifications</a>
      </nav>
      <button className="cart-button" onClick={() => setCartOpen(true)}><ShoppingCart size={16}/> Cart <b>{cart.length}</b></button>
    </header>
    <section className="academy-hero">
      <div className="academy-mark"><GraduationCap size={54}/></div>
      <div className="eyebrow"><span/> BLACKOPS ACADEMY</div>
      <h1>Train for the<br/><em>real world.</em></h1>
      <p>Industry-recognized certifications, made more accessible through our partner network.</p>
      <div className="partner-line"><Check size={14}/> Prices in USD <span>•</span> PayPal checkout is planned</div>
    </section>
    {showNotice && <p className="payment-notice" role="status">Payment received. We have received your payment and we will send you the exam details via email within 24 hours.</p>}
    <section className="cert-intro">
      <div className="section-label">[ CERTIFICATION CATALOG ]</div>
      <div><h2>Choose your<br/>next <em>objective.</em></h2><p>Six respected routes. One place to find the right next step for your technical path.</p></div>
    </section>
    <section className="cert-toolbar" aria-label="Filter certifications">
      <div className="cert-toolbar-top">
        <label className="cert-search" aria-label="Search certifications">
          <Search size={15}/>
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search certifications, providers, or tracks..."
          />
        </label>
        <div className="cert-sort-wrap">
          <span className="cert-count">{filteredCerts.length} OF {certificationCatalog.length} SHOWN</span>
          <select className="cert-sort" aria-label="Sort certifications" value={sortBy} onChange={event => setSortBy(event.target.value)}>
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>
      <div className="cert-pills" role="group" aria-label="Filter by level">
        {LEVELS.map(level => (
          <button
            key={level}
            type="button"
            className={levelFilter === level ? 'active' : ''}
            onClick={() => setLevelFilter(level)}
          >
            {level}
          </button>
        ))}
      </div>
    </section>
    {filteredCerts.length ? (
      <section className="cert-grid">{filteredCerts.map((cert,index)=><article className={'cert-card '+(cert.featured?'featured ':'')+(cert.bundle?'bundle-card':'')} key={cert.id}>
        <div className="cert-card-head"><span>{String(index+1).padStart(2,'0')}</span><span>{cert.level}</span></div>
        <div className="provider">{cert.provider}</div><h3>{cert.name}</h3><div className="track">{cert.track}</div><p>{cert.copy}</p>
        <div className="exam-note"><Radar size={15}/>{cert.note}</div>
        <div className="price-row"><div><small>{cert.bundle?'BUNDLE PRICE':'BASE PRICE (USD)'}</small><strong>${cert.amount.toLocaleString('en-US')}</strong></div>
          <button onClick={()=>add(cert)} disabled={cart.some(item=>item.id===cert.id)}>{cart.some(item=>item.id===cert.id)?'IN CART':'ADD TO CART'} <Plus size={15}/></button>
        </div>
      </article>)}</section>
    ) : (
      <div className="cert-empty">
        <p>No certifications match &ldquo;{query}&rdquo; under the selected filter.</p>
        <button className="primary" type="button" onClick={() => { setQuery(''); setLevelFilter('ALL'); }}>Reset filters</button>
      </div>
    )}
    <section className="cert-cta">
      <div><div className="section-label">[ PARTNER BENEFIT ]</div><h2>Serious training.<br/><em>Better access.</em></h2></div>
      <p>As an authorized partner, BlackOps helps learners access selected certifications at a preferred rate. All listed prices are in USD.</p>
    </section>
    <footer>
      <a className="brand" href={withBase('/')} onClick={event => handleSpaClick(event, onNavigate, '/')}><span className="mark">B</span><span>BLACK<span>OPS</span></span></a>
      <p>Independent offensive security for ambitious teams.</p>
      <div>
        <a href={withBase('/')} onClick={event => handleSpaClick(event, onNavigate, '/')}>Security services</a>
        <button className="footer-link" type="button" onClick={onOpenPrivacy}>Privacy</button>
        <span>© {new Date().getFullYear()} BLACKOPS</span>
      </div>
    </footer>

    {cartOpen && (
      <div className="drawer-backdrop" role="dialog" aria-modal="true" aria-label="Shopping cart" onClick={() => setCartOpen(false)}>
        <aside className="cart-drawer" onClick={event => event.stopPropagation()}>
          <div className="drawer-head">
            <div>
              <div className="section-label">[ YOUR CART ]</div>
              <h3>{cart.length} {cart.length === 1 ? 'Item' : 'Items'}</h3>
            </div>
            <button className="modal-close" type="button" onClick={() => setCartOpen(false)} aria-label="Close cart">
              <X size={16}/>
            </button>
          </div>
          <div className="drawer-items">
            {cart.length ? cart.map(item => (
              <div className="order-item" key={item.id}>
                <div><b>{item.name}</b><span>{item.provider}</span></div>
                <strong>${item.amount.toLocaleString('en-US')}</strong>
                <button type="button" onClick={() => remove(item.id)} aria-label={`Remove ${item.name}`}><Minus size={14}/></button>
              </div>
            )) : (
              <div className="empty-cart">
                <ShoppingCart size={26}/>
                <p>Your cart is empty.<br/>Add a certification from the catalog to get started.</p>
              </div>
            )}
          </div>
          <div className="drawer-foot">
            <div className="drawer-total">
              <span>SUBTOTAL</span>
              <strong>${cartSubtotal.toLocaleString('en-US')}</strong>
            </div>
            <div className="drawer-actions">
              {cart.length > 0 && (
                <button className="drawer-clear" type="button" onClick={() => setCart([])}>Clear</button>
              )}
              <button className="primary" type="button" disabled={!cart.length} onClick={openCheckout}>
                Proceed to checkout <ArrowUpRight size={16}/>
              </button>
            </div>
          </div>
        </aside>
      </div>
    )}
  </div>;
}

function NotFound({ onNavigate }) {
  return (
    <div className="academy-page">
      <header className="academy-header">
        <a className="brand" href={withBase('/')} onClick={event => handleSpaClick(event, onNavigate, '/')}><span className="mark">B</span><span>BLACK<span>OPS</span></span></a>
        <nav>
          <a href={withBase('/')} onClick={event => handleSpaClick(event, onNavigate, '/')}>Security services</a>
          <a href={withBase('/certifications')} onClick={event => handleSpaClick(event, onNavigate, '/certifications')}>Certifications</a>
        </nav>
      </header>
      <main className="not-found">
        <div className="section-label">[ 404 — ROUTE NOT FOUND ]</div>
        <h1>Off the<br/><em>radar.</em></h1>
        <p>The page you requested doesn&apos;t exist or may have moved. Head back to security services or explore the certification catalog.</p>
        <div className="not-found-actions">
          <button className="primary" type="button" onClick={() => onNavigate('/')}>Return home <ArrowUpRight size={17}/></button>
          <button className="text-btn" type="button" onClick={() => onNavigate('/certifications')}>Browse certifications <span>→</span></button>
        </div>
      </main>
    </div>
  );
}

function RouterRoot() {
  const [location, setLocation] = useState(() => ({
    pathname: stripBase(window.location.pathname),
    search: window.location.search,
  }));
  const [privacyOpen, setPrivacyOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      setLocation({ pathname: stripBase(window.location.pathname), search: window.location.search });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (location.pathname === '/') {
      document.title = 'BlackOps — Offensive Security & Assessments';
    } else if (location.pathname === '/certifications') {
      const params = new URLSearchParams(location.search);
      const isCheckout = params.get('checkout') === '1' || params.get('step') || params.get('complete') === '1';
      document.title = isCheckout ? 'BlackOps Academy — Checkout' : 'BlackOps Academy — Certifications';
    } else {
      document.title = '404 — BlackOps';
    }
  }, [location]);

  const navigate = to => {
    window.history.pushState(null, '', withBase(to));
    setLocation({ pathname: stripBase(window.location.pathname), search: window.location.search });
    window.scrollTo(0, 0);
  };

  let page;
  if (location.pathname === '/') {
    page = <App onNavigate={navigate} onOpenPrivacy={() => setPrivacyOpen(true)} />;
  } else if (location.pathname === '/certifications') {
    page = <Certifications search={location.search} onNavigate={navigate} onOpenPrivacy={() => setPrivacyOpen(true)} />;
  } else {
    page = <NotFound onNavigate={navigate} />;
  }

  return <>
    {page}
    {privacyOpen && <PrivacyModal onClose={() => setPrivacyOpen(false)} />}
  </>;
}

createRoot(document.getElementById('root')).render(<RouterRoot />);
