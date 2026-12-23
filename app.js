/**
 * Vectus.si — Ultra-lightweight client controller
 * 1. Protected/masked email assembly (never exposed in raw HTML)
 * 2. Native <dialog> + Safari closedby="any" light-dismiss fallback (MWG)
 * 3. Compositor-friendly vector-field canvas with WCAG 2.2.2 Pause/Play control
 * 4. Instant EN / FR bilingual switch
 */

// --- 1. Protected Email Vault (assembled only on explicit user click) ---
const _u = [116, 111, 117, 97, 116, 105, 46, 102, 97, 116, 101, 104, 50, 49];
const _d = [103, 109, 97, 105, 108, 46, 99, 111, 109];
const getOwnerEmail = () =>
  String.fromCharCode(..._u) + String.fromCharCode(64) + String.fromCharCode(..._d);

const contactDialog = document.getElementById('contact-dialog');
const revealBtn = document.getElementById('btn-reveal-email');
const copyBtn = document.getElementById('btn-copy-email');
const copyLabel = document.getElementById('copy-label');
const mailtoLink = document.getElementById('btn-mailto-email');
const emailOutput = document.getElementById('masked-email-output');

let emailRevealed = false;

document.querySelectorAll('[data-open-contact]').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    if (contactDialog && typeof contactDialog.showModal === 'function') {
      contactDialog.showModal();
    }
  });
});

if (revealBtn) {
  revealBtn.addEventListener('click', () => {
    const addr = getOwnerEmail();
    emailRevealed = true;
    emailOutput.textContent = addr;
    revealBtn.hidden = true;
    copyBtn.hidden = false;
    mailtoLink.hidden = false;
    mailtoLink.href = `mailto:${addr}?subject=${encodeURIComponent('Acquisition Inquiry — Vectus.si ($48,800)')}`;
    copyBtn.focus();
  });
}

if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const addr = getOwnerEmail();
    try {
      await navigator.clipboard.writeText(addr);
      const prev = copyLabel.textContent;
      copyLabel.textContent = currentLang === 'fr' ? 'Copié !' : 'Copied!';
      setTimeout(() => {
        copyLabel.textContent = prev;
      }, 1800);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(emailOutput);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  });
}

// MWG Fallback for browsers without native <dialog closedby="any"> (e.g. Safari)
if (contactDialog && !('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (e, dlg) => {
    const r = dlg.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  contactDialog.addEventListener('pointerdown', (e) => {
    pressedOutside = isOutside(e, contactDialog);
  });
  contactDialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && isOutside(e, contactDialog)) {
      contactDialog.close();
    }
  });
}

// Reset stale returnValue on close per MWG dialog guide
if (contactDialog) {
  contactDialog.addEventListener('close', () => {
    contactDialog.returnValue = '';
  });
}

// --- 2. Lightweight Geometric Vector Field Canvas ---
const canvas = document.getElementById('vector-field');
const motionToggle = document.getElementById('motion-toggle');
const iconPause = document.getElementById('icon-pause');
const iconPlay = document.getElementById('icon-play');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

let isPaused = reducedMotionQuery.matches;
let rafId = 0;

function updateMotionToggleUI() {
  if (!motionToggle) return;
  iconPause.hidden = isPaused;
  iconPlay.hidden = !isPaused;
  const label = isPaused
    ? (currentLang === 'fr' ? 'Reprendre l’animation' : 'Play background motion')
    : (currentLang === 'fr' ? 'Mettre l’animation en pause' : 'Pause background motion');
  motionToggle.setAttribute('aria-label', label);
  motionToggle.setAttribute('title', label);
}

if (canvas && canvas.getContext) {
  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];

  function initNodes() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = width < 768 ? 22 : 42;
    nodes = Array.from({ length: count }, (_, i) => ({
      x: (Math.sin(i * 12.9898) * 0.5 + 0.5) * width,
      y: (Math.cos(i * 78.233) * 0.5 + 0.5) * height,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.12 + (i % 5) * 0.04)),
      vy: ((i % 3 === 0 ? 1 : -1) * (0.1 + (i % 4) * 0.035)),
      r: i % 6 === 0 ? 2.2 : 1.35,
      accent: i % 7 === 0
    }));
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);
    const maxDist = width < 768 ? 115 : 155;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!isPaused) {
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
          const alpha = (1 - Math.sqrt(distSq) / maxDist) * 0.16;
          ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = n.accent ? 'rgba(216, 249, 68, 0.65)' : 'rgba(34, 211, 238, 0.52)';
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!isPaused && !document.hidden) {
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
      if (isPaused) drawFrame();
    }, 180);
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else if (!isPaused) {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(drawFrame);
    }
  });

  if (motionToggle) {
    motionToggle.addEventListener('click', () => {
      isPaused = !isPaused;
      updateMotionToggleUI();
      cancelAnimationFrame(rafId);
      if (!isPaused) {
        rafId = requestAnimationFrame(drawFrame);
      }
    });
  }
}

// --- 3. Bilingual EN / FR Instant Switcher ---
let currentLang = 'en';

const i18n = {
  fr: {
    skip: 'Aller au contenu principal',
    nav_si: 'Pourquoi .si',
    nav_value: 'Valeur de l’actif',
    nav_acquire: 'Acquérir',
    nav_faq: 'FAQ',
    nav_contact: 'Contact direct',
    hero_badge: 'DISPONIBLE À L’ACQUISITION · .SI = SUPER INTELLIGENCE',
    hero_sub: 'L’identité numérique phare de l’ère de la <strong>Super Intelligence</strong>. Six lettres d’une précision latine alliées à l’extension <strong>.si</strong> — conçue pour les laboratoires ASI, les systèmes d’intelligence autonome et la deep tech de rupture.',
    hero_cta_buy: 'Acquérir pour 48 800 $',
    hero_cta_email: 'Contact privé (Email protégé)',
    trust_escrow: 'Transfert sécurisé par séquestre',
    trust_markets: 'Spaceship · GoDaddy · Atom',
    trust_fast: 'Transfert rapide par code Auth',
    card_verified: 'Propriétaire vérifié',
    card_price_label: 'Prix d’achat immédiat',
    spec_domain: 'Domaine',
    spec_tld: 'Signification',
    spec_length: 'Format',
    spec_root: 'Étymologie',
    spec_root_val: 'Latin : Vecteur · Trajectoire',
    card_listed_on: 'Achat sécurisé disponible sur :',
    si_kicker: '01 / LE CHANGEMENT DE PARADIGME',
    si_title: 'Après .ai vient <span class="accent-cyan">.si</span> — Super Intelligence.',
    si_lead: 'Chaque révolution technologique s’ancre autour d’une signature en deux lettres. <strong>.ai</strong> a défini la première vague de l’Intelligence Artificielle. <strong>.si</strong> s’impose comme l’extension emblématique de la <strong>Super Intelligence</strong> et des architectures post-AGI.',
    evo_com: 'L’ère de l’Internet commercial. Omniprésente, saturée, et désormais trop générique pour la frontière cognitive.',
    evo_ai: 'L’essor de l’Intelligence Artificielle, avec des valorisations de domaines dépassant régulièrement plusieurs centaines de milliers de dollars.',
    evo_si: '<strong>Super Intelligence.</strong> Une rareté absolue en deux lettres pour les laboratoires et plateformes qui bâtissent au-delà de l’intelligence humaine.',
    val_kicker: '02 / ARCHITECTURE DE MARQUE STRATÉGIQUE',
    val_title: 'Pourquoi Vectus.si impose une autorité immédiate.',
    bento_1_title: 'Ancré dans « Vecteur » & Force Directionnelle',
    bento_1_desc: 'Issu du latin <em>vectus</em> (porté, propulsé — racine de <strong>vecteur</strong>), le nom évoque naturellement les espaces vectoriels, l’orientation stratégique, les embeddings et la vélocité exponentielle.',
    bento_2_title: 'Mémorisation mondiale instantanée',
    bento_2_desc: 'Deux syllabes nettes. Prononciation fluide en anglais, français et à l’international. Aucun tiret, aucune ambiguïté.',
    bento_3_title: 'Taillé pour les leaders de catégorie',
    bento_3_desc: 'Idéal pour un laboratoire de Super Intelligence, un OS d’agents autonomes, une infrastructure de calcul neuronal, la robotique ou un fonds deep-tech.',
    bento_4_title: 'Un actif numérique unique au monde',
    bento_4_desc: 'Il n’existera jamais qu’un seul <strong>Vectus.si</strong>. Alors que les capitaux mondiaux convergent vers la Super Intelligence, détenir cet actif exact en <code>.si</code> garantit un avantage de marque durable.',
    acq_kicker: '03 / ACQUISITION SÉCURISÉE',
    acq_title: 'Acquérez Vectus.si pour <span class="accent-lime">48 800 $</span>',
    acq_lead: 'Choisissez votre plateforme de référence pour un achat immédiat protégé par séquestre, ou contactez directement le propriétaire pour une transaction privée.',
    m_spaceship_desc: 'Registrar et marketplace nouvelle génération. Transfert automatisé rapide et protection acheteur intégrée.',
    m_spaceship_cta: 'Acheter sur Spaceship.com',
    m_godaddy_desc: 'Le leader mondial des noms de domaine (réseau Afternic), reconnu par les directions achats internationales.',
    m_godaddy_cta: 'Acheter sur GoDaddy.com',
    m_atom_desc: 'Marketplace premium dédiée aux marques tech à forte croissance, avec séquestre sécurisé et accompagnement corporate.',
    m_atom_cta: 'Acheter sur Atom.com',
    direct_title: 'Vous préférez un échange direct ou un séquestre privé ?',
    direct_desc: 'Contactez directement le propriétaire vérifié de <strong>Vectus.si</strong>. L’adresse email est masquée aux robots et révélée uniquement au clic.',
    direct_btn: 'Afficher l’email du propriétaire',
    faq_kicker: '04 / DOSSIER D’ACQUISITION & FAQ',
    faq_title: 'Questions fréquentes',
    faq_q1: 'Que signifie l’extension .si dans l’univers de la Super Intelligence ?',
    faq_a1: 'Dans l’écosystème technologique de pointe, <strong>.si</strong> désigne naturellement la <strong>Super Intelligence</strong> (Artificial Superintelligence / ASI). Tout comme <strong>.ai</strong> s’est imposé pour l’IA, <strong>.si</strong> positionne une marque au sommet de l’intelligence autonome de prochaine génération.',
    faq_q2: 'Comment l’achat à 48 800 $ est-il sécurisé ?',
    faq_a2: 'Vous pouvez finaliser l’acquisition avec protection acheteur complète sur <strong>Spaceship.com</strong>, <strong>GoDaddy.com</strong> ou <strong>Atom.com</strong>. Les fonds restent sous séquestre jusqu’au transfert effectif du domaine vers votre compte.',
    faq_q3: 'Puis-je contacter le propriétaire avant d’acheter ?',
    faq_a3: 'Oui. Cliquez sur l’icône email dans l’en-tête ou sur « Afficher l’email du propriétaire » pour révéler l’adresse protégée et discuter directement des modalités.',
    faq_q4: 'Vectus.si est-il prêt pour un transfert immédiat ?',
    faq_a4: 'Oui. Le domaine est actif, propre et détenu en direct. Dès validation du paiement via Spaceship, GoDaddy, Atom ou séquestre convenu, le transfert est lancé immédiatement (généralement finalisé en 24 à 72 h).',
    footer_note: 'Actif numérique Super Intelligence · Prix : 48 800 $ USD',
    footer_email: 'Email protégé',
    modal_title: 'Contacter le propriétaire de Vectus.si',
    modal_desc: 'Afin de bloquer les robots collecteurs de spam, l’adresse email est masquée dans le code source. Cliquez ci-dessous pour la révéler, la copier ou ouvrir votre messagerie.',
    modal_reveal: 'Révéler l’adresse email',
    modal_copy: 'Copier l’email',
    modal_send: 'Ouvrir la messagerie',
    modal_foot: 'Prix de référence : <strong>48 800 $ USD</strong> · Également disponible sur Spaceship.com, GoDaddy.com et Atom.com.'
  }
};

// Store default English strings once on load
const enDefaults = {};
document.querySelectorAll('[data-i18n]').forEach((el) => {
  enDefaults[el.dataset.i18n] = el.innerHTML;
});

const langToggle = document.getElementById('lang-toggle');
const langCodeEl = langToggle?.querySelector('.lang-code');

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

  if (langCodeEl) {
    langCodeEl.textContent = lang === 'fr' ? 'EN' : 'FR';
  }
  if (langToggle) {
    langToggle.setAttribute(
      'aria-label',
      lang === 'fr' ? 'Switch language to English' : 'Passer en français'
    );
  }
  updateMotionToggleUI();
}

if (langToggle) {
  langToggle.addEventListener('click', () => {
    setLanguage(currentLang === 'en' ? 'fr' : 'en');
  });
}

updateMotionToggleUI();
