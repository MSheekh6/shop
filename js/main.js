document.addEventListener('DOMContentLoaded', () => {
  // FAQ Accordion
  window.toggleFaq = function(button) {
    const faqItem = button.parentElement;
    const isActive = faqItem.classList.contains('active');
    document.querySelectorAll('.faq-item').forEach(item => item.classList.remove('active'));
    if (!isActive) faqItem.classList.add('active');
  };

  // Mobile Navigation
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navMain = document.querySelector('.nav-main');
  if (mobileToggle && navMain) {
    mobileToggle.addEventListener('click', () => {
      navMain.classList.toggle('nav-open');
      const icon = mobileToggle.querySelector('i');
      if (navMain.classList.contains('nav-open')) {
        icon.classList.replace('fa-bars', 'fa-times');
        Object.assign(navMain.style, { display:'flex', flexDirection:'column', position:'absolute', top:'100%', left:'0', right:'0', background:'#fff', boxShadow:'0 4px 20px rgba(0,0,0,0.12)', padding:'1rem 0', zIndex:'999' });
      } else {
        icon.classList.replace('fa-times', 'fa-bars');
        navMain.removeAttribute('style');
      }
    });
  }

  // Sticky Header
  const header = document.querySelector('.header');
  if (header) window.addEventListener('scroll', () => { header.style.boxShadow = window.scrollY > 10 ? '0 4px 20px rgba(0,0,0,0.12)' : '0 2px 8px rgba(0,0,0,0.08)'; });

  // Smooth Scroll
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function(e) {
      const id = this.getAttribute('href'); if (id === '#') return;
      const el = document.querySelector(id);
      if (el) { e.preventDefault(); window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - (header?.offsetHeight||0) - 20, behavior: 'smooth' }); }
    });
  });

  // Animate on Scroll
  const els = document.querySelectorAll('.product-card,.feature-card,.testimonial-card,.store-card,.content-card,.category-card,.timeline-item');
  if ('IntersectionObserver' in window && els.length) {
    const obs = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.style.opacity='1'; e.target.style.transform='translateY(0)'; obs.unobserve(e.target); } }), { threshold:0.1, rootMargin:'0px 0px -50px 0px' });
    els.forEach(el => { el.style.opacity='0'; el.style.transform='translateY(20px)'; el.style.transition='opacity 0.6s ease, transform 0.6s ease'; obs.observe(el); });
  }

  // Cookie Banner
  if (!localStorage.getItem('lhc-cookies-accepted')) {
    const b = document.createElement('div'); b.id = 'cookie-banner';
    b.innerHTML = `<div style="position:fixed;bottom:0;left:0;right:0;background:#1a1a2e;color:rgba(255,255,255,0.8);padding:1.2rem 2rem;display:flex;justify-content:space-between;align-items:center;gap:1.5rem;z-index:10000;font-size:0.85rem;flex-wrap:wrap;box-shadow:0 -4px 20px rgba(0,0,0,0.2);">
      <p style="margin:0;flex:1;min-width:200px;">By clicking 'Accept all cookies', you agree to the storing of cookies on your device. <a href="cookies.html" style="color:#c9a84c;text-decoration:underline;">More information</a></p>
      <div style="display:flex;gap:0.8rem;flex-shrink:0;">
        <button onclick="document.getElementById('cookie-banner').remove();" style="padding:8px 20px;background:transparent;color:rgba(255,255,255,0.6);border:1px solid rgba(255,255,255,0.2);cursor:pointer;font-size:0.8rem;border-radius:2px;font-family:inherit;">Manage</button>
        <button onclick="localStorage.setItem('lhc-cookies-accepted','true');document.getElementById('cookie-banner').remove();" style="padding:8px 20px;background:#c9a84c;color:#1a1a2e;border:none;cursor:pointer;font-size:0.8rem;font-weight:600;border-radius:2px;font-family:inherit;">Accept All</button>
      </div></div>`;
    document.body.appendChild(b);
  }

  // FAQ Tab Filter
  window.showFaqTab = function(tab) {
    document.querySelectorAll('[onclick^="showFaqTab"]').forEach(btn => { btn.classList.remove('btn-primary'); btn.classList.add('btn-outline'); });
    event.target.classList.replace('btn-outline', 'btn-primary');
  };

  // Min date for appointments
  const d = document.getElementById('appointmentDate');
  if (d) { const t = new Date(); t.setDate(t.getDate()+1); d.min = t.toISOString().split('T')[0]; }

  console.log('%c⏱ London Watch Klub %c— Fine Timepieces','color:#c9a84c;font-size:18px;font-weight:bold;font-family:Georgia,serif;','color:#6b6b6b;font-size:12px;');
});
