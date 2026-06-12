/**
 * KICKOFF HUB — Story JavaScript  (v2.1)
 *
 * TRANG story-index.html:
 *   1. Splash Screen — "LAST DANCE" fade-in → fade-out sau 2.5s
 *   2. Player column click → chặn navigation, phát overlay video
 *   3. Overlay video: Bật/Tắt âm thanh bằng jQuery (toggle muted + icon)
 *   4. Khi video kết thúc (ended) HOẶC click "Bỏ qua" → navigate đến trang chi tiết cầu thủ tương ứng
 *   5. Progress bar thời gian video (timeupdate event)
 *
 * TRANG STORY CHI TIẾT (story-cr7.html, story-messi.html, story-neymar.html):
 *   6. IntersectionObserver → thêm .active cho từng chapter
 *   7. Scroll hint ẩn sau khi cuộn đến chapter 2
 *   8. Progress dot navigation
 */

$(document).ready(function () {

  /* ========================================================================
     PHÂN TRANG — Kiểm tra đang ở trang nào
     ======================================================================== */
  const isStoryIndex  = $('.story-index-main').length > 0;
  const isStoryDetail = $('.story-chapter').length > 0;

  /* ======================================================================
     1. SPLASH SCREEN — "LAST DANCE"
     Logic:
       - Fade-in splash (#splash-screen opacity 0 → 1) trong 600ms
       - Sau 600ms thêm class .text-in để chữ bay vào (CSS transition)
       - Giữ splash 2500ms tổng cộng
       - jQuery .fadeOut(800) → màn hình mờ dần và biến mất
       - Sau khi ẩn hoàn toàn: splash bị xóa khỏi DOM
     ====================================================================== */
  if (isStoryIndex) {
    const SPLASH_HOLD    = 2500;  // Tổng thời gian hiển thị splash (ms)
    const SPLASH_FADE_IN = 600;   // Thời gian fade-in splash
    const $splash        = $('#splash-screen');

    // Bước 1: Fade-in splash
    $splash.fadeTo(SPLASH_FADE_IN, 1, function () {

      // Bước 2: Animate chữ vào (CSS transition kích hoạt qua class)
      setTimeout(function () {
        $splash.addClass('text-in');
      }, 100);

      // Bước 3: Đợi SPLASH_HOLD ms rồi fade-out
      setTimeout(function () {
        $splash.fadeOut(800, function () {
          // Bước 4: Xóa splash khỏi DOM và khôi phục tương tác
          $splash.remove();
        });
      }, SPLASH_HOLD);

    });

    /* ====================================================================
       2. STORY COLUMN CLICK — chặn navigation, phát overlay video
       ==================================================================== */
    initPlayerColumnClick();

    /* ====================================================================
       3. OVERLAY MUTE BUTTON
       ==================================================================== */
    initOverlayMute();

  }

  /* ======================================================================
     STORY DETAIL — Scrollytelling
     ====================================================================== */
  if (isStoryDetail) {
    initScrollytelling();
    initProgressNav();
    initScrollHint();
  }

});

/* ==========================================================================
   PLAYER COLUMN CLICK HANDLER
   ========================================================================== */
function initPlayerColumnClick() {
  // Biến lưu URL trang chi tiết sẽ navigate đến
  let pendingUrl = '';

  /**
   * Mở overlay video khi click vào cột cầu thủ
   */
  $(document).on('click keypress', '.story-col', function (e) {
    // Xử lý cả click và Enter/Space cho keyboard accessibility
    if (e.type === 'keypress' && e.which !== 13 && e.which !== 32) return;

    const $col      = $(this);
    pendingUrl      = $col.attr('data-url') || '';
    const videoSrc  = $col.attr('data-video-src') || '';
    const playerName = $col.attr('data-player-name') || '';

    // Hiển thị tên cầu thủ trong overlay
    $('#overlayPlayerName').text(playerName);

    // Đặt src video và reset progress bar
    const overlayVideo = document.getElementById('overlay-video');
    overlayVideo.src = videoSrc;
    $('#overlayProgressFill').css('width', '0%');

    // Hiện overlay bằng jQuery fadeIn
    $('#player-video-overlay').css('display', 'flex').hide().fadeIn(400);

    // Play video nếu có src, tự động có âm thanh (unmuted)
    overlayVideo.muted = false; // mặc định có âm
    if (videoSrc) {
      overlayVideo.play().catch(function () {
        // Một số trình duyệt yêu cầu interaction trước khi play có âm
        // → fallback: mute và play
        overlayVideo.muted = true;
        updateOverlayMuteIcon(true);
        overlayVideo.play().catch(function () {});
      });
    }

    // Cập nhật icon về trạng thái có âm (unmuted)
    updateOverlayMuteIcon(false);
  });

  /* ── VIDEO ENDED — Navigate đến story-detail ── */
  $('#overlay-video').on('ended', function () {
    navigateToStory(pendingUrl);
  });

  /* ── SKIP BUTTON — Navigate ngay lập tức ── */
  $('#overlaySkipBtn').on('click', function () {
    navigateToStory(pendingUrl);
  });

  /* ── PROGRESS BAR (timeupdate) ── */
  $('#overlay-video').on('timeupdate', function () {
    const video    = this;
    const duration = video.duration;
    if (duration && !isNaN(duration)) {
      const pct = (video.currentTime / duration) * 100;
      $('#overlayProgressFill').css('width', pct + '%');
    }
  });
}

/**
 * Navigate đến trang chi tiết cầu thủ và dừng video
 */
function navigateToStory(url) {
  const overlayVideo = document.getElementById('overlay-video');
  if (overlayVideo) {
    overlayVideo.pause();
    overlayVideo.src = '';
  }
  // jQuery fadeOut overlay, rồi redirect
  $('#player-video-overlay').fadeOut(300, function () {
    if (url) window.location.href = url;
  });
}

/* ==========================================================================
   OVERLAY MUTE BUTTON (jQuery)
   ========================================================================== */
function initOverlayMute() {
  $('#overlayMuteBtn').on('click', function () {
    const overlayVideo = document.getElementById('overlay-video');
    const newMuted     = !overlayVideo.muted;
    overlayVideo.muted = newMuted;
    updateOverlayMuteIcon(newMuted);
  });
}

/**
 * Cập nhật icon nút loa của overlay video
 * @param {boolean} muted
 */
function updateOverlayMuteIcon(muted) {
  const $icon = $('#overlayMuteIcon');
  const $btn  = $('#overlayMuteBtn');

  if (muted) {
    $icon.removeClass('fa-volume-up').addClass('fa-volume-mute');
    $btn.removeClass('unmuted');
    $btn.attr('aria-label', 'Bật âm thanh');
  } else {
    $icon.removeClass('fa-volume-mute').addClass('fa-volume-up');
    $btn.addClass('unmuted');
    $btn.attr('aria-label', 'Tắt âm thanh');
  }
}

/* ==========================================================================
   SCROLLYTELLING — IntersectionObserver
   Thêm .active class → kích hoạt CSS @keyframes playerSlowFloat (8s)
   và transition trên .chapter-glass-card (900ms)
   ========================================================================== */
function initScrollytelling() {
  const chapters = document.querySelectorAll('.story-chapter');
  if (!chapters.length) return;

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        const idx = entry.target.getAttribute('data-chapter');
        updateProgressDot(idx);
      } else {
        entry.target.classList.remove('active');
      }
    });
  }, { root: null, rootMargin: '0px', threshold: 0.5 });

  chapters.forEach(function (ch) { observer.observe(ch); });
}

/* ==========================================================================
   PROGRESS DOT NAV
   ========================================================================== */
function initProgressNav() {
  $('.progress-dot').on('click', function () {
    const target = $(this).attr('data-target');
    const $section = $('#' + target);
    if ($section.length) {
      $section[0].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

function updateProgressDot(chapterIndex) {
  $('.progress-dot').removeClass('active');
  $('.progress-dot[data-target="chapter-' + chapterIndex + '"]').addClass('active');
}

/* ==========================================================================
   SCROLL HINT — Ẩn khi cuộn tới chapter 2
   ========================================================================== */
function initScrollHint() {
  const $hint       = $('#scrollHint');
  const secondChap  = document.getElementById('chapter-2');
  if (!$hint.length || !secondChap) return;

  let hintHidden = false;
  const hintObs  = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting && !hintHidden) {
      hintHidden = true;
      $hint.addClass('hidden');
      hintObs.disconnect();
    }
  }, { threshold: 0.1 });

  hintObs.observe(secondChap);
}
