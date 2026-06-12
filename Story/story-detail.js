/**
 * ============================================================
 * KICKOFF HUB — story-detail.js  (v3.0 — GSAP + Lenis Edition)
 * ============================================================
 *
 * Áp dụng cho: story-cr7.html | story-messi.html | story-neymar.html
 *
 * KIẾN TRÚC KỸ THUẬT:
 * ├── [A] Khởi tạo Lenis Smooth Scroll (cuộn quán tính điện ảnh)
 * ├── [B] Đồng bộ Lenis ↔ GSAP ScrollTrigger (buộc hai hệ thống nói chuyện với nhau)
 * └── [C] Hiệu ứng "Kính Hiển Vi 3D" trên mỗi section
 *         ├── Pin section lại khi chạm đỉnh màn hình
 *         ├── Ảnh phóng to từ scale(1) → scale(4) + mờ dần
 *         └── Chữ trượt lên trên + mờ dần trong lúc ảnh phóng to
 * ============================================================
 */

// ============================================================
// [A] KHỞI TẠO LENIS SMOOTH SCROLL
// Lenis là thư viện cuộn quán tính — thay thế cơ chế cuộn mặc định
// của trình duyệt bằng một cơ chế mượt mà hơn, mang cảm giác điện ảnh
// ============================================================
// const lenis = new Lenis({
//   duration: 1.4,          // Thời gian quán tính cuộn (giây) — càng cao càng trơn
//   easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Hàm easing theo luỹ thừa (Expo Out)
//   direction: 'vertical',  // Chỉ cuộn theo chiều dọc
//   gestureDirection: 'vertical',
//   smooth: true,           // Bật chế độ mượt
//   mouseMultiplier: 1.0,   // Hệ số nhân tốc độ cuộn chuột (1.0 = tự nhiên)
//   smoothTouch: false,     // Tắt trên mobile để tránh xung đột cảm ứng
//   touchMultiplier: 2,
//   infinite: false,        // Không cuộn vô hạn
// });

// lenis.on('scroll', ScrollTrigger.update);

// gsap.ticker.add((time) => {
//   lenis.raf(time * 1000);
// });

// gsap.ticker.lagSmoothing(0);

// ============================================================
// [C] ĐĂNG KÝ PLUGIN SCROLLTRIGGER VỚI GSAP
// Bước bắt buộc trước khi dùng bất kỳ thuộc tính nào của ScrollTrigger
// ============================================================
gsap.registerPlugin(ScrollTrigger);

// ============================================================
// [D] HÀM TIỆN ÍCH — ĐỌC MÀU THEME TỪ CSS VARIABLE
// Mỗi trang story có màu accent khác nhau (Gold / Blue-Gold / Neon Green)
// Hàm này đọc từ :root CSS để tái sử dụng đúng màu
// ============================================================
function getAccentColor() {
  // Đọc màu từ CSS custom property của trang hiện tại
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue('--story-accent')
    .trim();
  return raw || '#facc15'; // Fallback về vàng mặc định của Kickoff Hub
}

// ============================================================
// [E] HIỆU ỨNG "KÍNH HIỂN VI 3D" — CORE FUNCTION
//
// NGUYÊN LÝ HOẠT ĐỘNG:
//   1. Khi section chạm đỉnh màn hình (top của section = top của viewport)
//      → GSAP ghim cứng section đó lại (pin: true)
//   2. Người dùng tiếp tục lăn chuột trong 1500px "ảo"
//      → GSAP không cuộn trang, thay vào đó kéo giá trị scrub từ 0 → 1
//   3. Giá trị scrub từ 0 → 1 kéo theo:
//      → Ảnh: scale 1 → 4 + opacity 1 → 0  (Hiệu ứng "đâm xuyên màn hình")
//      → Chữ: translateY 0 → -80px + opacity 1 → 0  (Bay lên trời biến mất)
//   4. Sau khi scrub đạt 1.0 (người dùng lăn hết 1500px ảo)
//      → Section được giải phóng, section tiếp theo trượt lên
// ============================================================
function initZoomThroughEffect() {

  // Lấy tất cả các section có class .story-section (dùng trong story-cr7/messi/neymar)
  // VÀ .story-chapter (dùng trong phiên bản cũ nếu có)
  const sections = gsap.utils.toArray('.story-section, .slide-title-hero, .blockquote-section, .triad-section, .closing-section, .pele-tribute');

  if (sections.length === 0) {
    console.warn('[KickoffHub Story] Không tìm thấy section nào để áp dụng hiệu ứng.');
    return;
  }

  // Lấy màu accent của trang hiện tại để dùng cho neon glow
  const accentColor = getAccentColor();

  // Lặp qua từng section và gắn hiệu ứng
  sections.forEach(function (section, index) {

    // -----------------------------------------------------------
    // ĐẶT THUỘC TÍNH CSS TĂNG TỐC PHẦN CỨNG (GPU Acceleration)
    // will-change báo cho trình duyệt biết phần tử này SẼ thay đổi
    // → Trình duyệt tạo sẵn layer GPU riêng → animation 60FPS mượt mà
    // -----------------------------------------------------------
    gsap.set(section, {
      willChange: 'transform, opacity',
      // Kích hoạt GPU compositing layer cho chính section
      force3D: true,
    });

    // -----------------------------------------------------------
    // TÌM CÁC PHẦN TỬ CON BÊN TRONG SECTION
    // -----------------------------------------------------------

    // Phần tử ảnh: ảnh chính trong section (cả ảnh trong .story-img-frame và ảnh nền)
    const imgEl = section.querySelector('img');

    // Khối chữ: tất cả các phần tử văn bản quan trọng
    const textEls = section.querySelectorAll(
      '.section-headline, .story-body-text, .section-label-tag, .section-ch-num, ' +
      '.slide-title-hero__name, .slide-title-hero__subtitle, .slide-title-hero__desc, ' +
      '.big-quote__text, .big-quote__author, .big-quote__note, ' +
      '.closing-quote, .closing-author, ' +
      '.triad-tile, .pele-overlay-card'
    );

    // Đặt will-change cho ảnh và chữ để GPU tối ưu hóa
    if (imgEl) {
      gsap.set(imgEl, {
        willChange: 'transform, opacity',
        transformOrigin: 'center center', // Điểm gốc phóng to: tâm màn hình
        force3D: true,
        overflow: 'hidden',
      });
    }

    if (textEls.length) {
      gsap.set(textEls, {
        willChange: 'transform, opacity',
        force3D: true,
      });
    }

    // -----------------------------------------------------------
    // TẠO TIMELINE GSAP LIÊN KẾT VỚI SCROLLTRIGGER
    //
    // timeline: Hộp chứa nhiều animation chạy tuần tự/đồng thời
    // ScrollTrigger: "người điều khiển" timeline theo vị trí cuộn
    // -----------------------------------------------------------
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,           // Phần tử nào kích hoạt ScrollTrigger
        start: 'top top',           // Khi cạnh trên của section chạm cạnh trên viewport
        end: 'bottom top',          // Kết thúc khi cạnh dưới của section chạm cạnh trên
        // pin: true,               // ĐÃ BỎ GHIM (PIN) ĐỂ LƯỚT KHÔNG BỊ CỨNG
        scrub: 1,                   // Trói animation vào con lăn chuột
        // anticipatePin: 1,
        invalidateOnRefresh: true,  // Tính lại tọa độ khi resize cửa sổ
      }
    });

    // -----------------------------------------------------------
    // ANIMATION 1: ẢNH PHÓNG TO XÂM THỰC (Kính Hiển Vi Effect)
    // Ảnh zoom từ kích thước bình thường → phóng đại 4x
    // Đồng thời mờ dần → tạo ảo giác "đâm xuyên qua màn hình"
    // -----------------------------------------------------------
    if (imgEl) {
      tl.to(imgEl, {
        scale: 4,         // Phóng to 4 lần kích thước gốc
        opacity: 0,       // Mờ hoàn toàn khi đạt scale max
        duration: 1,      // Duration trong timeline (tính theo đơn vị tương đối với scrub)
        ease: 'power2.in' // Gia tốc về cuối — cảm giác "lao vào" màn hình
      }, 0); // Bắt đầu ở vị trí 0 trong timeline (đồng thời với animation chữ)
    }

    // -----------------------------------------------------------
    // ANIMATION 2: CHỮ BAY LÊN VÀ BIẾN MẤT (Fade Out Upward)
    // Đã bỏ hiệu ứng này để chữ không bị biến mất ngay khi vừa cuộn
    // -----------------------------------------------------------
    // if (textEls.length) {
    //   tl.to(textEls, {
    //     y: -80,
    //     opacity: 0,
    //     duration: 0.7,
    //     ease: 'power1.out',
    //     stagger: 0.05,
    //   }, 0);
    // }

  }); // Kết thúc forEach sections

} // Kết thúc initZoomThroughEffect()


// ============================================================
// [F] HIỆU ỨNG NEON GLOW CHO TIÊU ĐỀ KHI ACTIVE
//
// Khi một section trở thành "active" (đang trong viewport)
// → Thêm class .neon-active vào tiêu đề để CSS text-shadow bừng sáng
// Khi section rời khỏi viewport → Xóa class
// ============================================================
function initNeonTitleGlow() {
  const accentColor = getAccentColor();
  const headlines = document.querySelectorAll('.section-headline, .slide-title-hero__name, .big-quote__text, .closing-quote');

  headlines.forEach(function (headline) {
    ScrollTrigger.create({
      trigger: headline.closest('.story-section, .slide-title-hero, .blockquote-section, .closing-section, .triad-section, .pele-tribute') || headline,
      start: 'top 80%',    // Khi cạnh trên section vào trong 80% viewport từ trên
      end: 'bottom 20%',   // Khi cạnh dưới section vượt qua 20% viewport
      onEnter: () => {
        // Bật hiệu ứng glow — CSS sẽ bắt class .neon-active và thêm text-shadow
        headline.classList.add('neon-active');
      },
      onLeave: () => {
        // Tắt glow khi cuộn qua
        headline.classList.remove('neon-active');
      },
      onEnterBack: () => {
        // Bật lại glow khi cuộn ngược lên
        headline.classList.add('neon-active');
      },
      onLeaveBack: () => {
        // Tắt khi cuộn ngược ra
        headline.classList.remove('neon-active');
      },
    });
  });
}


// ============================================================
// [G] HIỆU ỨNG REVEAL KHI CUỘN (Scroll Reveal)
// Tăng tốc so với IntersectionObserver thuần — dùng GSAP để
// animate mượt mà từ opacity:0 + translateY:40px → trạng thái bình thường
// ============================================================
function initGsapReveal() {
  // Lấy tất cả phần tử có class .reveal (đã đặt CSS opacity:0 sẵn)
  const revealEls = gsap.utils.toArray('.reveal');

  revealEls.forEach(function (el, i) {
    // Tính delay dựa trên class reveal-delay-X (0, 1, 2, 3)
    let delay = 0;
    if (el.classList.contains('reveal-delay-1')) delay = 0.15;
    if (el.classList.contains('reveal-delay-2')) delay = 0.30;
    if (el.classList.contains('reveal-delay-3')) delay = 0.45;

    gsap.fromTo(el,
      {
        // Trạng thái BAN ĐẦU (trước khi hiện ra)
        opacity: 0,
        y: 40,          // Bắt đầu ở dưới 40px
      },
      {
        // Trạng thái KẾT THÚC (sau khi hiện ra)
        opacity: 1,
        y: 0,
        duration: 0.9,
        delay: delay,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',       // Kích hoạt khi phần tử vào 88% viewport
          toggleActions: 'play none none none', // Chỉ chạy 1 lần, không reverse
        }
      }
    );
  });
}


// ============================================================
// [H] ĐIỂM KHỞI ĐỘNG — Chạy sau khi DOM tải xong
// ============================================================
document.addEventListener('DOMContentLoaded', function () {

  // Bước 1: Khởi động hiệu ứng zoom xuyên thấu cho mỗi section
  initZoomThroughEffect();

  // Bước 2: Khởi động hiệu ứng neon glow cho tiêu đề
  initNeonTitleGlow();

  // Bước 3: Khởi động hiệu ứng scroll reveal
  initGsapReveal();

  // Bước 4: Tính lại tọa độ ScrollTrigger sau khi tất cả đã khởi tạo
  // (Cần thiết vì header placeholder load async có thể thay đổi layout)
  setTimeout(function () {
    ScrollTrigger.refresh();
  }, 800); // Đợi 800ms cho header inject xong

});
