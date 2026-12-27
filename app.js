/**
 * Vectus.si — Ultra-lightweight frontier tech controller
 * 1. Bot-masked direct mailto launcher (address never present in raw HTML)
 * 2. Live kinetic vector constellation with glowing signal pulses & cursor attraction
 * 3. Smooth IntersectionObserver scroll reveals + interactive card spotlight
 * 4. Instant EN / FR bilingual switch
 */

// --- 1. Bot-Masked Direct Mailto Launcher ---
const _u = [116, 111, 117, 97, 116, 105, 46, 102, 97, 116, 101, 104, 50, 49];
const _d = [103, 109, 97, 105, 108, 46, 99, 111, 109];
const buildMailtoUrl = () => {
  const email = String.fromCharCode(..._u) + String.fromCharCode(64) + String.fromCharCode(..._d);
  let subject = 'Inquiry: Vectus.si ($48,800)';
  if (document.documentElement.lang.startsWith('zh')) {
    subject = '关于收购 Vectus.si ($48,800) 的咨询';
  } else if (currentLang === 'fr') {
    subject = 'Demande d’information : Vectus.si ($48,800)';
  }
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
};

document.querySelectorAll('[data-direct-mail]').forEach((btn) => {
  btn.addEventListener('click', () => {
    window.location.href = buildMailtoUrl();
  });
});

// --- 2. Minimalist Serene Vector Drift Canvas (Single Accent, Calm & Light) ---
const canvas = document.getElementById('vector-field');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

if (canvas && canvas.getContext) {
  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let rafId = 0;

  function initNodes() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = width < 768 ? 16 : 30;
    nodes = Array.from({ length: count }, (_, i) => {
      const speed = 0.18 + (i % 4) * 0.06;
      const angle = (i * 2.39996) % (Math.PI * 2);
      return {
        x: ((i * 73.13) % 100) / 100 * width,
        y: ((i * 41.77) % 100) / 100 * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: i % 5 === 0 ? 1.8 : 1.15
      };
    });
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);
    const maxDist = width < 768 ? 120 : 165;
    const animate = !reducedMotionQuery.matches;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (animate) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dx = n.x - m.x;
        const dy = n.y - m.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < maxDist * maxDist) {
          const alpha = (1 - Math.sqrt(distSq) / maxDist) * 0.14;
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = 'rgba(56, 189, 248, 0.42)';
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (animate && !document.hidden) {
      rafId = requestAnimationFrame(drawFrame);
    }
  }

  initNodes();
  drawFrame();

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      initNodes();
      if (reducedMotionQuery.matches) drawFrame();
    }, 180);
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else if (!reducedMotionQuery.matches) {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(drawFrame);
    }
  });
}

// --- 3. Calm Scroll Reveals ---
const revealTargets = document.querySelectorAll(
  '.evo-node, .preview-chip, .bento-card, .market-card, .direct-contact-bar, .faq-item'
);

if (!reducedMotionQuery.matches && 'IntersectionObserver' in window) {
  revealTargets.forEach((el, idx) => {
    el.classList.add('js-reveal');
    el.style.setProperty('--rd', `${(idx % 3) * 55}ms`);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
  );

  revealTargets.forEach((el) => observer.observe(el));
}

// --- 4. Bilingual EN / FR Instant Switcher ---
let currentLang = 'en';

const i18n = {
  fr: {
    skip: 'Aller au contenu principal',
    nav_si: 'Pourquoi .si',
    nav_brand: 'Brandabilité',
    nav_acquire: 'Acquérir',
    nav_faq: 'FAQ',
    hero_badge: 'DISPONIBLE · .SI = SUPER INTELLIGENCE',
    hero_sub: 'L’identité numérique phare de l’ère de la <strong>Super Intelligence</strong>. Six lettres d’une précision architecturale associées à <strong>.si</strong>, pensées pour les laboratoires ASI, les systèmes d’intelligence autonome et la deep tech de pointe.',
    hero_cta_buy: 'Acquérir pour 48 800 $',
    hero_cta_email: 'Contacter par email',
    trust_markets: 'Spaceship · GoDaddy · Atom',
    trust_direct: 'Propriété directe vérifiée',
    trust_fast: 'Achat immédiat sur plateforme',
    card_tag: 'FICHE ACTIF · VECTUS.SI',
    card_verified: 'Actif vérifié',
    card_price_label: 'Prix d’achat immédiat',
    spec_domain: 'Domaine',
    spec_tld: 'Extension',
    spec_length: 'Structure',
    spec_length_val: '6 lettres, 2 syllabes',
    spec_root: 'Origine latine',
    spec_root_val: 'vehere : porté, propulsé',
    card_listed_on: 'Disponible exclusivement sur :',
    si_kicker: '01 / LA SIGNATURE .SI',
    si_title: '<span class="accent-cyan">.si</span> : la signature en deux lettres de la Super Intelligence.',
    si_lead: '<strong>.si</strong> exprime la <strong>Super Intelligence</strong> en deux lettres immédiatement reconnaissables. Concise, statutaire et pensée pour les laboratoires de recherche avancée, les systèmes de raisonnement autonome et les plateformes cognitives de nouvelle génération.',
    si_p1_tag: 'CLARTÉ SÉMANTIQUE',
    si_p1_desc: '<strong>Super Intelligence</strong> inscrite directement dans l’extension du domaine, offrant un positionnement limpide au premier regard.',
    si_p2_tag: 'FORMAT ULTRA-COURT',
    si_p2_desc: 'Propre, compact et fluide dans les URLs, les APIs développeurs, les outils CLI et les adresses email de direction.',
    si_p3_tag: 'STATURE FRONTIÈRE',
    si_p3_desc: 'Une signature numérique rare dédiée aux équipes ambitieuses qui bâtissent l’intelligence autonome et les infrastructures deep tech.',
    brand_kicker: '02 / BRANDABILITÉ D’EXCEPTION',
    brand_title: 'Une identité forte conçue pour dominer sa catégorie.',
    brand_lead: 'Une technologie majeure mérite un nom qui paraît évident dès la première seconde face aux investisseurs, aux ingénieurs et aux grands comptes. <strong>Vectus.si</strong> offre une distinction immédiate et une autorité durable dès le premier jour.',
    prev_api: 'ENDPOINT API',
    prev_exec: 'EMAIL DIRECTION',
    prev_model: 'MODÈLE PHARE',
    prev_cli: 'CLI DÉVELOPPEUR',
    bento_1_tag: '01 · ÉTYMOLOGIE LATINE EXACTE',
    bento_1_title: 'Du latin « vectus » : porté, transporté, propulsé',
    bento_1_desc: '<strong>Vectus</strong> est le participe passé latin du verbe <em>vehere</em> (porter, transporter, propulser) et la racine directe du mot <strong>vecteur</strong>. Il évoque naturellement la propulsion dirigée, les espaces vectoriels, les embeddings neuronaux et la vélocité technologique.',
    bento_2_tag: '02 · 6 LETTRES, 2 SYLLABES',
    bento_2_title: 'Mémorisation mondiale instantanée',
    bento_2_desc: 'Court, net et fluide à prononcer en français, en anglais et à l’international. Aucun tiret, aucune ambiguïté orthographique, une retenue immédiate à l’oral.',
    bento_3_tag: '03 · DIFFÉRENCIATION FORTE',
    bento_3_title: 'Une présence immédiatement reconnaissable',
    bento_3_desc: '<strong>Vectus.si</strong> impose visuellement et conceptuellement une identité singulière qui inspire une crédibilité immédiate auprès des investisseurs, des ingénieurs et des grands comptes.',
    bento_4_tag: '04 · IDENTITÉ POLYVALENTE',
    bento_4_title: 'Taillé pour les projets ambitieux',
    bento_4_desc: 'Aussi percutant pour un laboratoire de Super Intelligence, un système d’agents autonomes, un cloud de calcul vectoriel, la robotique avancée ou un fonds deep tech. Il n’existera jamais qu’un seul <code>Vectus.si</code>.',
    acq_kicker: '03 / ACQUISITION',
    acq_title: 'Acquérez Vectus.si pour <span class="accent-lime">48 800 $</span>',
    acq_lead: 'L’achat s’effectue exclusivement sur les trois plateformes de référence : <strong>Spaceship.com</strong>, <strong>GoDaddy.com</strong> et <strong>Atom.com</strong>.',
    m_spaceship_desc: 'Registrar et marketplace nouvelle génération avec transfert automatisé rapide et protection intégrée de la plateforme.',
    m_spaceship_cta: 'Acheter sur Spaceship.com',
    m_godaddy_desc: 'Le plus grand réseau mondial de noms de domaine, reconnu par les équipes achats internationales.',
    m_godaddy_cta: 'Acheter sur GoDaddy.com',
    m_atom_desc: 'Marketplace spécialisée dans les marques technologiques à forte croissance avec accompagnement dédié.',
    m_atom_cta: 'Acheter sur Atom.com',
    direct_title: 'Une question directe pour le propriétaire ?',
    direct_desc: 'Cliquez sur l’icône email pour ouvrir directement votre messagerie avec l’adresse pré-remplie. L’achat reste exclusivement sur Spaceship.com, GoDaddy.com et Atom.com.',
    direct_btn: 'Contacter par email',
    faq_kicker: '04 / FAQ',
    faq_title: 'Questions fréquentes',
    faq_q1: 'Que signifie l’extension .si pour la Super Intelligence ?',
    faq_a1: 'Dans l’univers technologique avancé, <strong>.si</strong> désigne naturellement la <strong>Super Intelligence</strong> (Artificial Superintelligence / ASI). Cette signature en deux lettres place immédiatement une marque à la pointe de l’intelligence autonome.',
    faq_q2: 'Sur quelles plateformes puis-je acheter Vectus.si ?',
    faq_a2: 'Vectus.si est proposé à <strong>48 800 $ USD</strong> exclusivement sur <strong>Spaceship.com</strong>, <strong>GoDaddy.com</strong> et <strong>Atom.com</strong>.',
    faq_q3: 'Pourquoi Vectus.si est-il un nom particulièrement brandable ?',
    faq_a3: 'Vectus est court (six lettres), percutant, prononçable partout dans le monde et provient du participe passé latin <em>vectus</em> (du verbe <em>vehere</em> : porté, transporté, propulsé, racine de <strong>vecteur</strong>). Associé à <strong>.si</strong>, il offre à un projet tech une identité forte, crédible et immédiatement différenciante.',
    faq_q4: 'Comment contacter directement le propriétaire ?',
    faq_a4: 'Cliquez sur n’importe quelle icône email de la page pour ouvrir votre logiciel de messagerie avec l’adresse du propriétaire déjà renseignée, tout en protégeant l’adresse contre les robots de spam.',
    footer_note: 'Actif numérique Super Intelligence · 48 800 $ USD'
  }
};

const enDefaults = {};
document.querySelectorAll('[data-i18n]').forEach((el) => {
  enDefaults[el.dataset.i18n] = el.innerHTML;
});

const langButtons = document.querySelectorAll('[data-set-lang]');

function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  const dict = lang === 'fr' ? i18n.fr : enDefaults;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key] !== undefined) {
      el.innerHTML = dict[key];
    }
  });

  langButtons.forEach((btn) => {
    const active = btn.dataset.setLang === lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

langButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    setLanguage(btn.dataset.setLang);
  });
});

if (langButtons.length && new URLSearchParams(window.location.search).get('lang') === 'fr') {
  setLanguage('fr');
}
