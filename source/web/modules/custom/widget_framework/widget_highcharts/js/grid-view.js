
function addPaddingToDataCells(table) {
  (function ($) {
    $(table).find("th").each(function (i, val) {
      if ($(this).hasClass("number")) {
        var colwidth = $(this).find("span").width();
        var maxDataWidth = 0;
        $(table).find("tr td:nth-child(" + (i + 1) + ")").each(
          function () {
            if (maxDataWidth < $(this).find("div").width()) {
              maxDataWidth = $(this).find("div").width();
            }
          }
        );
        if ((colwidth - maxDataWidth) / 2 > 1) {
          $(table).find("tr td:nth-child(" + (i + 1) + ") div").css("margin-right", Math.floor((colwidth - maxDataWidth) / 2) + "px");
        }
      }
    });

    $(".DTFC_LeftHeadWrapper table").find("th").each(function (i, val) {
      if ($(this).hasClass("number")) {
        var colwidth = $(this).find("div").width();
        var maxDataWidth = 0;
        $(".DTFC_LeftBodyWrapper table").find("tr td:nth-child(" + (i + 1) + ")").each(
          function () {
            if (maxDataWidth < $(this).find("div").width()) {
              maxDataWidth = $(this).find("div").width();
            }
          }
        );
        if ((colwidth - maxDataWidth) / 2 > 1) {
          $(".DTFC_LeftBodyWrapper table").find("tr td:nth-child(" + (i + 1) + ") div").css("margin-right", Math.floor((colwidth - maxDataWidth) / 2) + "px");
        }
      }
    });

    $(".dataTables_scrollHeadInner table").find("th").each(function (i, val) {
      if ($(this).hasClass("number")) {
        var colwidth = $(this).find("div").width();
        var maxDataWidth = 0;
        $(".dataTables_scrollBody table").find("tr td:nth-child(" + (i + 1) + ")").each(
          function () {
            if (maxDataWidth < $(this).find("div").width()) {
              maxDataWidth = $(this).find("div").width();
            }
          }
        );
        if ((colwidth - maxDataWidth) / 2 > 1) {
          $(".dataTables_scrollBody table").find("tr td:nth-child(" + (i + 1) + ") div").css("margin-right", Math.floor((colwidth - maxDataWidth) / 2) + "px");
        }
      }
    });
  }(jQuery));
}

function custom_number_format(number) {
  if (number == null || number == '') {
    return '$0.00';
  }

  var decimal_digits = 2;
  var prefix = '$';

  var thousands = 1000;
  var millions = thousands * 1000;
  var billions = millions * 1000;
  var trillions = billions * 1000;
  var formattedNumber = '';

  var absNumber = Math.abs(number);

  if (absNumber >= trillions) {
    formattedNumber = prefix + addCommas((absNumber / trillions).toFixed(decimal_digits)) + 'T';
  }
  else if (absNumber >= billions) {
    formattedNumber = prefix + addCommas((absNumber / billions).toFixed(decimal_digits)) + 'B';
  }
  else if (absNumber >= millions) {
    formattedNumber = prefix + addCommas((absNumber / millions).toFixed(decimal_digits)) + 'M';
  }
  else if (absNumber >= thousands) {
    formattedNumber = prefix + addCommas((absNumber / thousands).toFixed(decimal_digits)) + 'K';
  }
  else {
    formattedNumber = prefix + addCommas(absNumber.toFixed(decimal_digits));
  }
  return (number < 0) ? ('-' + formattedNumber) : formattedNumber;
}

function addCommas(nStr) {
  nStr += '';
  var c = nStr.split(',');
  nStr = c.join('');
  var x = nStr.split('.');
  var x1 = x[0];
  var x2 = x.length > 1 ? '.' + x[1] : '';
  var rgx = /(\d+)(\d{3})/;
  while (rgx.test(x1)) {
    x1 = x1.replace(rgx, '$1' + ',' + '$2');
  }
  return x1 + x2;
}

(function ($) {

  Drupal.behaviors.exportGridTransactions = {
    attach: function (context, settings) {
      $('span.grid_export').off().on("click", function () {
        var nodeId = $(this).attr('exportid');
        var oSettings = $('#table_' + nodeId).dataTable().fnSettings();

        var url = '/export/grid/transactions/' + nodeId;
        var inputs = "<input type='hidden' name='refURL' value='" + (oSettings.sAjaxSource != null ? oSettings.sAjaxSource : oSettings.oInit.sAltAjaxSource) + "'/>"
          + "<input type='hidden' name='iDisplayStart' value='" + oSettings._iDisplayStart + "'/>"
          + "<input type='hidden' name='iDisplayLength' value='" + oSettings._iDisplayLength + "'/>"
          + "<input type='hidden' name='node' value='" + nodeId + "'/>";

        if (oSettings.oFeatures.bSort !== false) {
          var iCounter = 0;

          var aaSort = (oSettings.aaSortingFixed !== null) ?
            oSettings.aaSortingFixed.concat(oSettings.aaSorting) :
            oSettings.aaSorting.slice();

          for (var i = 0; i < aaSort.length; i++) {
            var aDataSort = oSettings.aoColumns[aaSort[i][0]].aDataSort;

            for (var j = 0; j < aDataSort.length; j++) {
              inputs = inputs + "<input type='hidden' name='iSortCol_" + iCounter + "' value='" + aDataSort[j] + "'/>";
              inputs = inputs + "<input type='hidden' name='sSortDir_" + iCounter + "' value='" + aaSort[i][1] + "'/>";
              iCounter++;
            }
          }
          inputs = inputs + "<input type='hidden' name='iSortingCols' value='" + iCounter + "'/>";
        }

        $('<form action="' + url + '" method="get">' + inputs + '</form>').appendTo('body').submit().remove();
      });
    }
  };

  Drupal.behaviors.printGridTransactions = {
    attach: function (context, settings) {
      $(once('span_grid_print', 'span.grid_print', context)).on("click", function () {
        let url = new URL(window.location.href);
        url.searchParams.set('print', '');
        window.open(decodeURIComponent(url.href.replace(/=$/, '')));
      });
    }
  };

  // Print page on load.
  $(function () {
    let url = new URL(window.location.href);
    if (url.searchParams.has('print')) {
      window.print();
    }
  });

  // Keyboard accessibility for Printer Friendly Version and Export.
  Drupal.behaviors.gridKeyboardAccessibility = {
    attach: function (context) {
      $(once(
        'grid-keyboard-accessibility',
        'span.grid_print, span.grid_export',
        context
      )).each(function () {
        $(this).attr({
          'tabindex': '0',
          'role': 'button'
        });
      }).on('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          $(this).trigger('click');
        }
      });
    }
  };

})(jQuery);


// Generic accessibility for all Grid View table headers.
(function ($, Drupal) {

  function updateGridHeaders(table) {
    var $table = $(table);
    var $wrapper = $table.closest('.dataTables_wrapper');

    var $headers = $table.find('thead th');

    // Include DataTables-generated scrolling headers.
    if ($wrapper.length) {
      $headers = $headers.add(
        $wrapper.find('.dataTables_scrollHead thead th')
      );
    }

    $headers.each(function () {
      var $header = $(this);

      // Extract visible header text.
      var headerText = $header.text()
        .replace(/\u00a0/g, '')
        .replace(/&nbsp;/gi, '')
        .trim();

      // Remove empty/decorative headers from Tab navigation.
      if (!headerText) {
        $header.attr('tabindex', '-1');
        return;
      }

      // Only sortable headers should receive a Tab stop.
      if (!$header.is('.sorting, .sorting_asc, .sorting_desc')) {
        return;
      }

      // Avoid duplicate tab stops for nested interactive controls.
      if ($header.find(
        'a, button, input, select, [tabindex="0"]'
      ).length) {
        return;
      }

      $header.attr('tabindex', '0');
    });
  }

  Drupal.behaviors.gridViewHeaderAccessibility = {
    attach: function (context) {

      // Apply to all Grid View tables.
      $('table.chart-grid-view-table').each(function () {
        updateGridHeaders(this);
      });

      // Reapply after DataTables initialization and redraw.
      $(document)
        .off('.gridViewHeaderAccessibility')
        .on(
          'init.dt.gridViewHeaderAccessibility ' +
          'draw.dt.gridViewHeaderAccessibility ' +
          'column-visibility.dt.gridViewHeaderAccessibility',
          function (event, settings) {
            if (settings && settings.nTable &&
              $(settings.nTable).hasClass('chart-grid-view-table')) {
              updateGridHeaders(settings.nTable);
            }
          }
        );

      // Keyboard activation for sortable headers.
      $(document)
        .off('keydown.gridViewHeaderAccessibility')
        .on(
          'keydown.gridViewHeaderAccessibility',
          'table.chart-grid-view-table thead th.sorting, ' +
          'table.chart-grid-view-table thead th.sorting_asc, ' +
          'table.chart-grid-view-table thead th.sorting_desc',
          function (event) {
            if ((event.key === 'Enter' || event.key === ' ') &&
              $(this).attr('tabindex') === '0' &&
              !$(event.target).is('a, button, input, select')) {

              event.preventDefault();

              // DataTables handles sorting through its existing click handler.
              $(this).trigger('click');
            }
          }
        );

      // Visible keyboard focus without changing the normal grid appearance.
      $(document)
        .off('focusin.gridViewHeaderFocus focusout.gridViewHeaderFocus')
        .on(
          'focusin.gridViewHeaderFocus',
          'table.chart-grid-view-table thead th[tabindex="0"]',
          function () {
            $(this).css({
              'outline': '3px solid #0066CC',
              'outline-offset': '-3px'
            });

            $(this).children('div').css({
              'box-shadow': 'inset 0 0 0 3px #0066CC'
            });
          }
        )
        .on(
          'focusout.gridViewHeaderFocus',
          'table.chart-grid-view-table thead th[tabindex="0"]',
          function () {
            $(this).css({
              'outline': '',
              'outline-offset': ''
            });

            $(this).children('div').css({
              'box-shadow': ''
            });
          }
        );
    }
  };

})(jQuery, Drupal);
