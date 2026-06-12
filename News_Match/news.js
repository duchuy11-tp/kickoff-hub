/**
 * KICKOFF HUB — News & Match Page JavaScript
 * Features: jQuery Filter (category), jQuery Search (realtime), result count
 */

$(document).ready(function () {

  /* ========================================================================
     CATEGORY FILTER (jQuery)
     Toggles visibility of .news-item elements based on [data-category].
     ======================================================================== */
  let currentFilter = 'all';
  let currentSearch = '';

  function applyFilters() {
    let visibleCount = 0;

    $('.news-item').each(function () {
      const $item    = $(this);
      const category = $item.attr('data-category') || '';
      const title    = $item.find('.news-item-title').text().toLowerCase();
      const excerpt  = $item.find('.news-item-excerpt').text().toLowerCase();

      const matchFilter = (currentFilter === 'all') || (category === currentFilter);
      const matchSearch = !currentSearch || title.includes(currentSearch) || excerpt.includes(currentSearch);

      if (matchFilter && matchSearch) {
        $item.removeClass('hidden').fadeIn(300);
        visibleCount++;
      } else {
        $item.addClass('hidden').hide();
      }
    });

    // Update count display
    $('#visibleCount').text(visibleCount);

    // Show/hide "no results" state
    if (visibleCount === 0) {
      $('#noResults').fadeIn(300);
    } else {
      $('#noResults').hide();
    }
  }

  // Category filter pills
  $('.filter-pill').on('click', function () {
    $('.filter-pill').removeClass('active');
    $(this).addClass('active');
    currentFilter = $(this).attr('data-filter');
    applyFilters();
  });

  // Real-time search with debounce (150ms) for performance
  let searchTimeout;
  $('#newsSearch').on('input', function () {
    clearTimeout(searchTimeout);
    const val = $(this).val().trim().toLowerCase();

    searchTimeout = setTimeout(function () {
      currentSearch = val;
      applyFilters();
    }, 150);
  });

  // "Clear filters" button in no-results state
  $('#clearFilters').on('click', function () {
    currentFilter = 'all';
    currentSearch = '';
    $('#newsSearch').val('');
    $('.filter-pill').removeClass('active');
    $('#filter-all').addClass('active');
    applyFilters();
  });

  // Run initial applyFilters to set count correctly
  applyFilters();

});
