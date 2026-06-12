/**
 * SHOP2.JS — KICKOFF HUB Shop (Clean Rewrite)
 * - Canvas nền chiến thuật (tự vẽ nền tối)
 * - Filter danh mục + Sort
 * - Thêm vào giỏ hàng (LocalStorage)
 * - Nút Mua Nhanh
 * - Scroll reveal card
 */

/* ==========================================================================
   CANVAS NỀN CHIẾN THUẬT
   - z-index: 0 (set trong CSS)
   - Tự vẽ nền tối #08091a trước mỗi frame
   - 60 hạt trắng di chuyển + đường vàng về tâm chuột
   ========================================================================== */
(function initCanvas() {
  const canvas = document.getElementById('tactical-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles;
  const mouse = { x: -9999, y: -9999 };

  /* Resize canvas khớp màn hình */
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  /* Theo dõi chuột */
  document.addEventListener('mousemove', function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  /* Tạo hạt */
  function makeParticles() {
    particles = [];
    for (let i = 0; i < 60; i++) {
      particles.push({
        x:  Math.random() * W,
        y:  Math.random() * H,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
      });
    }
  }
  makeParticles();
  window.addEventListener('resize', makeParticles);

  /* Vòng lặp vẽ */
  function draw() {
    /* ---- VẼ NỀN TỐI TRƯỚC ---- */
    ctx.fillStyle = '#08091a';
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      /* Cập nhật vị trí */
      const dx   = mouse.x - p.x;
      const dy   = mouse.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0 && dist < 100) {
        const f = (100 - dist) / 100;
        p.x -= (dx / dist) * f * 2.2;
        p.y -= (dy / dist) * f * 2.2;
      }
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      /* Vẽ hạt */
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fill();

      /* Đường nối giữa các hạt gần nhau */
      for (let j = i + 1; j < particles.length; j++) {
        const q  = particles[j];
        const dd = Math.hypot(p.x - q.x, p.y - q.y);
        if (dd < 120) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(255,255,255,${0.12 - dd / 1200})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      /* Đường vàng GOLD hướng về tâm chuột */
      const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (md < 180) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(250,204,21,${0.28 - (md / 180) * 0.28})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    requestAnimationFrame(draw);
  }

  draw();
})();

/* ==========================================================================
   SCROLL REVEAL CHO CARD (stagger lần lượt)
   ========================================================================== */
(function initReveal() {
  const cards = document.querySelectorAll('.sh-card');
  const obs = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  cards.forEach(function (card, i) {
    card.style.transitionDelay = (i * 0.07) + 's';
    obs.observe(card);
  });
})();

/* ==========================================================================
   JQUERY — chạy sau khi DOM sẵn sàng
   ========================================================================== */
$(document).ready(function () {

  /* -----------------------------------------------------------------------
     HELPER: Lấy giỏ hàng từ LocalStorage
     ----------------------------------------------------------------------- */
  function getCart() {
    try { return JSON.parse(localStorage.getItem('kickoff_cart') || '[]'); }
    catch (e) { return []; }
  }

  function saveCart(cart) {
    localStorage.setItem('kickoff_cart', JSON.stringify(cart));
  }

  /* -----------------------------------------------------------------------
     HELPER: Cập nhật badge số lượng trên header
     ----------------------------------------------------------------------- */
  function updateCartBadge() {
    const total = getCart().reduce(function (s, i) { return s + (i.qty || 1); }, 0);
    $('.cart-badge, #cart-count, .cart-count').text(total > 0 ? total : '');
  }

  /* -----------------------------------------------------------------------
     THÊM VÀO GIỎ (dùng chung cho cả 2 loại nút)
     ----------------------------------------------------------------------- */
  function addItem(data) {
    const cart  = getCart();
    const exist = cart.find(function (x) { return x.id === data.id; });
    if (exist) {
      exist.qty = (exist.qty || 1) + 1;
    } else {
      cart.push({
        id:       data.id,
        name:     data.name,
        price:    parseInt(data.price, 10),
        img:      data.img,
        category: data.category,
        qty:      1,
      });
    }
    saveCart(cart);
    updateCartBadge();

    /* Toast thông báo */
    showToast('✅ Đã thêm vào giỏ hàng!');
  }

  /* -----------------------------------------------------------------------
     TOAST
     ----------------------------------------------------------------------- */
  function showToast(msg) {
    const $t = $('<div class="sh-toast"></div>').text(msg);
    $('body').append($t);
    setTimeout(function () { $t.addClass('sh-toast--show'); }, 10);
    setTimeout(function () { $t.removeClass('sh-toast--show'); }, 2200);
    setTimeout(function () { $t.remove(); }, 2700);
  }

  /* Inject toast CSS nếu chưa có */
  if (!$('#sh-toast-style').length) {
    $('<style id="sh-toast-style">')
      .text(
        '.sh-toast{' +
          'position:fixed;bottom:28px;right:28px;z-index:9999;' +
          'background:#facc15;color:#08091a;font-weight:700;font-size:0.85rem;' +
          'padding:12px 22px;border-radius:9999px;' +
          'box-shadow:0 8px 24px rgba(0,0,0,0.4);' +
          'opacity:0;transform:translateY(14px);' +
          'transition:all 0.32s cubic-bezier(0.16,1,0.3,1);' +
        '}' +
        '.sh-toast--show{opacity:1;transform:translateY(0);}'
      )
      .appendTo('head');
  }

  /* -----------------------------------------------------------------------
     NÚT "+ Giỏ" (sh-card__cart)
     ----------------------------------------------------------------------- */
  $(document).on('click', '.sh-card__cart', function (e) {
    e.preventDefault();
    e.stopPropagation();
    const $btn  = $(this);
    const $card = $btn.closest('.sh-card');
    const data  = {
      id:       $btn.data('id'),
      name:     $btn.data('name'),
      price:    $btn.data('price'),
      img:      $btn.data('img') || $card.find('.sh-card__img').attr('src') || '',
      category: $btn.data('category'),
    };
    addItem(data);
    $btn.text('✓ Đã thêm!').prop('disabled', true);
    setTimeout(function () { $btn.text('+ Giỏ').prop('disabled', false); }, 2000);
  });

  /* -----------------------------------------------------------------------
     NÚT "⚡ Mua Nhanh" (sh-card__quick)
     ----------------------------------------------------------------------- */
  $(document).on('click', '.sh-card__quick', function (e) {
    e.preventDefault();
    e.stopPropagation();
    const $btn  = $(this);
    const $card = $btn.closest('.sh-card');
    const data  = {
      id:       $btn.data('id'),
      name:     $btn.data('name'),
      price:    $btn.data('price'),
      img:      $btn.data('img') || $card.find('.sh-card__img').attr('src') || '',
      category: $btn.data('category'),
    };
    addItem(data);
    $btn.text('✅ Đã thêm!');
    setTimeout(function () { $btn.text('⚡ Mua Nhanh'); }, 1400);
  });

  /* -----------------------------------------------------------------------
     FILTER DANH MỤC & TÌM KIẾM
     ----------------------------------------------------------------------- */
  let currentFilter = 'all';
  let searchTerm = '';

  function applyFilter() {
    let visible = 0;
    const term = searchTerm.toLowerCase().trim();

    $('.sh-card').each(function () {
      const cat = $(this).data('category') || '';
      const name = ($(this).data('name') || '').toLowerCase();
      
      const matchesCat = currentFilter === 'all' || cat === currentFilter;
      const matchesSearch = term === '' || name.includes(term);

      if (matchesCat && matchesSearch) {
        $(this).removeClass('hidden').css('display', '');
        visible++;
      } else {
        $(this).addClass('hidden');
      }
    });
    $('#shopVisibleCount').text(visible);
    if (visible === 0) {
      $('#shopNoResults').fadeIn(260);
    } else {
      $('#shopNoResults').hide();
    }
  }

  $('.sh-pill').on('click', function () {
    $('.sh-pill').removeClass('active');
    $(this).addClass('active');
    currentFilter = $(this).data('filter');
    applyFilter();
  });

  $('#shopSearch').on('input', function () {
    searchTerm = $(this).val();
    applyFilter();
  });

  $('#shopClearFilters').on('click', function () {
    currentFilter = 'all';
    searchTerm = '';
    $('#shopSearch').val('');
    $('.sh-pill').removeClass('active');
    $('#shop-filter-all').addClass('active');
    applyFilter();
  });

  applyFilter();

  /* -----------------------------------------------------------------------
     SORT
     ----------------------------------------------------------------------- */
  $('#shopSort').on('change', function () {
    const val    = $(this).val();
    const $grid  = $('#productsGrid');
    const $cards = $grid.find('.sh-card').toArray();

    $cards.sort(function (a, b) {
      const pa = parseFloat($(a).data('price')) || 0;
      const pb = parseFloat($(b).data('price')) || 0;
      const na = $(a).data('name') || '';
      const nb = $(b).data('name') || '';
      switch (val) {
        case 'price-asc':  return pa - pb;
        case 'price-desc': return pb - pa;
        case 'name-asc':   return na.localeCompare(nb, 'vi');
        default:           return 0;
      }
    });

    $.each($cards, function (_, card) { $grid.append(card); });
  });

  /* -----------------------------------------------------------------------
     Cập nhật badge ngay khi load
     ----------------------------------------------------------------------- */
  updateCartBadge();
});
