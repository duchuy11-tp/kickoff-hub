/**
 * KICKOFF HUB — Shop JavaScript
 * Features:
 *   - jQuery Filter by category (filter-pill buttons)
 *   - jQuery Sort by price/name (select dropdown)
 *   - Add to Cart → LocalStorage (via global.js addToCart)
 *   - Cart page render from LocalStorage
 *   - Qty update and item removal
 */

$(document).ready(function () {

  /* ========================================================================
     SHOP PAGE — FILTER & SORT
     ======================================================================== */
  if ($('#productsGrid').length) {
    initShopFilters();
    initShopSort();
    initAddToCart();
    initQuickBuyBtn();   /* 🎬 Nút Mua Nhanh trượt lên */
    initProductRouting(); /* 🔗 Fix lỗi routing sản phẩm */
    initShopCanvas();    /* 🎨 Khởi động lại canvas nền */
  }

  /* ========================================================================
     PRODUCT DETAIL PAGE
     ======================================================================== */
  if ($('.product-detail-section').length) {
    initProductDetail();
  }

  /* ========================================================================
     CART PAGE — RENDER
     ======================================================================== */
  if ($('#cartPageContent').length) {
    renderCartPage();
  }

  /* ========================================================================
     CHECKOUT PAGE
     ======================================================================== */
  if (window.location.pathname.includes('checkout.html')) {
    initCheckoutPage();
  }

});

/* ==========================================================================
   🎬 QUICK BUY BUTTON — Tiêm nút vào từng product-img-wrap
   Nút này ẩn dưới đáy bằng CSS, trượt lên khi hover card.
   Click nút → gọi addToCart giống nút "Thêm vào giỏ" thông thường.
   ========================================================================== */
function initQuickBuyBtn() {
  /* Tiêm nút vào từng ảnh sản phẩm */
  $('#productsGrid .product-card').each(function () {
    const $card    = $(this);
    const $imgWrap = $card.find('.product-img-wrap');

    /* Lấy data từ nút .btn-add-cart đã có trong card */
    const $addBtn = $card.find('.btn-add-cart');
    const id       = $addBtn.data('id')       || '';
    const name     = $addBtn.data('name')     || '';
    const price    = $addBtn.data('price')    || 0;
    const img      = $addBtn.data('img')      || '';
    const category = $addBtn.data('category') || '';

    /* Render nút vào cuối product-img-wrap */
    const $quickBtn = $(`
      <button
        class="btn-quick-buy hover-target"
        aria-label="Mua nhanh ${name}"
        data-id="${id}"
        data-name="${name}"
        data-price="${price}"
        data-img="${img}"
        data-category="${category}"
      >
        ⚡ Mua Nhanh
      </button>
    `);

    $imgWrap.append($quickBtn);
  });

  /* Xử lý click — dùng event delegation để bắt cả sau khi filter */
  $(document).on('click', '.btn-quick-buy', function (e) {
    e.stopPropagation(); /* Không lan lên thẻ cha */
    const $btn = $(this);
    addToCart({
      id:       $btn.data('id'),
      name:     $btn.data('name'),
      price:    $btn.data('price'),
      img:      $btn.data('img'),
      category: $btn.data('category'),
      qty:      1
    });

    /* Hiệu ứng flash ngắn trên nút sau khi click */
    $btn.text('✅ Đã thêm!');
    setTimeout(() => $btn.html('⚡ Mua Nhanh'), 1200);
  });
}

/* ==========================================================================
   SHOP FILTER
   ========================================================================== */
function initShopFilters() {
  let currentFilter = 'all';

  function applyShopFilter() {
    let visible = 0;

    $('.product-card').each(function () {
      const $card   = $(this);
      const cat     = $card.attr('data-category') || '';
      const matches = (currentFilter === 'all') || (cat === currentFilter);

      if (matches) {
        $card.removeClass('hidden').css('display', '');
        visible++;
      } else {
        $card.addClass('hidden').hide();
      }
    });

    $('#shopVisibleCount').text(visible);
    if (visible === 0) {
      $('#shopNoResults').fadeIn(300);
    } else {
      $('#shopNoResults').hide();
    }
  }

  $('.shop-filter-pill').on('click', function () {
    $('.shop-filter-pill').removeClass('active');
    $(this).addClass('active');
    currentFilter = $(this).attr('data-filter');
    applyShopFilter();
  });

  $('#shopClearFilters').on('click', function () {
    currentFilter = 'all';
    $('.shop-filter-pill').removeClass('active');
    $('#shop-filter-all').addClass('active');
    applyShopFilter();
  });

  // Initialize count
  applyShopFilter();
}

/* ==========================================================================
   SHOP SORT
   ========================================================================== */
function initShopSort() {
  $('#shopSort').on('change', function () {
    const sortVal = $(this).val();
    const $grid   = $('#productsGrid');
    const $cards  = $grid.find('.product-card').toArray();

    $cards.sort(function (a, b) {
      const priceA = parseFloat($(a).attr('data-price')) || 0;
      const priceB = parseFloat($(b).attr('data-price')) || 0;
      const nameA  = $(a).attr('data-name') || '';
      const nameB  = $(b).attr('data-name') || '';

      switch (sortVal) {
        case 'price-asc':  return priceA - priceB;
        case 'price-desc': return priceB - priceA;
        case 'name-asc':   return nameA.localeCompare(nameB, 'vi');
        default:           return 0; // default: DOM order (no change)
      }
    });

    // Re-append sorted cards
    $.each($cards, function (_, card) {
      $grid.append(card);
    });
  });
}

/* ==========================================================================
   ADD TO CART BUTTONS
   LỖI 4 FIX: Dùng DOM traversal để lấy đúng ảnh của thẻ sản phẩm hiện tại
   ========================================================================== */
function initAddToCart() {
  $(document).on('click', '.btn-add-cart', function () {
    const $btn  = $(this);
    const $card = $btn.closest('.product-card');

    /*
     * Ưu tiên: data-img trên nút (luôn chính xác vì được set thủ công trong HTML).
     * Fallback an toàn: DOM traversal lấy src ảnh đầu tiên trong chính card đó.
     */
    const imgFromData = $btn.data('img') || '';
    const imgFromDom  = $card.find('.product-img').first().attr('src') || '';
    const resolvedImg = imgFromData || imgFromDom;

    const item = {
      id:       $btn.data('id'),
      name:     $btn.data('name'),
      price:    parseInt($btn.data('price'), 10),
      img:      resolvedImg, /* ✅ Luôn đúng ảnh của card này */
      category: $btn.data('category'),
    };

    addToCart(item);

    $btn.text('✓ Đã thêm!').prop('disabled', true);
    setTimeout(function () {
      $btn.text('+ Giỏ hàng').prop('disabled', false);
    }, 2000);
  });
}

/* ==========================================================================
   LỖI 1 FIX: PRODUCT ROUTING — Mỗi card dẫn đến đúng trang chi tiết
   Đọc data-id từ .product-card → chuyển hướng sang product-detail-{id}.html
   ========================================================================== */
function initProductRouting() {
  /* Gắn data-detail-url vào từng card từ các thẻ <a> có sẵn bên trong */
  $('#productsGrid .product-card').each(function () {
    const $card = $(this);
    /* Lấy href từ thẻ <a> đầu tiên trong tên sản phẩm */
    const detailUrl = $card.find('.product-name a').first().attr('href') || 'product-detail.html';
    $card.attr('data-detail-url', detailUrl);
  });

  /*
   * Khi click vào card (nhưng KHÔNG phải nút giỏ hàng / quick-buy / quick-view)
   * → chuyển hướng đến trang chi tiết đúng
   */
  $(document).on('click', '.product-card', function (e) {
    /* Bỏ qua nếu click trúng nút hoặc link */
    if ($(e.target).is('button, a, .btn-add-cart, .btn-quick-buy, .product-quick-view')) return;

    const url = $(this).attr('data-detail-url');
    if (url) window.location.href = url;
  });

  /* Con trỏ pointer khi hover card */
  $('#productsGrid .product-card').css('cursor', 'pointer');
}

/* ==========================================================================
   LỖI 2 FIX: TACTICAL CANVAS — Khởi động canvas nền trên trang Shop
   Canvas được tạo và gắn vào body bởi global.js (initTacticalCanvas).
   Hàm này đảm bảo canvas có z-index thấp nhất và hiện diện đúng chỗ.
   ========================================================================== */
function initShopCanvas() {
  /* Nếu global.js đã tạo canvas → chỉ cần đảm bảo z-index đúng */
  const existing = document.getElementById('tactical-canvas');
  if (existing) {
    existing.style.zIndex = '-1';
    existing.style.position = 'fixed';
    return;
  }

  /*
   * Fallback: Tự tạo canvas nếu global.js chưa chạy initTacticalCanvas
   * (thường xảy ra khi jQuery chưa load trước global.js)
   */
  if (typeof initTacticalCanvas === 'function') {
    initTacticalCanvas();
  } else {
    /* Tạo canvas tối giản ngay tại chỗ */
    const canvas = document.createElement('canvas');
    canvas.id = 'tactical-canvas';
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    });

    /* Particles nhỏ — 50 hạt */
    const particles = Array.from({ length: 50 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
    }));

    (function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fill();

        particles.forEach(q => {
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(255,255,255,${0.12 - d / 1000})`;
            ctx.stroke();
          }
        });
      });
      requestAnimationFrame(draw);
    })();
  }
}

/* ==========================================================================
   CART PAGE RENDER
   ========================================================================== */
function renderCartPage() {
  const cart    = getCart();
  const $target = $('#cartPageContent');
  if (!$target.length) return;

  if (cart.length === 0) {
    // Empty cart state
    $target.html(`
      <div class="col-12">
        <div class="cart-empty reveal">
          <div class="cart-empty-icon">🛒</div>
          <h2>Giỏ hàng trống</h2>
          <p>Bạn chưa thêm sản phẩm nào vào giỏ hàng.</p>
          <a href="shop.html" class="btn-gold">
            Khám Phá Cửa Hàng
            <span class="btn-icon">→</span>
          </a>
        </div>
      </div>
    `);
    initScrollReveal();
    return;
  }

  // Build cart table
  let tableRows = '';
  let subtotal  = 0;

  cart.forEach(function (item) {
    const lineTotal = item.price * item.qty;
    subtotal += lineTotal;

    tableRows += `
      <tr data-id="${item.id}">
        <td>
          <div class="cart-product-cell">
            <img src="${item.img}" alt="${item.name}" class="cart-product-img">
            <div>
              <div class="cart-product-name">${item.name}</div>
              <div class="cart-product-cat">${item.category || ''}</div>
            </div>
          </div>
        </td>
        <td class="cart-price">${formatPrice(item.price)}</td>
        <td>
          <div class="qty-control">
            <button class="qty-btn cart-qty-minus" data-id="${item.id}" aria-label="Giảm số lượng">−</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn cart-qty-plus" data-id="${item.id}" aria-label="Tăng số lượng">+</button>
          </div>
        </td>
        <td class="cart-item-total">${formatPrice(lineTotal)}</td>
        <td>
          <button class="btn-remove-item cart-remove-item" data-id="${item.id}" title="Xóa sản phẩm" aria-label="Xóa ${item.name} khỏi giỏ hàng">✕</button>
        </td>
      </tr>
    `;
  });

  const shipping = 0; // Free shipping
  const total    = subtotal + shipping;

  const html = `
    <div class="col-lg-8 reveal">
      <div class="cart-table-wrap">
        <table class="cart-table" aria-label="Bảng giỏ hàng">
          <thead>
            <tr>
              <th>Sản Phẩm</th>
              <th>Đơn Giá</th>
              <th>Số Lượng</th>
              <th>Thành Tiền</th>
              <th></th>
            </tr>
          </thead>
          <tbody id="cartTableBody">
            ${tableRows}
          </tbody>
        </table>
      </div>
      <div class="d-flex justify-content-between align-items-center mt-3">
        <a href="shop.html" class="btn-outline-gold">← Tiếp tục mua sắm</a>
        <button class="btn-outline-gold" id="clearCartBtn">Xóa giỏ hàng</button>
      </div>
    </div>

    <div class="col-lg-4 reveal reveal-delay-1">
      <div class="cart-summary">
        <h2 class="cart-summary-title">Tóm Tắt Đơn</h2>
        <div class="cart-summary-row">
          <span>Tạm tính</span>
          <span class="value" id="cartSubtotal">${formatPrice(subtotal)}</span>
        </div>
        <div class="cart-summary-row">
          <span>Phí vận chuyển</span>
          <span class="value" style="color: #4ade80;">Miễn phí</span>
        </div>
        <div class="cart-summary-row total-row">
          <span class="label">TỔNG CỘNG</span>
          <span class="value" id="cartTotal">${formatPrice(total)}</span>
        </div>
        <a href="checkout.html" class="btn-gold w-100 justify-content-center mt-4" style="text-align: center;">
          Thanh Toán Ngay
          <span class="btn-icon">→</span>
        </a>
        <p style="font-size: 0.75rem; color: var(--clr-text-faint); text-align: center; margin-top: 12px;">
          🔒 Thanh toán an toàn & bảo mật
        </p>
      </div>
    </div>
  `;

  $target.html(html);
  initScrollReveal();

  // Bind qty/remove events on newly rendered elements
  bindCartEvents();
}

/* ==========================================================================
   CART EVENTS (qty +/- and remove)
   ========================================================================== */
function bindCartEvents() {
  // Bỏ gán sự kiện cũ trước khi gán mới để tránh bị gọi nhiều lần (duplicate events)
  $(document).off('click', '.cart-qty-minus').on('click', '.cart-qty-minus', function () {
    const id = String($(this).data('id'));
    updateCartQty(id, -1);
    renderCartPage();
    updateCartBadge();
  });

  // Increase qty
  $(document).off('click', '.cart-qty-plus').on('click', '.cart-qty-plus', function () {
    const id = String($(this).data('id'));
    updateCartQty(id, +1);
    renderCartPage();
    updateCartBadge();
  });

  // Remove item
  $(document).off('click', '.cart-remove-item').on('click', '.cart-remove-item', function () {
    const id = String($(this).data('id'));
    removeFromCart(id);
    renderCartPage();
    updateCartBadge();
  });

  // Clear all
  $(document).off('click', '#clearCartBtn').on('click', '#clearCartBtn', function () {
    if (confirm('Bạn có chắc muốn xóa toàn bộ giỏ hàng?')) {
      clearCart();
      renderCartPage();
    }
  });
}

/* ==========================================================================
   PRODUCT DETAIL PAGE
   ========================================================================== */
function initProductDetail() {
  const $qtyInput = $('#qtyInput');
  
  // Decrease Quantity
  $('#qtyMinus').on('click', function() {
    let val = parseInt($qtyInput.val(), 10) || 1;
    if (val > 1) {
      $qtyInput.val(val - 1);
    }
  });

  // Increase Quantity
  $('#qtyPlus').on('click', function() {
    let val = parseInt($qtyInput.val(), 10) || 1;
    if (val < 99) {
      $qtyInput.val(val + 1);
    }
  });

  // Add to cart from Product Detail
  $('#btnDetailAddCart').on('click', function() {
    const $btn = $(this);
    const size = $('input[name="size-options"]:checked').val() || '';
    const qty = parseInt($qtyInput.val(), 10) || 1;
    
    // Tạo ID và tên riêng biệt nếu có chọn size
    let itemId = $btn.data('id');
    let itemName = $btn.data('name');
    if (size) {
      itemId += '-' + size.toLowerCase();
      itemName += ' (Size ' + size + ')';
    }

    const item = {
      id:       itemId,
      name:     itemName,
      price:    parseInt($btn.data('price'), 10),
      img:      $btn.data('img'),
      category: $btn.data('category'),
      qty:      qty
    };

    // Gọi hàm addToCart trong global.js (đã được cập nhật để nhận qty tùy chỉnh)
    addToCart(item);

    // Hiệu ứng trên nút
    const originalText = $btn.text();
    $btn.text('✓ ĐÃ THÊM VÀO GIỎ').prop('disabled', true);
    setTimeout(function () {
      $btn.text(originalText).prop('disabled', false);
    }, 2000);
  });
}

/* ==========================================================================
   CHECKOUT PAGE LOGIC
   ========================================================================== */
function initCheckoutPage() {
  const cart = getCart();
  const $list = $('#checkoutItemsList');
  const $total = $('#checkoutTotalAmount');
  const $modalAmount = $('#modalAmount');
  
  if (cart.length === 0) {
    // Nếu giỏ hàng trống, cảnh báo và chuyển về shop
    if (typeof Swal !== 'undefined') {
      Swal.fire({
        title: 'Giỏ hàng trống!',
        text: 'Bạn chưa có sản phẩm nào để thanh toán.',
        icon: 'warning',
        confirmButtonColor: '#facc15',
        background: '#1a1a1a',
        color: '#fff'
      }).then(() => {
        window.location.href = 'shop.html';
      });
    } else {
      alert('Giỏ hàng trống!');
      window.location.href = 'shop.html';
    }
    return;
  }

  // Render danh sách sản phẩm
  let totalAmount = 0;
  $list.empty();
  
  cart.forEach(item => {
    const lineTotal = item.price * item.qty;
    totalAmount += lineTotal;
    
    $list.append(`
      <div class="checkout-item">
        <img src="${item.img}" alt="${item.name}" class="checkout-item-img">
        <div class="checkout-item-info">
          <h4 class="checkout-item-title">${item.name}</h4>
          <span class="text-muted">SL: ${item.qty}</span>
        </div>
        <div class="checkout-item-price fw-bold">
          ${formatPrice(lineTotal)}
        </div>
      </div>
    `);
  });

  const formattedTotal = formatPrice(totalAmount);
  $total.text(formattedTotal);
  $modalAmount.text(formattedTotal);

  // Khởi tạo jQuery Validate
  if ($.validator) {
    $('#checkoutForm').validate({
      rules: {
        coName: { required: true, minlength: 2 },
        coPhone: { required: true, minlength: 10, digits: true },
        coEmail: { required: true, email: true },
        coAddress: { required: true, minlength: 5 }
      },
      messages: {
        coName: { required: "Vui lòng nhập họ tên", minlength: "Tên quá ngắn" },
        coPhone: { required: "Vui lòng nhập số điện thoại", minlength: "SĐT không hợp lệ", digits: "Chỉ nhập số" },
        coEmail: { required: "Vui lòng nhập email", email: "Email không hợp lệ" },
        coAddress: { required: "Vui lòng nhập địa chỉ", minlength: "Địa chỉ quá ngắn" }
      },
      errorElement: 'div',
      errorPlacement: function(error, element) {
        if (element.parent('.form-floating').length) {
          error.insertAfter(element.parent());
        } else {
          error.insertAfter(element);
        }
      },
      submitHandler: function(form) {
        // Nếu form hợp lệ, hiển thị Modal QR
        const qrModal = new bootstrap.Modal(document.getElementById('qrModal'));
        qrModal.show();
        return false; // Chặn submit mặc định
      }
    });
  } else {
    $('#checkoutForm').on('submit', function(e) {
      e.preventDefault();
      const qrModal = new bootstrap.Modal(document.getElementById('qrModal'));
      qrModal.show();
    });
  }

  // Xử lý khi nhấn XÁC NHẬN ĐÃ CHUYỂN KHOẢN
  $('#btnConfirmPaid').on('click', function() {
    const btn = $(this);
    btn.prop('disabled', true).text('ĐANG XỬ LÝ...');

    // Lấy thông tin form
    const name = $('#coName').val();
    const phone = $('#coPhone').val();
    const email = $('#coEmail').val();
    const address = $('#coAddress').val();

    // Chuẩn bị dữ liệu gửi EmailJS
    const cart = getCart();
    let orderDetails = "DANH SÁCH SẢN PHẨM:\n";
    cart.forEach(item => {
      orderDetails += `- ${item.name} (Số lượng: ${item.qty})\n`;
    });
    
    const templateParams = {
      to_name: "Admin KICKOFF HUB",
      from_name: name,
      customer_phone: phone,
      customer_email: email,
      customer_address: address,
      order_total: formattedTotal,
      message: "Có đơn hàng mới đã được xác nhận thanh toán chuyển khoản.\n\n" + orderDetails
    };

    // Gọi EmailJS
    if (typeof emailjs !== 'undefined') {
      emailjs.send('service_j9ixieb', 'template_0svj70c', templateParams)
        .then(function(response) {
          console.log('SUCCESS!', response.status, response.text);
          finishCheckout();
        }, function(error) {
          console.warn('FAILED emailjs...', error);
          finishCheckout();
        });
    } else {
      finishCheckout();
    }
      
    function finishCheckout() {
      // Đóng modal
      $('#qrModal').modal('hide');
      
      // Xóa giỏ hàng
      clearCart();
      
      // Hiển thị thông báo rực rỡ
      if (typeof Swal !== 'undefined') {
        Swal.fire({
          title: 'Thanh toán thành công!',
          text: 'Cảm ơn bạn đã đặt hàng. Đơn hàng sẽ được xử lý sớm nhất.',
          icon: 'success',
          confirmButtonColor: '#facc15',
          background: '#1a1a1a',
          color: '#fff',
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false
        }).then(() => {
          // Chuyển về trang chủ sau 3s
          window.location.href = '../Home/index.html';
        });
      } else {
        alert('Thanh toán thành công!');
        window.location.href = '../Home/index.html';
      }
    }
  });
}
