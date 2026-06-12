/**
 * KICKOFF HUB — Home Page JavaScript (v2.1)
 * Features:
 *   1. Video Slider — chuyển slide mỗi 8 giây (fade transition)
 *   2. Mute / Unmute — jQuery toggle .prop('muted') cho tất cả video,
 *      đổi icon fa-volume-mute / fa-volume-up
 *   3. Countdown Timer — World Cup 2026 (11/06/2026)
 */

$(document).ready(function () {

  /* ========================================================================
     1. HERO VIDEO SLIDER
     Slide chỉ chuyển khi người dùng click (không tự động nhảy slide).
     Khi chuyển slide: pause video cũ, play video mới (nếu có src).
     ======================================================================== */
  let currentSlide = 0;
  const $slides    = $('.hero-video-slide');
  const $dots      = $('.slide-dot');
  const totalSlides = $slides.length;

  /**
   * Chuyển đến slide chỉ định.
   * @param {number} index - Chỉ số slide (0-based)
   */
  function goToSlide(index) {
    const $oldSlide = $slides.eq(currentSlide);
    const $newSlide = $slides.eq(index);
    const oldVideo  = $oldSlide.find('.hero-video')[0];
    const newVideo  = $newSlide.find('.hero-video')[0];

    // Pause video cũ
    if (oldVideo && !oldVideo.paused) {
      oldVideo.pause();
    }

    // Ẩn slide cũ, hiện slide mới
    $oldSlide.removeClass('active');
    $newSlide.addClass('active');

    // Cập nhật dot indicator
    $dots.removeClass('active');
    $dots.eq(index).addClass('active');

    currentSlide = index;

    // Play video mới (nếu có src đã được điền)
    if (newVideo && newVideo.src && newVideo.src !== window.location.href) {
      // Truyền trạng thái muted hiện tại
      newVideo.muted = getGlobalMutedState();
      newVideo.play().catch(function () {
        // Trình duyệt block autoplay — bỏ qua, video sẽ tự loop khi sẵn sàng
      });
    }
  }

  // Click vào dot indicator để chọn slide
  $dots.on('click', function () {
    const target = parseInt($(this).attr('data-target'), 10);
    if (target !== currentSlide) {
      goToSlide(target);
    }
  });

  // Play video đầu tiên khi trang load
  const $firstVideo = $slides.first().find('.hero-video');
  if ($firstVideo.length && $firstVideo[0].src && $firstVideo[0].src !== window.location.href) {
    $firstVideo[0].play().catch(function () {});
  }

  /* ========================================================================
     2. MUTE / UNMUTE BUTTON (jQuery)
     Trạng thái mặc định: muted = true (yêu cầu của trình duyệt cho autoplay)
     Icon mặc định: fa-volume-mute
     ======================================================================== */
  let isMuted = true; // trạng thái toàn cục

  /**
   * Lấy trạng thái muted hiện tại
   */
  function getGlobalMutedState() {
    return isMuted;
  }

  /**
   * Áp dụng trạng thái muted cho TẤT CẢ video trong slider
   */
  function applyMuteToAllVideos(muted) {
    $('.hero-video').each(function () {
      this.muted = muted;
      // Nếu video đang pause mà muốn unmute, đảm bảo play nếu đang là active slide
    });
  }

  /**
   * Cập nhật icon của nút theo trạng thái muted
   */
  function updateMuteIcon(muted) {
    const $icon = $('#heroMuteIcon');
    const $btn  = $('#heroMuteBtn');

    if (muted) {
      $icon.removeClass('fa-volume-up').addClass('fa-volume-mute');
      $btn.removeClass('unmuted');
      $btn.attr('title', 'Bật âm thanh');
    } else {
      $icon.removeClass('fa-volume-mute').addClass('fa-volume-up');
      $btn.addClass('unmuted');
      $btn.attr('title', 'Tắt âm thanh');
    }
  }

  // Click vào nút loa → toggle muted
  $('#heroMuteBtn').on('click', function () {
    isMuted = !isMuted;
    applyMuteToAllVideos(isMuted);
    updateMuteIcon(isMuted);
  });

  // Set icon ban đầu (muted)
  updateMuteIcon(true);

  /* ========================================================================
     3. COUNTDOWN TIMER — World Cup 2026
     Khai màn: 11/06/2026 19:00 (UTC+7)
     ======================================================================== */
  const WC_DATE = new Date('2026-06-11T19:00:00+07:00').getTime();

  function updateCountdown() {
    const now  = Date.now();
    const diff = WC_DATE - now;

    if (diff <= 0) {
      $('#cd-days').text('00');
      $('#cd-hours').text('00');
      $('#cd-mins').text('00');
      $('#cd-secs').text('00');
      $('.countdown-label').text('⚽ World Cup 2026 đang diễn ra!');
      clearInterval(countdownInterval);
      return;
    }

    const pad   = n => String(n).padStart(2, '0');
    const days  = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins  = Math.floor((diff % 3600000) / 60000);
    const secs  = Math.floor((diff % 60000) / 1000);

    $('#cd-days').text(pad(days));
    $('#cd-hours').text(pad(hours));
    $('#cd-mins').text(pad(mins));
    $('#cd-secs').text(pad(secs));
  }

  updateCountdown();
  const countdownInterval = setInterval(updateCountdown, 1000);

});
