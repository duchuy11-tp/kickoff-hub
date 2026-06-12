/**
 * KICKOFF HUB — Contact Page JavaScript
 * Features:
 *   - jQuery Validate: custom rules for all 5 fields
 *   - EmailJS: sends form data WITHOUT page reload
 *   - Loading state: disable submit + show animated dots
 *   - Success/Error feedback with inline message
 */

/* ==========================================================================
   CONFIG — Replace with your real EmailJS credentials
   Get them from https://www.emailjs.com/
   ========================================================================== */
const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';   // e.g., 'service_abc123'
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';  // e.g., 'template_xyz456'

/* ==========================================================================
   JQUERY VALIDATE — Custom validation rules and messages
   Using jquery-validate plugin (loaded in contact.html)
   ========================================================================== */
$(document).ready(function () {

  // Custom Vietnamese phone validator
  $.validator.addMethod('phoneVN', function (value, element) {
    // Accepts: 10-digit starting with 0, or +84 format
    return this.optional(element) || /^(0|\+84)[0-9]{9}$/.test(value.replace(/\s/g, ''));
  }, 'Số điện thoại không hợp lệ (10 chữ số, bắt đầu bằng 0).');

  // Custom score prediction format validator (loose check)
  $.validator.addMethod('scoreFormat', function (value, element) {
    return this.optional(element) || value.trim().length >= 3;
  }, 'Vui lòng nhập dự đoán hợp lệ (VD: Argentina 2 – 1 Brazil).');

  // Initialize jQuery Validate
  $('#contactForm').validate({
    errorClass:   'is-invalid',
    validClass:   'is-valid',
    errorElement: 'span',

    // Validation Rules
    rules: {
      user_name: {
        required:  true,
        minlength: 2,
        maxlength: 60,
      },
      user_email: {
        required: true,
        email:    true,
      },
      user_phone: {
        required: true,
        phoneVN:  true,
      },
      score_predict: {
        required:    true,
        scoreFormat: true,
      },
      message: {
        required:  true,
        minlength: 10,
        maxlength: 1000,
      },
    },

    // Vietnamese Error Messages
    messages: {
      user_name: {
        required:  'Vui lòng nhập họ và tên của bạn.',
        minlength: 'Tên phải có ít nhất 2 ký tự.',
        maxlength: 'Tên không quá 60 ký tự.',
      },
      user_email: {
        required: 'Vui lòng nhập địa chỉ email.',
        email:    'Định dạng email không hợp lệ. (VD: ten@email.com)',
      },
      user_phone: {
        required: 'Vui lòng nhập số điện thoại.',
      },
      score_predict: {
        required: 'Vui lòng nhập dự đoán tỉ số chung kết.',
      },
      message: {
        required:  'Vui lòng nhập nội dung tin nhắn.',
        minlength: 'Nội dung phải có ít nhất 10 ký tự.',
        maxlength: 'Nội dung không quá 1000 ký tự.',
      },
    },

    // Attach error messages to the corresponding .field-error span
    errorPlacement: function (error, element) {
      const fieldId = element.attr('id');
      const errorId = '#error-' + fieldId.replace('user', '').replace('User', '').replace('score', 'score').replace('Score', 'score').toLowerCase();

      // Build the error ID from field IDs
      const errorMap = {
        'userName':     '#error-name',
        'userEmail':    '#error-email',
        'userPhone':    '#error-phone',
        'scorePredict': '#error-score',
        'userMessage':  '#error-message',
      };

      const targetId = errorMap[fieldId] || null;
      if (targetId) {
        $(targetId).text(error.text());
      } else {
        error.insertAfter(element);
      }
    },

    // Clear error span on element becoming valid
    success: function (label, element) {
      const fieldId  = $(element).attr('id');
      const errorMap = {
        'userName':     '#error-name',
        'userEmail':    '#error-email',
        'userPhone':    '#error-phone',
        'scorePredict': '#error-score',
        'userMessage':  '#error-message',
      };
      const targetId = errorMap[fieldId];
      if (targetId) $(targetId).text('');
    },

    // Submit Handler — called ONLY when form is valid
    submitHandler: function (form) {
      sendWithEmailJS(form);
    },
  });

});

/* ==========================================================================
   EMAILJS SEND FUNCTION
   Sends form data asynchronously — NO page reload.
   ========================================================================== */
function sendWithEmailJS(form) {
  const $btn    = $('#submitBtn');
  const $text   = $btn.find('.submit-text');
  const $loader = $btn.find('#submitLoader');
  const $fb     = $('#formFeedback');

  // Set loading state
  $btn.prop('disabled', true);
  $text.hide();
  $loader.css('display', 'flex');
  $fb.hide().removeClass('success error');

  // Send via EmailJS
  emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form)
    .then(function (response) {
      console.log('[EmailJS] SUCCESS:', response.status, response.text);

      // Show success message
      $fb
        .addClass('success')
        .text('⚡ Tin nhắn đã được gửi thành công! Chúng tôi sẽ phản hồi trong 24 giờ.')
        .fadeIn(400);

      // Reset form
      $(form)[0].reset();
      $('#contactForm').validate().resetForm();
      $('.field-input').removeClass('is-valid is-invalid');
      $('.field-error').text('');

    })
    .catch(function (error) {
      console.warn('[EmailJS] FAILED — possibly no real credentials yet:', error);

      // Check if it's a config issue (no real keys) vs real error
      if (EMAILJS_SERVICE_ID === 'YOUR_SERVICE_ID') {
        // Demo mode: simulate success (for testing without real EmailJS account)
        $fb
          .addClass('success')
          .text('✅ [Demo Mode] Form hợp lệ! Cấu hình EmailJS để gửi email thật. Xem hướng dẫn trong contact.html.')
          .fadeIn(400);
        $(form)[0].reset();
        $('#contactForm').validate().resetForm();
        $('.field-input').removeClass('is-valid is-invalid');
        $('.field-error').text('');
      } else {
        // Real error
        $fb
          .addClass('error')
          .text('❌ Gửi tin nhắn thất bại. Vui lòng thử lại sau hoặc liên hệ trực tiếp qua email.')
          .fadeIn(400);
      }
    })
    .finally(function () {
      // Reset button state
      $btn.prop('disabled', false);
      $text.show();
      $loader.hide();
    });
}
