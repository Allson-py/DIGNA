/* ============================================
   DIGNA — Interactivity
   ============================================ */

// ---- Configuration ----
const PAYMENT_REDIRECT_URL = ''; // Remplacer par votre lien FedaPay / Kkiapay / MTN MoMo
const DONATION_NUMBER = '0143854228';
const DONATION_NUMBER_DISPLAY = '01 43 85 42 28';
const WHATSAPP_NUMBER = '2290143854228';

// ---- State ----
let selectedAmount = 5000;
let selectedOperator = 'mtn';

const impactData = {
  2000: {
    text: "Un repas chaud et un kit d'hygiène de base pour une personne dans le besoin.",
    items: ["Repas chaud nutritif", "Savon et produits d'hygiène", "Eau potable"]
  },
  5000: {
    text: "Un kit d'hygiène complet, un repas chaud et une première consultation d'écoute pour une personne accompagnée.",
    items: ["Kit d'hygiène essentiel", "Repas chaud et nutritif", "Première écoute sociale"]
  },
  15000: {
    text: "Une journée complète d'accompagnement : soins de base, repas, écoute psychologique et aide administrative.",
    items: ["Soins de base et médicaments", "Repas pour la journée", "Écoute psychologique", "Aide aux démarches administratives"]
  },
  50000: {
    text: "Un soutien à la réinsertion : contribution à une formation professionnelle, kit de démarrage et suivi personnalisé.",
    items: ["Contribution à une formation métier", "Kit de démarrage d'activité", "Suivi personnalisé sur plusieurs semaines", "Accompagnement vers l'autonomie"]
  }
};

const stories = {
  aicha: {
    name: "Aïcha",
    meta: "Ancienne bénéficiaire • Cotonou",
    img: "https://images.unsplash.com/photo-1507152832244-10d45c7eda57?auto=format&fit=crop&w=900&q=80",
    body: `<p>Aïcha a vécu plusieurs mois dans la rue à Cotonou. Lors d'une maraude, l'équipe DIGNA a créé un premier lien de confiance. "On m'a parlé comme à un être humain, pas comme à un problème."</p>
    <p>Après un accompagnement social et une remise en santé, Aïcha a intégré une formation en couture. Aujourd'hui, elle tient un petit atelier et gagne sa vie dignement. "Je ne pensais plus que c'était possible. DIGNA m'a redonné la force d'y croire."</p>`
  },
  kossi: {
    name: "Kossi",
    meta: "En parcours d'insertion • Porto-Novo",
    img: "https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=900&q=80",
    body: `<p>Kossi avait perdu ses documents d'identité et tout lien familial. Sans papiers, impossible de trouver un travail stable. L'équipe DIGNA l'a accompagné dans la reconstitution de ses pièces d'identité.</p>
    <p>En parallèle, il a bénéficié d'un suivi psychologique et d'une formation en menuiserie. "Retrouver mon nom sur un papier, c'était retrouver ma place. Aujourd'hui, j'apprends un métier et je me sens utile."</p>`
  },
  mariam: {
    name: "Mariam",
    meta: "Autonome • Parakou",
    img: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=900&q=80",
    body: `<p>Mariam est arrivée à Parakou dans une grande précarité, avec des problèmes de santé non traités. DIGNA lui a permis d'accéder à des soins de base et à un hébergement temporaire.</p>
    <p>Accompagnée pas à pas, elle a retrouvé la stabilité et lancé une petite activité de vente au marché. "On m'a tendu la main quand j'en avais le plus besoin. Maintenant, c'est moi qui peux aider les autres."</p>`
  }
};

function formatFCFA(n) {
  return Number(n).toLocaleString('fr-FR') + ' FCFA';
}

function getClosestImpact(amount) {
  const keys = Object.keys(impactData).map(Number).sort((a, b) => a - b);
  let closest = keys[0];
  for (const k of keys) { if (amount >= k) closest = k; }
  return impactData[closest];
}

// ---- DOM ----
const header = document.getElementById('site-header');
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const amountBtns = document.querySelectorAll('.amount-btn');
const customAmountInput = document.getElementById('custom-amount-input');
const impactAmount = document.getElementById('impact-amount');
const impactText = document.getElementById('impact-text');
const impactList = document.getElementById('impact-list');
const donationModal = document.getElementById('donation-modal');
const storyModal = document.getElementById('story-modal');

// ---- Header scroll ----
function onScroll() {
  header.classList.toggle('scrolled', window.scrollY > 40);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---- Mobile nav ----
navToggle.addEventListener('click', () => {
  const open = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!open));
  navMenu.classList.toggle('open', !open);
});
navMenu.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', () => {
    navToggle.setAttribute('aria-expanded', 'false');
    navMenu.classList.remove('open');
  });
});

// ---- Smooth scroll for anchors ----
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length > 1) {
      const target = document.querySelector(id);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }
  });
});

// ---- Impact Simulator ----
function updateImpact(amount) {
  selectedAmount = amount;
  impactAmount.textContent = formatFCFA(amount);
  const data = getClosestImpact(amount);
  // Custom messages for exact amounts
  const exact = impactData[amount];
  const d = exact || data;
  impactText.textContent = exact ? exact.text : `Avec ${formatFCFA(amount)}, vous contribuez concrètement : ${d.text.charAt(0).toLowerCase() + d.text.slice(1)}`;
  impactList.innerHTML = d.items.map(i => `<li>${i}</li>`).join('');
  document.getElementById('modal-amount-display').textContent = formatFCFA(amount);
  updateWhatsAppLink();
}

amountBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    amountBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    customAmountInput.value = '';
    updateImpact(Number(btn.dataset.amount));
  });
});

customAmountInput.addEventListener('input', () => {
  const val = Number(customAmountInput.value);
  if (val > 0) {
    amountBtns.forEach(b => b.classList.remove('active'));
    updateImpact(val);
  }
});

// ---- Modals ----
function openModal(modal) {
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  const close = modal.querySelector('.modal-close');
  if (close) close.focus();
}
function closeModal(modal) {
  modal.hidden = true;
  if (donationModal.hidden && storyModal.hidden) document.body.style.overflow = '';
}

document.querySelectorAll('[data-open-donation]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('modal-amount-display').textContent = formatFCFA(selectedAmount);
    updateWhatsAppLink();
    updatePaymentLink();
    openModal(donationModal);
  });
});

document.querySelectorAll('[data-close-modal]').forEach(el => {
  el.addEventListener('click', () => closeModal(el.closest('.modal')));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!donationModal.hidden) closeModal(donationModal);
    if (!storyModal.hidden) closeModal(storyModal);
  }
});

// ---- Copy number ----
document.getElementById('copy-number-btn').addEventListener('click', async () => {
  const feedback = document.getElementById('copy-feedback');
  try {
    await navigator.clipboard.writeText(DONATION_NUMBER);
    feedback.textContent = 'Numéro copié !';
  } catch {
    const ta = document.createElement('textarea');
    ta.value = DONATION_NUMBER;
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    feedback.textContent = 'Numéro copié !';
  }
  setTimeout(() => { feedback.textContent = ''; }, 2500);
});

// ---- Operators ----
const operatorBtns = document.querySelectorAll('.operator-btn');
operatorBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    operatorBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedOperator = btn.dataset.operator;
    updatePaymentLink();
  });
});

function updatePaymentLink() {
  const btn = document.getElementById('payment-redirect-btn');
  if (PAYMENT_REDIRECT_URL) {
    const sep = PAYMENT_REDIRECT_URL.includes('?') ? '&' : '?';
    btn.href = `${PAYMENT_REDIRECT_URL}${sep}amount=${selectedAmount}&operator=${selectedOperator}`;
    btn.classList.remove('disabled');
    btn.removeAttribute('aria-disabled');
  } else {
    btn.href = '#';
    btn.addEventListener('click', handleNoPaymentLink);
  }
}
function handleNoPaymentLink(e) {
  if (!PAYMENT_REDIRECT_URL) {
    e.preventDefault();
    alert('Le lien de paiement sécurisé n\'est pas encore configuré. Veuillez utiliser le transfert direct au ' + DONATION_NUMBER_DISPLAY + ' ou contacter DIGNA via WhatsApp.');
  }
}

function updateWhatsAppLink() {
  const msg = encodeURIComponent(`Bonjour DIGNA, je souhaite confirmer mon don de ${formatFCFA(selectedAmount)} via Mobile Money. Merci pour votre action !`);
  document.getElementById('whatsapp-confirm-btn').href = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
}

// ---- USSD ----
document.getElementById('ussd-btn').addEventListener('click', (e) => {
  // tel:*880# works on mobile; on desktop it's harmless
  // keep default behavior
});

// ---- Stories ----
document.querySelectorAll('[data-story]').forEach(btn => {
  btn.addEventListener('click', () => {
    const story = stories[btn.dataset.story];
    if (!story) return;
    document.getElementById('story-img').src = story.img;
    document.getElementById('story-img').alt = `Portrait de ${story.name}`;
    document.getElementById('story-meta').textContent = story.meta;
    document.getElementById('story-title').textContent = story.name;
    document.getElementById('story-body').innerHTML = story.body;
    openModal(storyModal);
  });
});

// ---- Carousel ----
const track = document.getElementById('carousel-track');
const prevBtn = document.getElementById('carousel-prev');
const nextBtn = document.getElementById('carousel-next');
const dotsContainer = document.getElementById('carousel-dots');
const cards = track.querySelectorAll('.story-card');
let currentSlide = 0;

function getSlidesPerView() {
  if (window.innerWidth <= 680) return 1;
  if (window.innerWidth <= 1024) return 2;
  return 3;
}
function getMaxSlide() { return Math.max(0, cards.length - getSlidesPerView()); }

function buildDots() {
  dotsContainer.innerHTML = '';
  const count = getMaxSlide() + 1;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('button');
    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Aller au témoignage ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }
}

function goToSlide(n) {
  currentSlide = Math.max(0, Math.min(n, getMaxSlide()));
  const cardWidth = cards[0].offsetWidth;
  const gap = 24; // 1.5rem
  track.style.transform = `translateX(-${currentSlide * (cardWidth + gap)}px)`;
  dotsContainer.querySelectorAll('.carousel-dot').forEach((d, i) => d.classList.toggle('active', i === currentSlide));
}

prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
window.addEventListener('resize', () => { buildDots(); goToSlide(Math.min(currentSlide, getMaxSlide())); });
buildDots();

// ---- Tabs ----
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');
function activateTab(name) {
  tabBtns.forEach(b => {
    const active = b.dataset.tabTarget === name;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
  });
  tabPanels.forEach(p => {
    const active = p.id === 'tab-' + name;
    p.classList.toggle('active', active);
    p.hidden = !active;
  });
}
tabBtns.forEach(btn => btn.addEventListener('click', () => activateTab(btn.dataset.tabTarget)));
document.querySelectorAll('[data-tab]').forEach(link => {
  link.addEventListener('click', (e) => {
    const tab = link.dataset.tab;
    if (tab) {
      setTimeout(() => activateTab(tab), 100);
    }
  });
});

// ---- Forms ----
document.getElementById('volunteer-form').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  const feedback = document.getElementById('volunteer-feedback');
  if (!form.checkValidity()) { feedback.textContent = 'Veuillez remplir les champs requis.'; feedback.className = 'form-feedback error'; form.reportValidity(); return; }
  const name = form.querySelector('#v-name').value;
  const phone = form.querySelector('#v-phone').value;
  const avail = form.querySelector('#v-availability').value;
  const msg = form.querySelector('#v-message').value;
  const text = encodeURIComponent(`Bonjour DIGNA, je souhaite devenir bénévole.\nNom: ${name}\nTéléphone: ${phone}\nDisponibilité: ${avail}\n${msg ? 'Message: ' + msg : ''}`);
  feedback.textContent = 'Merci ! Redirection vers WhatsApp pour finaliser votre candidature...';
  feedback.className = 'form-feedback success';
  setTimeout(() => { window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank'); }, 600);
  form.reset();
});

document.getElementById('report-form').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  const feedback = document.getElementById('report-feedback');
  if (!form.checkValidity()) { feedback.textContent = 'Veuillez indiquer le lieu et la situation.'; feedback.className = 'form-feedback error'; form.reportValidity(); return; }
  const location = form.querySelector('#r-location').value;
  const phone = form.querySelector('#r-phone').value;
  const details = form.querySelector('#r-details').value;
  const text = encodeURIComponent(`Bonjour DIGNA, je souhaite signaler une personne vulnérable.\nLieu: ${location}\n${phone ? 'Mon téléphone: ' + phone + '\n' : ''}Situation: ${details}`);
  feedback.textContent = 'Merci pour votre signalement. Redirection vers WhatsApp...';
  feedback.className = 'form-feedback success';
  setTimeout(() => { window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank'); }, 600);
  form.reset();
});

// ---- Reveal on scroll ----
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
reveals.forEach(el => observer.observe(el));

// ---- Init ----
updateImpact(selectedAmount);
updateWhatsAppLink();
updatePaymentLink();
