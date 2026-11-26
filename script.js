document.addEventListener('DOMContentLoaded', () => {
  // Register service worker for PWA support
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  // Reveal-on-scroll
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Topbar scroll effect
  const topbar = document.querySelector('.topbar');
  if (topbar) {
    const onScroll = () => {
      topbar.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Mobile hamburger menu — robust implementation
  const nav = document.querySelector('.nav');
  if (topbar && nav) {
    // Only create toggle if not already present
    let toggle = topbar.querySelector('.nav-toggle');
    if (!toggle) {
      toggle = document.createElement('button');
      toggle.className = 'nav-toggle';
      toggle.setAttribute('aria-label', 'Menu');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('type', 'button');
      toggle.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>';
      topbar.appendChild(toggle);
    }

    const openIcon = '<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>';
    const closeIcon = '<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="6" y1="18" x2="18" y2="6"/></svg>';

    function closeMenu() {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.innerHTML = openIcon;
    }

    function openMenu() {
      nav.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.innerHTML = closeIcon;
    }

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (nav.classList.contains('is-open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close on any nav link click
    nav.addEventListener('click', (e) => {
      if (e.target.closest('.nav-link')) {
        closeMenu();
      }
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (nav.classList.contains('is-open') && !topbar.contains(e.target)) {
        closeMenu();
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  // Language / path detection
  const currentPath = window.location.pathname;
  const isEn = currentPath.includes('/en/');
  const isAr = currentPath.includes('/ar/');
  const isFr = !isEn && !isAr; // root = French

  const sitePrefix = (isEn || isAr) ? '../' : './';

  // Give every page a single, consistent primary action without duplicating
  // markup across the localized static pages.
  const siteHeader = document.querySelector('.topbar');
  if (siteHeader && !siteHeader.querySelector('.topbar-action')) {
    const action = document.createElement('a');
    action.className = 'topbar-action';
    action.href = 'https://play.google.com/store/apps/details?id=com.waloo.app';
    action.target = '_blank';
    action.rel = 'noopener';
    action.textContent = isAr ? 'حمّل التطبيق' : (isFr ? 'Télécharger l’app' : 'Get the app');
    action.setAttribute('aria-label', action.textContent);
    siteHeader.appendChild(action);
  }

  const main = document.querySelector('main');
  if (main && !main.id) main.id = 'main-content';

  // Public partner roster. Keep names in assets/partners.json so publishing a
  // consented partner does not require editing the three localized pages.
  const partnerWall = document.querySelector('[data-partner-wall]');
  if (partnerWall) {
    const empty = () => {
      const card = document.createElement('article');
      card.className = 'partner-empty reveal is-visible';
      const title = document.createElement('h3');
      title.textContent = partnerWall.dataset.emptyTitle || 'Coming soon';
      const copy = document.createElement('p');
      copy.textContent = partnerWall.dataset.emptyCopy || '';
      card.append(title, copy);
      partnerWall.replaceChildren(card);
    };
    const label = (type) => {
      if (isAr) return type === 'agent' ? 'وكيل' : 'متجر';
      if (isFr) return type === 'agent' ? 'Agent' : 'Magasin';
      return type === 'agent' ? 'Agent' : 'Store';
    };
    fetch(`${sitePrefix}assets/partners.json`, { cache: 'no-cache' })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then(({ partners }) => {
        const publicPartners = Array.isArray(partners) ? partners.filter((partner) => partner && partner.public !== false && partner.name) : [];
        if (!publicPartners.length) return empty();
        const cards = publicPartners.map((partner) => {
          const card = document.createElement('article');
          card.className = 'partner-card reveal is-visible';
          const top = document.createElement('div'); top.className = 'partner-card__top';
          const monogram = document.createElement('span'); monogram.className = 'partner-monogram'; monogram.textContent = partner.name.trim().slice(0, 1).toUpperCase();
          const kind = document.createElement('span'); kind.className = 'partner-kind'; kind.textContent = label(partner.type);
          top.append(monogram, kind);
          const name = document.createElement('h3'); name.textContent = partner.name;
          const place = document.createElement('p'); place.textContent = partner.location || (isAr ? 'الجزائر' : isFr ? 'Algérie' : 'Algeria');
          const foot = document.createElement('div'); foot.className = 'partner-card__foot'; foot.textContent = isAr ? 'شريك معتمد' : isFr ? 'Partenaire vérifié' : 'Verified partner';
          card.append(top, name, place, foot);
          return card;
        });
        partnerWall.replaceChildren(...cards);
      })
      .catch(empty);
  }


  // Language switcher is static HTML in each page header (no JS injection).
  // Auto-generate footer
  const footer = document.querySelector('.site-footer');
  if (!footer) {
    const footerEl = document.createElement('footer');
    footerEl.className = 'site-shell site-footer';

    const isRtl = document.documentElement.dir === 'rtl' || document.body.dir === 'rtl';
    const termsLabel = isRtl ? 'الشروط' : (isFr ? 'Conditions' : 'Terms');
    const privacyLabel = isRtl ? 'الخصوصية' : (isFr ? 'Confidentialité' : 'Privacy');
    const contactLabel = isRtl ? 'تواصل' : 'Contact';
    const blogLabel = isRtl ? 'المدونة' : 'Blog';
    const joinLabel = isRtl ? 'انضم' : (isFr ? 'Partenaires' : 'Join');
    const tagline = isRtl
      ? 'لا شيء يُفقد، كل شيء يتحول'
      : (isFr ? 'Rien ne se perd, tout se transforme.' : 'Nothing is lost, everything is transformed.');

    footerEl.innerHTML = `
      <div class="footer-inner">
        <div class="footer-brand"><strong>Waloo</strong><span>— ${tagline}</span></div>
        <div class="footer-links">
          <a href="${sitePrefix}blog.html">${blogLabel}</a>
          <a href="${sitePrefix}join.html">${joinLabel}</a>
          <a href="${sitePrefix}honor-wall.html">${isRtl ? 'لوحة الشرف' : (isFr ? "Mur d'honneur" : 'Honor Wall')}</a>
          <a href="${sitePrefix}terms.html">${termsLabel}</a>
          <a href="${sitePrefix}privacy.html">${privacyLabel}</a>
          <a href="${sitePrefix}contact.html">${contactLabel}</a>
        </div>
      </div>
    `;
    document.body.appendChild(footerEl);
  }

  // Back to top button
  const btt = document.createElement('button');
  btt.className = 'back-to-top';
  btt.setAttribute('aria-label', 'Back to top');
  btt.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';
  document.body.appendChild(btt);
  btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('scroll', () => {
    btt.classList.toggle('is-visible', window.scrollY > 400);
  }, { passive: true });

  // Cookie consent banner
  if (!localStorage.getItem('waloo_cookie_consent')) {
    const isRtl2 = document.documentElement.dir === 'rtl' || document.body.dir === 'rtl';
    const cookieText = isRtl2
      ? 'نستخدم ملفات تعريف الارتباط لتحسين تجربتك.'
      : (isFr ? 'Nous utilisons des cookies pour améliorer votre expérience.' : 'We use cookies to improve your experience.');
    const acceptText = isRtl2 ? 'قبول' : (isFr ? 'Accepter' : 'Accept');
    const declineText = isRtl2 ? 'رفض' : (isFr ? 'Refuser' : 'Decline');

    const banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.innerHTML = `<p>${cookieText}</p><button class="cookie-accept">${acceptText}</button><button class="cookie-decline">${declineText}</button>`;
    document.body.appendChild(banner);

    banner.querySelector('.cookie-accept').addEventListener('click', () => {
      localStorage.setItem('waloo_cookie_consent', 'accepted');
      banner.remove();
    });
    banner.querySelector('.cookie-decline').addEventListener('click', () => {
      localStorage.setItem('waloo_cookie_consent', 'declined');
      banner.remove();
    });
  }
});
