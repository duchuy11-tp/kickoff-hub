/**
 * KICKOFF HUB — Global JavaScript
 * Handles: Cart badge, Login state, Header/Footer injection, Scroll reveal
 */

/* ==========================================================================
   CONSTANTS
   ========================================================================== */
const CART_KEY  = 'kickoff_cart';
const USER_KEY  = 'kickoff_user';

/* ==========================================================================
   HEADER & FOOTER INJECTION
   Loads shared header.html and footer.html into placeholder divs.
   Uses fetch() instead of jQuery .load() for better CORS compatibility.
   ========================================================================== */
function loadComponent(id, file) {
  const el = document.getElementById(id);
  if (!el) return;

  const cacheBuster = `?v=${new Date().getTime()}`;
  fetch(file + cacheBuster)
    .then(res => {
      if (!res.ok) throw new Error(`Failed to load ${file}`);
      return res.text();
    })
    .then(html => {
      el.innerHTML = html;

      // Run post-load callbacks
      const basePath = getSharedPath().replace('Shared/', ''); // returns '' or '../'
      
      // Fix relative paths dynamically for header and footer links
      const contentEl = document.getElementById(id);
      contentEl.querySelectorAll('a[href], img[src]').forEach(el => {
          const href = el.getAttribute('href');
          if (href && !href.startsWith('http') && !href.startsWith('#') && !href.startsWith('mailto:')) {
              el.setAttribute('href', basePath + href);
          }
          const src = el.getAttribute('src');
          if (src && !src.startsWith('http') && !src.startsWith('data:')) {
              el.setAttribute('src', basePath + src);
          }
      });

      if (id === 'header-placeholder') {
        initHeader();
        updateCartBadge();
        checkLoginState();
        highlightActiveNav();
      }
      if (id === 'footer-placeholder') {
        initFooterYear();
      }
    })
    .catch(err => {
      console.warn('[KickoffHub]', err.message);
      // Graceful fallback: leave placeholder empty
    });
}

/* ==========================================================================
   AUTO-DETECT PATH DEPTH
   Figures out how many levels deep the current file is relative to Project/
   so it can resolve ../Shared/ correctly.
   ========================================================================== */
function getSharedPath() {
  const scripts = document.getElementsByTagName('script');
  for (let i = 0; i < scripts.length; i++) {
    const src = scripts[i].getAttribute('src');
    if (src && src.includes('Shared/global.js')) {
      // Remove anything after and including 'global.js'
      const basePath = src.split('global.js')[0];
      return basePath;
    }
  }
  return '../Shared/';
}

/* ==========================================================================
   CART BADGE UPDATE
   Reads LocalStorage and updates the header cart badge count.
   ========================================================================== */
function updateCartBadge() {
  const cart = getCart();
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const badges = document.querySelectorAll('.cart-badge');

  badges.forEach(badge => {
    if (totalItems > 0) {
      badge.textContent = totalItems > 99 ? '99+' : totalItems;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  });
}

/* ==========================================================================
   LOGIN STATE CHECK
   Updates the user icon/text in the header based on LocalStorage.
   ========================================================================== */
function checkLoginState() {
  const user = getUser();
  const userBtns = document.querySelectorAll('.nav-user-btn');

  userBtns.forEach(btn => {
    if (user) {
      btn.title = `Xin chào, ${user.name}`;
      btn.setAttribute('data-logged-in', 'true');
    } else {
      btn.title = 'Đăng nhập';
      btn.removeAttribute('data-logged-in');
    }
  });
}

/* ==========================================================================
   HIGHLIGHT ACTIVE NAV LINK
   Adds 'active' class to the nav link that matches the current page.
   ========================================================================== */
function highlightActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-links a, .mobile-menu-overlay a');

  navLinks.forEach(link => {
    const href = link.getAttribute('href') || '';
    const linkPage = href.split('/').pop();
    if (linkPage === currentPage) {
      link.classList.add('active');
    }
  });
}

/* ==========================================================================
   HEADER INTERACTIVITY
   Mobile hamburger toggle, scroll shrink effect.
   ========================================================================== */
function initHeader() {
  const hamburger = document.getElementById('nav-hamburger');
  const mobileOverlay = document.getElementById('mobile-menu-overlay');

  if (hamburger && mobileOverlay) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileOverlay.classList.toggle('open');
      document.body.style.overflow = mobileOverlay.classList.contains('open') ? 'hidden' : '';
    });

    // Close overlay when any link is clicked
    mobileOverlay.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileOverlay.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }
}

/* ==========================================================================
   FOOTER YEAR
   ========================================================================== */
function initFooterYear() {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ==========================================================================
   SCROLL REVEAL — IntersectionObserver
   Never use scroll event listener for this (causes reflows on mobile).
   ========================================================================== */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          // Unobserve after reveal to save resources
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  elements.forEach(el => observer.observe(el));
}

/* ==========================================================================
   LOCAL STORAGE HELPERS
   ========================================================================== */
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) || null;
  } catch {
    return null;
  }
}

/* ==========================================================================
   CART FUNCTIONS (used by Shop module)
   ========================================================================== */
function addToCart(item) {
  // item: { id, name, price, img, category }
  const cart = getCart();
  const existing = cart.find(i => i.id === item.id);

  if (existing) {
    existing.qty += (item.qty || 1);
  } else {
    cart.push({ ...item, qty: item.qty || 1 });
  }

  saveCart(cart);
  showToast(`Đã thêm "${item.name}" vào giỏ hàng!`);
}

function removeFromCart(id) {
  const cart = getCart().filter(i => i.id != id);
  saveCart(cart);
}

function updateCartQty(id, change) {
  const cart = getCart();
  // Dùng == để so sánh lỏng (loose equality) phòng trường hợp id bị lưu thành number/string khác nhau
  const item = cart.find(i => i.id == id);
  if (!item) return;

  item.qty += change;
  if (item.qty <= 0) {
    const filtered = cart.filter(i => i.id != id);
    saveCart(filtered);
  } else {
    saveCart(cart);
  }
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartBadge();
}

/* ==========================================================================
   TOAST NOTIFICATION
   ========================================================================== */
function showToast(message, type = 'success') {
  // Remove existing toast
  const existing = document.getElementById('kickoff-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'kickoff-toast';
  toast.innerHTML = `
    <span>${type === 'success' ? '⚡' : '⚠️'}</span>
    <span>${message}</span>
  `;

  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '32px',
    right: '32px',
    zIndex: '9999',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '14px 22px',
    borderRadius: '12px',
    background: type === 'success' ? 'rgba(250, 204, 21, 0.15)' : 'rgba(239, 68, 68, 0.15)',
    border: `1px solid ${type === 'success' ? 'rgba(250,204,21,0.4)' : 'rgba(239,68,68,0.4)'}`,
    backdropFilter: 'blur(16px)',
    color: type === 'success' ? '#facc15' : '#f87171',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontSize: '0.875rem',
    fontWeight: '600',
    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    transform: 'translateY(20px)',
    opacity: '0',
    transition: 'transform 400ms cubic-bezier(0.16, 1, 0.3, 1), opacity 400ms ease',
  });

  document.body.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    });
  });

  // Animate out and remove
  setTimeout(() => {
    toast.style.transform = 'translateY(20px)';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

/* ==========================================================================
   FORMAT PRICE — Vietnamese format
   ========================================================================== */
function formatPrice(number) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(number);
}


/* ==========================================================================
   THEME TOGGLE
   ========================================================================== */
function initTheme() {
  const savedTheme = localStorage.getItem('kickoff_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  // jQuery toggle button listener (can be added anywhere)
  $(document).on('click', '.theme-toggle-btn', function() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('kickoff_theme', next);
  });
}

/* ==========================================================================
   NAVBAR SCROLL LOGIC
   ========================================================================== */
function initNavbarScroll() {
  $(window).on('scroll', function() {
    if ($(this).scrollTop() > 50) {
      $('#site-header').addClass('navbar-scrolled');
    } else {
      $('#site-header').removeClass('navbar-scrolled');
    }
  });
}

/* ==========================================================================
   CUSTOM CURSOR LOGIC
   ========================================================================== */
function initCustomCursor() {
  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  document.body.appendChild(dot);
  document.body.appendChild(ring);

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  $(document).on('mousemove', function(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
  });

  function renderRing() {
    ringX += (mouseX - ringX) * 0.1; // Delay interpolation 0.1s
    ringY += (mouseY - ringY) * 0.1;
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';
    requestAnimationFrame(renderRing);
  }
  requestAnimationFrame(renderRing);

  // Hover target scale
  $(document).on('mouseenter', '.hover-target, a, button, .btn-gold, .story-col', function() {
    $(ring).addClass('hover');
  }).on('mouseleave', '.hover-target, a, button, .btn-gold, .story-col', function() {
    $(ring).removeClass('hover');
  });
}

/* ==========================================================================
   TACTICAL CANVAS
   ========================================================================== */
function initTacticalCanvas() {
  /* Ngăn khởi tạo 2 lần nếu hàm bị gọi lại */
  if (document.getElementById('tactical-canvas')) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'tactical-canvas';

  /* Gán INLINE style cứng — không phụ thuộc CSS ngoài, không bị đè */
  canvas.style.cssText = [
    'position: fixed',
    'top: 0',
    'left: 0',
    'width: 100vw',
    'height: 100vh',
    'z-index: -1',       /* Nằm dưới MỌI thứ */
    'pointer-events: none',
    'display: block',
  ].join('; ');

  /* Chèn canvas là phần tử ĐẦU TIÊN của body — đảm bảo z-order */
  document.body.insertBefore(canvas, document.body.firstChild);

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  let mouse = { x: -9999, y: -9999 };

  function resize() {
    width  = canvas.width  = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  $(document).on('mousemove', function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * width;
      this.y  = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = (Math.random() - 0.5) * 0.5;
    }
    update() {
      /* Lực đẩy chuột */
      const dx   = mouse.x - this.x;
      const dy   = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0 && dist < 100) {
        const force = (100 - dist) / 100;
        this.x -= (dx / dist) * force * 2;
        this.y -= (dy / dist) * force * 2;
      }
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > width)  this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.20)';
      ctx.fill();
    }
  }

  for (let i = 0; i < 60; i++) particles.push(new Particle());

  function animate() {
    /* Vẽ nền tối trước — thay thế background-color của body */
    ctx.fillStyle = '#0a0e1a';
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();

      /* Đường nối giữa các hạt gần nhau */
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(255,255,255,${0.13 - (dist / 120) * 0.05})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      /* Đường vàng Gold hướng về tâm chuột */
      const mDx   = particles[i].x - mouse.x;
      const mDy   = particles[i].y - mouse.y;
      const mDist = Math.sqrt(mDx * mDx + mDy * mDy);
      if (mDist < 180) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(250,204,21,${0.28 - (mDist / 180) * 0.28})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   INIT ON DOM READY
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const sharedPath = getSharedPath();

  loadComponent('header-placeholder', sharedPath + 'header.html');
  loadComponent('footer-placeholder', sharedPath + 'footer.html');


  initScrollReveal();
  initTheme();
  initNavbarScroll();
  initCustomCursor();
  initTacticalCanvas();
});
