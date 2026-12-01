/* ============================================
   London Watch Klub — App Logic
   Wishlist, Auth, Search, Product Details
   ============================================ */

const LHC = (() => {
  // ─── Product Database ─────────────────────
  const PRODUCTS = [
    { id:'submariner-date', brand:'Rolex', name:'Submariner Date 41mm', desc:'Oystersteel', price:11850, category:'rolex', badge:'Bestseller', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/Instagram-post-16-600.webp?v=1.2.9' },
    { id:'daytona-steel-black', brand:'Rolex', name:'Daytona Steel Black', desc:'Oystersteel', price:23500, category:'rolex', badge:'Bestseller', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/lpj-126500ln-black-600.webp?v=1.2.9' },
    { id:'daytona-oysterflex-white-gold', brand:'Rolex', name:'Daytona Oysterflex White Gold', desc:'White gold, Oysterflex bracelet', price:34500, category:'rolex', badge:'New', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/Instagram-post-19-600.webp?v=1.2.9' },
    { id:'gmt-batman', brand:'Rolex', name:'GMT-Master II Batman', desc:'Oystersteel', price:13950, category:'rolex', badge:'New', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/Instagram-post-15-600.webp?v=1.2.9' },
    { id:'datejust-wimbledon', brand:'Rolex', name:'Datejust 41 Steel + Rose Wimbledon Dial', desc:'Steel and rose gold', price:13500, category:'rolex', badge:'', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/m126331-0016-600.webp?v=1.2.9' },
    { id:'nautilus-5711', brand:'Patek Philippe', name:'Nautilus 5711 Stainless Steel', desc:'Stainless steel', price:92500, category:'patek', badge:'Rare', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/Instagram-post-30-600.webp?v=1.2.9' },
    { id:'nautilus-5712', brand:'Patek Philippe', name:'Nautilus 5712 Steel', desc:'Steel', price:110000, category:'patek', badge:'', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/Instagram-post-26-600.webp?v=1.2.9' },
    { id:'aquanaut-steel', brand:'Patek Philippe', name:'Aquanaut Steel', desc:'Steel', price:62750, category:'patek', badge:'New', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/lpj-5167a-600.webp?v=1.2.9' },
    { id:'nautilus-5811', brand:'Patek Philippe', name:'Nautilus 5811/1G White Gold Blue', desc:'White gold', price:159500, category:'patek', badge:'Rare', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/lpj-5811-1g-600.webp?v=1.2.9' },
    { id:'royal-oak-grey', brand:'Audemars Piguet', name:'Royal Oak 41mm Grey', desc:'Stainless steel', price:31500, category:'ap', badge:'Bestseller', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/Instagram-post-33-600.webp?v=1.2.9' },
    { id:'royal-oak-chronograph-green', brand:'Audemars Piguet', name:'Royal Oak Chronograph Green', desc:'Stainless steel, green dial', price:45000, category:'ap', badge:'New', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/lpj-26240st-green-600.webp?v=1.2.9' },
    { id:'royal-oak-openworked-rose-gold', brand:'Audemars Piguet', name:'Royal Oak Openworked Rose Gold', desc:'Rose gold, openworked dial', price:155000, category:'ap', badge:'', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/Instagram-post-34-600.webp?v=1.2.9' },
    { id:'royal-oak-black', brand:'Audemars Piguet', name:'Royal Oak 41mm Black', desc:'Stainless steel', price:26500, category:'ap', badge:'', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/Instagram-post-33-600.webp?v=1.2.9' },
    { id:'royal-oak-rose-chronograph', brand:'Audemars Piguet', name:'Royal Oak Rose Gold Chronograph', desc:'Rose gold', price:63000, category:'ap', badge:'Rare', image:'https://londonprestigejewellers.com/wp-content/plugins/lpj-storefront/assets/watches/Instagram-post-35-600.webp?v=1.2.9' },
  ];

  // ─── State (localStorage-backed) ──────────
  const store = {
    get(key, fallback=[]) { try { return JSON.parse(localStorage.getItem('lhc-'+key)) || fallback; } catch { return fallback; } },
    set(key, val) { localStorage.setItem('lhc-'+key, JSON.stringify(val)); },
    remove(key) { localStorage.removeItem('lhc-'+key); }
  };

  // ─── Wishlist ─────────────────────────────
  const Wishlist = {
    items() { return store.get('wishlist', []); },
    toggle(productId) {
      let items = this.items();
      if (items.includes(productId)) {
        items = items.filter(id => id !== productId);
        Toast.show('Removed from wishlist', 'fa-heart-broken');
      } else {
        items.push(productId);
        Toast.show('Added to wishlist', 'fa-heart');
      }
      store.set('wishlist', items);
      this.updateBadge();
      this.updateIcons();
      return items;
    },
    has(productId) { return this.items().includes(productId); },
    count() { return this.items().length; },
    updateBadge() {
      const c = this.count();
      document.querySelectorAll('.wishlist-badge').forEach(b => { b.textContent = c; b.style.display = c > 0 ? 'flex' : 'none'; });
    },
    updateIcons() {
      document.querySelectorAll('.wishlist-btn').forEach(btn => {
        const id = btn.dataset.productId;
        const icon = btn.querySelector('i');
        if (this.has(id)) { icon.classList.replace('fa-regular', 'fa-solid'); icon.style.color = '#e74c3c'; }
        else { icon.classList.replace('fa-solid', 'fa-regular'); icon.style.color = ''; }
      });
    }
  };

  // ─── Auth ─────────────────────────────────
  const Auth = {
    currentUser() { return store.get('currentUser', null); },
    users() { return store.get('users', []); },
    signup(name, email, password) {
      const users = this.users();
      if (users.find(u => u.email === email.toLowerCase())) return { ok: false, msg: 'An account with this email already exists.' };
      if (password.length < 6) return { ok: false, msg: 'Password must be at least 6 characters.' };
      const user = { id: Date.now().toString(), name, email: email.toLowerCase(), password, created: new Date().toISOString() };
      users.push(user);
      store.set('users', users);
      store.set('currentUser', { id: user.id, name: user.name, email: user.email });
      this.updateUI();
      return { ok: true, user };
    },
    login(email, password) {
      const user = this.users().find(u => u.email === email.toLowerCase() && u.password === password);
      if (!user) return { ok: false, msg: 'Invalid email or password.' };
      store.set('currentUser', { id: user.id, name: user.name, email: user.email });
      this.updateUI();
      return { ok: true, user };
    },
    logout() {
      store.remove('currentUser');
      this.updateUI();
      Toast.show('Signed out successfully', 'fa-sign-out-alt');
    },
    updateUI() {
      const user = this.currentUser();
      document.querySelectorAll('.auth-user-name').forEach(el => { el.textContent = user ? user.name.split(' ')[0] : ''; });
      document.querySelectorAll('.auth-logged-in').forEach(el => { el.style.display = user ? '' : 'none'; });
      document.querySelectorAll('.auth-logged-out').forEach(el => { el.style.display = user ? 'none' : ''; });
    }
  };

  // ─── Search ───────────────────────────────
  const Search = {
    query(term) {
      term = term.toLowerCase().trim();
      if (!term) return [];
      return PRODUCTS.filter(p =>
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.desc.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term)
      );
    }
  };

  // ─── Toast Notifications ──────────────────
  const Toast = {
    show(message, icon='fa-check') {
      const existing = document.getElementById('lhc-toast');
      if (existing) existing.remove();
      const toast = document.createElement('div');
      toast.id = 'lhc-toast';
      toast.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
      document.body.appendChild(toast);
      requestAnimationFrame(() => toast.classList.add('show'));
      setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 2500);
    }
  };

  // ─── Modal System ─────────────────────────
  const Modal = {
    open(id) {
      const m = document.getElementById(id);
      if (m) { m.classList.add('active'); document.body.style.overflow = 'hidden'; }
    },
    close(id) {
      const m = document.getElementById(id);
      if (m) { m.classList.remove('active'); document.body.style.overflow = ''; }
    },
    closeAll() {
      document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
      document.body.style.overflow = '';
    }
  };

  // ─── Product Detail ───────────────────────
  function showProductDetail(productId) {
    const p = PRODUCTS.find(x => x.id === productId);
    if (!p) return;
    const inWishlist = Wishlist.has(p.id);
    const modal = document.getElementById('product-modal');
    modal.querySelector('.pm-brand').textContent = p.brand;
    modal.querySelector('.pm-name').textContent = p.name;
    modal.querySelector('.pm-price').textContent = '£' + p.price.toLocaleString();
    modal.querySelector('.pm-desc').textContent = p.desc;
    const image = modal.querySelector('.pm-product-image');
    image.src = p.image;
    image.alt = p.name;
    if (p.badge) { modal.querySelector('.pm-badge').textContent = p.badge; modal.querySelector('.pm-badge').style.display = ''; }
    else { modal.querySelector('.pm-badge').style.display = 'none'; }
    const wishBtn = modal.querySelector('.pm-wish-btn');
    const wishIcon = wishBtn.querySelector('i');
    wishIcon.className = inWishlist ? 'fas fa-heart' : 'far fa-heart';
    wishIcon.style.color = inWishlist ? '#e74c3c' : '';
    wishBtn.onclick = () => {
      Wishlist.toggle(p.id);
      const now = Wishlist.has(p.id);
      wishIcon.className = now ? 'fas fa-heart' : 'far fa-heart';
      wishIcon.style.color = now ? '#e74c3c' : '';
    };
    Modal.open('product-modal');
  }

  // ─── Build Modals & Overlays ──────────────
  function buildUI() {
    const wrap = document.createElement('div');
    wrap.id = 'lhc-app-ui';
    wrap.innerHTML = `
    <!-- Product Detail Modal -->
    <div class="modal-overlay" id="product-modal">
      <div class="modal-content modal-lg">
        <button class="modal-close" onclick="LHC.Modal.close('product-modal')">&times;</button>
        <div class="pm-layout">
          <div class="pm-image"><img class="pm-product-image" alt=""><span class="pm-badge product-badge"></span></div>
          <div class="pm-details">
            <div class="pm-brand" style="color:var(--color-accent);font-size:0.85rem;text-transform:uppercase;letter-spacing:0.1em;"></div>
            <h2 class="pm-name" style="font-family:var(--font-heading);margin:0.3rem 0;"></h2>
            <div class="pm-price" style="font-size:1.4rem;font-weight:600;color:var(--color-primary);margin-bottom:0.5rem;"></div>
            <p class="pm-desc" style="color:var(--color-text-light);margin-bottom:0.5rem;"></p>
            <div style="display:flex;gap:0.8rem;flex-wrap:wrap;">
              <a class="btn btn-primary" href="appointment.html">Book a Viewing</a>
              <button class="btn btn-outline pm-wish-btn"><i class="far fa-heart"></i> Wishlist</button>
            </div>
            <div style="margin-top:1.5rem;display:flex;gap:1.5rem;flex-wrap:wrap;font-size:0.8rem;color:var(--color-text-light);">
              <span><i class="fas fa-truck" style="color:var(--color-accent);"></i> Free insured delivery</span>
              <span><i class="fas fa-rotate-left" style="color:var(--color-accent);"></i> 30-day returns</span>
              <span><i class="fas fa-shield-halved" style="color:var(--color-accent);"></i> Authenticated</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Wishlist Drawer -->
    <div class="modal-overlay" id="wishlist-drawer">
      <div class="drawer drawer-right">
        <div class="drawer-header">
          <h3><i class="fas fa-heart"></i> Wishlist</h3>
          <button class="modal-close" onclick="LHC.Modal.close('wishlist-drawer')">&times;</button>
        </div>
        <div class="drawer-body" id="wishlist-items"></div>
      </div>
    </div>

    <!-- Auth Modal -->
    <div class="modal-overlay" id="auth-modal">
      <div class="modal-content modal-sm">
        <button class="modal-close" onclick="LHC.Modal.close('auth-modal')">&times;</button>
        <div id="auth-login-form">
          <h2 style="font-family:var(--font-heading);text-align:center;margin-bottom:0.5rem;">Welcome Back</h2>
          <p style="text-align:center;color:var(--color-text-light);font-size:0.9rem;margin-bottom:1.5rem;">Sign in to your London Watch Klub account</p>
          <div class="form-group"><label>Email</label><input type="email" id="login-email" placeholder="your@email.com"></div>
          <div class="form-group"><label>Password</label><input type="password" id="login-password" placeholder="Your password"></div>
          <p id="login-error" style="color:#e74c3c;font-size:0.85rem;display:none;margin-bottom:1rem;"></p>
          <button class="btn btn-primary" style="width:100%;" id="login-btn">Sign In</button>
          <p style="text-align:center;margin-top:1rem;font-size:0.9rem;color:var(--color-text-light);">Don't have an account? <a href="#" id="show-signup" style="color:var(--color-accent);">Create one</a></p>
        </div>
        <div id="auth-signup-form" style="display:none;">
          <h2 style="font-family:var(--font-heading);text-align:center;margin-bottom:0.5rem;">Join the Club</h2>
          <p style="text-align:center;color:var(--color-text-light);font-size:0.9rem;margin-bottom:1.5rem;">Create your London Watch Klub account</p>
          <div class="form-group"><label>Full Name</label><input type="text" id="signup-name" placeholder="Your full name"></div>
          <div class="form-group"><label>Email</label><input type="email" id="signup-email" placeholder="your@email.com"></div>
          <div class="form-group"><label>Password</label><input type="password" id="signup-password" placeholder="Min. 6 characters"></div>
          <p id="signup-error" style="color:#e74c3c;font-size:0.85rem;display:none;margin-bottom:1rem;"></p>
          <button class="btn btn-primary" style="width:100%;" id="signup-btn">Create Account</button>
          <p style="text-align:center;margin-top:1rem;font-size:0.9rem;color:var(--color-text-light);">Already have an account? <a href="#" id="show-login" style="color:var(--color-accent);">Sign in</a></p>
        </div>
        <div id="auth-account" style="display:none;">
          <h2 style="font-family:var(--font-heading);text-align:center;margin-bottom:0.5rem;">My Account</h2>
          <div style="text-align:center;margin:1.5rem 0;">
            <div style="width:70px;height:70px;border-radius:50%;background:var(--color-off-white);display:inline-flex;align-items:center;justify-content:center;font-size:1.8rem;color:var(--color-accent);margin-bottom:1rem;"><i class="fas fa-user"></i></div>
            <h3 class="auth-user-name" style="font-family:var(--font-heading);"></h3>
            <p class="auth-user-email" style="color:var(--color-text-light);font-size:0.9rem;"></p>
          </div>
          <div style="border-top:1px solid #eee;padding-top:1rem;font-size:0.9rem;">
            <div style="padding:0.6rem 0;display:flex;justify-content:space-between;"><span>Wishlist items</span><strong class="account-wish-count">0</strong></div>
            <div style="padding:0.6rem 0;display:flex;justify-content:space-between;"><span>Member since</span><strong class="account-since"></strong></div>
          </div>
          <button class="btn btn-outline" style="width:100%;margin-top:1.5rem;" id="logout-btn"><i class="fas fa-sign-out-alt"></i> Sign Out</button>
        </div>
      </div>
    </div>

    <!-- Search Overlay -->
    <div class="modal-overlay" id="search-overlay">
      <div class="search-panel">
        <div class="search-bar">
          <i class="fas fa-search"></i>
          <input type="text" id="search-input" placeholder="Search watches, brands, categories…" autocomplete="off">
          <button onclick="LHC.Modal.close('search-overlay')" style="background:none;border:none;font-size:1.5rem;cursor:pointer;color:var(--color-text-light);">&times;</button>
        </div>
        <div id="search-results"></div>
      </div>
    </div>`;
    document.body.appendChild(wrap);
  }

  // ─── Render Wishlist Drawer ───────────────
  function renderWishlist() {
    const items = Wishlist.items();
    const container = document.getElementById('wishlist-items');
    if (!container) return;
    if (items.length === 0) {
      container.innerHTML = '<div style="text-align:center;padding:3rem 1rem;color:var(--color-text-light);"><i class="fas fa-heart" style="font-size:3rem;opacity:0.2;margin-bottom:1rem;display:block;"></i><p>Your wishlist is empty</p><a href="collections.html" class="btn btn-sm btn-primary" style="margin-top:1rem;">Browse Collections</a></div>';
      return;
    }
    container.innerHTML = items.map(id => {
      const p = PRODUCTS.find(x => x.id === id);
      if (!p) return '';
      return `<div class="wishlist-item">
        <div class="product-thumbnail"><img src="${p.image}" alt="${p.name}" loading="lazy"></div>
        <div class="wishlist-item-info">
          <div style="font-size:0.75rem;color:var(--color-accent);text-transform:uppercase;letter-spacing:0.05em;">${p.brand}</div>
          <div style="font-weight:600;margin:0.2rem 0;">${p.name}</div>
          <div style="font-size:0.85rem;color:var(--color-text-light);">£${p.price.toLocaleString()}</div>
        </div>
        <button class="wishlist-item-remove" onclick="LHC.Wishlist.toggle('${p.id}');LHC.renderWishlist();"><i class="fas fa-trash-alt"></i></button>
      </div>`;
    }).join('');
  }

  // ─── Render Search ────────────────────────
  function renderSearch(term) {
    const results = Search.query(term);
    const container = document.getElementById('search-results');
    if (!container) return;
    if (!term.trim()) { container.innerHTML = '<p style="text-align:center;padding:2rem;color:var(--color-text-light);">Start typing to search our collection…</p>'; return; }
    if (results.length === 0) { container.innerHTML = `<p style="text-align:center;padding:2rem;color:var(--color-text-light);">No results for "<strong>${term}</strong>". Try another term.</p>`; return; }
    container.innerHTML = `<p style="padding:0 0 0.8rem;font-size:0.85rem;color:var(--color-text-light);">${results.length} result${results.length>1?'s':''} for "<strong>${term}</strong>"</p>` +
      results.map(p => `<a href="#" class="search-result-item" data-product-id="${p.id}">
        <div class="product-thumbnail" style="width:50px;height:50px;"><img src="${p.image}" alt="${p.name}" loading="lazy"></div>
        <div><div style="font-size:0.75rem;color:var(--color-accent);text-transform:uppercase;">${p.brand}</div><div style="font-weight:600;">${p.name}</div><div style="font-size:0.85rem;color:var(--color-text-light);">£${p.price.toLocaleString()}</div></div>
      </a>`).join('');
    container.querySelectorAll('.search-result-item').forEach(a => {
      a.addEventListener('click', e => { e.preventDefault(); Modal.close('search-overlay'); showProductDetail(a.dataset.productId); });
    });
  }

  // ─── Render Auth Modal ────────────────────
  function renderAuthModal() {
    const user = Auth.currentUser();
    document.getElementById('auth-login-form').style.display = user ? 'none' : '';
    document.getElementById('auth-signup-form').style.display = 'none';
    const account = document.getElementById('auth-account');
    if (user) {
      account.style.display = '';
      document.getElementById('auth-login-form').style.display = 'none';
      account.querySelector('.auth-user-name').textContent = user.name;
      account.querySelector('.auth-user-email').textContent = user.email;
      account.querySelector('.account-wish-count').textContent = Wishlist.count();
      const u = Auth.users().find(x => x.id === user.id);
      account.querySelector('.account-since').textContent = u ? new Date(u.created).toLocaleDateString('en-GB', { month:'long', year:'numeric' }) : '';
    } else {
      account.style.display = 'none';
    }
  }

  // ─── Add Data Attributes to Product Cards ─
  function enhanceProductCards() {
    document.querySelectorAll('.product-card').forEach(card => {
      const nameEl = card.querySelector('.product-name');
      if (!nameEl) return;
      const name = nameEl.textContent.trim();
      const product = PRODUCTS.find(p => p.name === name);
      if (!product) return;

      card.dataset.productId = product.id;
      card.href = '#';
      card.addEventListener('click', e => { e.preventDefault(); showProductDetail(product.id); });

      // Add wishlist button to card
      if (!card.querySelector('.wishlist-btn')) {
        const wishBtn = document.createElement('button');
        wishBtn.className = 'wishlist-btn card-wish-btn';
        wishBtn.dataset.productId = product.id;
        const inWish = Wishlist.has(product.id);
        wishBtn.innerHTML = `<i class="${inWish ? 'fa-solid' : 'fa-regular'} fa-heart" style="${inWish ? 'color:#e74c3c;' : ''}"></i>`;
        wishBtn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); Wishlist.toggle(product.id); });
        card.style.position = 'relative';
        card.appendChild(wishBtn);
      }

      const overlay = card.querySelector('.product-overlay');
      if (overlay) {
        overlay.innerHTML = `<span class="btn btn-sm btn-primary" onclick="event.preventDefault();event.stopPropagation();LHC.showProductDetail('${product.id}');">View Details</span>`;
      }
    });
  }

  // ─── Add Badges to Header Icons ───────────
  function enhanceHeader() {
    document.querySelectorAll('.header-actions').forEach(actions => {
      // Search
      const searchLink = actions.querySelector('a[title="Search"]');
      if (searchLink) {
        searchLink.addEventListener('click', e => { e.preventDefault(); Modal.open('search-overlay'); setTimeout(() => document.getElementById('search-input')?.focus(), 100); });
      }
      // Account
      const accountLink = actions.querySelector('a[title="Account"]');
      if (accountLink) {
        accountLink.addEventListener('click', e => { e.preventDefault(); renderAuthModal(); Modal.open('auth-modal'); });
      }
      // Wishlist
      const wishLink = actions.querySelector('a[title="Wishlist"]');
      if (wishLink) {
        wishLink.style.position = 'relative';
        wishLink.innerHTML += '<span class="wishlist-badge header-badge">0</span>';
        wishLink.addEventListener('click', e => { e.preventDefault(); renderWishlist(); Modal.open('wishlist-drawer'); });
      }
    });
  }

  function filterByCollection(brand, collection, button) {
    const section = document.getElementById(brand);
    if (!section) return;

    const selected = collection.toLowerCase();
    section.querySelectorAll('.product-card[data-collection]').forEach(card => {
      const category = card.dataset.collection.toLowerCase();
      card.style.display = selected === 'all' || category.includes(selected) ? '' : 'none';
    });

    if (button) {
      button.parentElement.querySelectorAll('.collection-filter-btn').forEach(filterButton => {
        filterButton.classList.remove('btn-primary');
        filterButton.classList.add('btn-outline');
      });
      button.classList.remove('btn-outline');
      button.classList.add('btn-primary');
    }
  }

  // ─── Bind Events ──────────────────────────
  function bindEvents() {
    // Close modals on overlay click
    document.querySelectorAll('.modal-overlay').forEach(m => {
      m.addEventListener('click', e => { if (e.target === m) Modal.closeAll(); });
    });
    // ESC key
    document.addEventListener('keydown', e => { if (e.key === 'Escape') Modal.closeAll(); });

    // Search input
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      let debounce;
      searchInput.addEventListener('input', () => { clearTimeout(debounce); debounce = setTimeout(() => renderSearch(searchInput.value), 200); });
    }

    // Auth forms
    document.getElementById('show-signup')?.addEventListener('click', e => { e.preventDefault(); document.getElementById('auth-login-form').style.display='none'; document.getElementById('auth-signup-form').style.display=''; });
    document.getElementById('show-login')?.addEventListener('click', e => { e.preventDefault(); document.getElementById('auth-signup-form').style.display='none'; document.getElementById('auth-login-form').style.display=''; });
    document.getElementById('login-btn')?.addEventListener('click', () => {
      const email = document.getElementById('login-email').value;
      const pw = document.getElementById('login-password').value;
      const result = Auth.login(email, pw);
      if (result.ok) { Toast.show(`Welcome back, ${result.user.name.split(' ')[0]}!`, 'fa-user-check'); renderAuthModal(); }
      else { const err = document.getElementById('login-error'); err.textContent = result.msg; err.style.display = ''; }
    });
    document.getElementById('signup-btn')?.addEventListener('click', () => {
      const name = document.getElementById('signup-name').value;
      const email = document.getElementById('signup-email').value;
      const pw = document.getElementById('signup-password').value;
      if (!name.trim()) { const err = document.getElementById('signup-error'); err.textContent = 'Please enter your name.'; err.style.display = ''; return; }
      const result = Auth.signup(name, email, pw);
      if (result.ok) { Toast.show(`Welcome, ${name.split(' ')[0]}!`, 'fa-user-check'); renderAuthModal(); }
      else { const err = document.getElementById('signup-error'); err.textContent = result.msg; err.style.display = ''; }
    });
    document.getElementById('logout-btn')?.addEventListener('click', () => { Auth.logout(); Modal.close('auth-modal'); });

    // Collection filter buttons
    document.querySelectorAll('.filter-btn, section[style*="padding:1.5rem"] .btn-sm').forEach(btn => {
      btn.addEventListener('click', () => {
        const category = btn.textContent.trim().toLowerCase();
        btn.closest('div').querySelectorAll('.btn-sm').forEach(b => { b.classList.remove('btn-primary'); b.classList.add('btn-outline'); });
        btn.classList.remove('btn-outline'); btn.classList.add('btn-primary');
        document.querySelectorAll('.product-card[data-product-id]').forEach(card => {
          const id = card.dataset.productId;
          const product = PRODUCTS.find(p => p.id === id);
          if (!product) return;
          if (category === 'all' || product.category.includes(category) || product.badge?.toLowerCase().includes(category)) {
            card.style.display = '';
          } else { card.style.display = 'none'; }
        });
      });
    });
  }

  // ─── Init ─────────────────────────────────
  function init() {
    buildUI();
    enhanceHeader();
    enhanceProductCards();
    bindEvents();
    Wishlist.updateBadge();
    Wishlist.updateIcons();
    Auth.updateUI();
  }

  document.addEventListener('DOMContentLoaded', init);

  // Public API
  return { Wishlist, Auth, Search, Modal, Toast, PRODUCTS, showProductDetail, renderWishlist, filterByCollection };
})();
