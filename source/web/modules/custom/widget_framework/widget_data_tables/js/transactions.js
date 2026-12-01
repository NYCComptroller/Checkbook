
/**
 * Functions to adjust url parameters
 *
 * @param {String} cUrl Current URL
 * @param {String} name Parameter name
 * @param {String} value Paramete value
 * @returns {String} Return updated url
 */
function adjustUrlParameter(cUrl, name, value) {
  var cUrlArray = cUrl.split('/');
  var nameIndex = jQuery.inArray(name, cUrlArray);
  value = replaceAllOccurrences("/", "__", value);
  value = replaceAllOccurrences("%2F", encodeURIComponent("__"), value);
  value = replaceAllOccurrences(":", "@Q", value);
  value = replaceAllOccurrences("%3A", encodeURIComponent("@Q"), value);

  if (nameIndex == -1) {//add
    if (value != null && value.length > 0) {
      cUrlArray.splice((cUrlArray.length + 1), 2, name, value);
    }
  } else if (value != null && value.length > 0) {//update
    cUrlArray[(nameIndex + 1)] = value;
  } else if (value == null || value.length == 0) {//remove
    cUrlArray.splice(nameIndex, 1);//name
    cUrlArray.splice(nameIndex, 1);//value
  }
  var newUrl = cUrlArray.join('/');
  return newUrl;
}

/**
 * Function to get name of filter
 *
 * @param {String} filterName
 */
function getNamedFilterCriteria(filterName){
  var filterId = '';
  var filterUrlValue = '';

  var facetId = document.getElementById(filterName);
  var oFilterIds = document.getElementsByName(filterName);
  if (!eval(oFilterIds)) {
    return filterId;
  }

  // Get facet parameter value from URL.
  if (facetId) {
    var filterUrlParam = facetId.getAttribute('title');
    var url = oTable.fnSettings().sAjaxSource;
    var urlParts = url.split('/');
    var index = urlParts.indexOf(filterUrlParam);
    if (index >= 0 && index < urlParts.length - 1) {
      filterUrlValue = urlParts[index + 1];
    }
    var filterUrlValues = filterUrlValue.split('~');
  }

  // Get the new facet selected values.
  for (var i = 0; i < oFilterIds.length; i++) {
    if (oFilterIds[i].checked && filterUrlValues.indexOf(oFilterIds[i].value) == -1) {
      if (filterId.length > 0) {
        filterId = filterId  + '~' + oFilterIds[i].value;
      } else {
        filterId = oFilterIds[i].value;
      }
    }
  }

  // Append the selected filter values to URL value.
  if (filterUrlValue != '') {
    if (filterId != '') {
      filterId = filterUrlValue +'~'+ filterId;
    } else {
      return filterUrlValue;
    }
  }
  return filterId;
}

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
      }
    );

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
      }
    );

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

/**
 * Function to apply table filters
 */
function applyTableListFilters(){
  jQuery('input[type=checkbox]').attr("disabled", true);
  var cUrl = prepareTableListFilterUrl();

  oTable.fnSettings().sAjaxSource = cUrl;
  oTable.fnClearTable(0);
  oTable.fnDraw();
  jQuery(document).ajaxComplete(function(event, xhr, settings) {
    var str = '/dashboard_platform/data_tables_list/ajax_data/node/';
    if (settings.url.toLowerCase().indexOf(str) >= 0){
      setTimeout(function(){fnCustomInitCompleteReload();}, 500);}
  });

  reloadSidebar(cUrl);
}

function fnCustomInitCompleteReload() {

  var topSpacing = 0;
  var tableOffsetTop = jQuery('.dataTables_scroll').offset().top;
  var tableHeight = jQuery('.dataTables_scroll').height();
  var docHeight = jQuery(document).height();
  var bottomSpacing = docHeight - (tableOffsetTop + tableHeight)  ;
  // Get Datasource value
  var url = oTable.fnSettings().sAjaxSource;
  var urlParts = url.split('/');
  var index = urlParts.indexOf('datasource');
  var UrlValue = urlParts[index + 1];

  jQuery('.dataTables_scrollHead').unstick();
  jQuery('.dataTables_scrollHead').css('overflow','hidden');

  // Scroll bar only when datasource is checkbook_nycha for payroll
  if (UrlValue != null && UrlValue == 'checkbook_nycha') {
    //NYCCHKBK-9146:Enable THEAD scroll bars for NYCHA Transactions Table
    jQuery('#table_979_wrapper .dataTables_scrollHead').css('overflow', 'auto');
    jQuery('#table_1012_wrapper .dataTables_scrollHead').css('overflow', 'auto');
    jQuery('#table_1034_wrapper .dataTables_scrollHead').css('overflow', 'auto');
    jQuery('#table_1051_wrapper .dataTables_scrollHead').css('overflow', 'auto');
    jQuery('#table_317_wrapper .dataTables_scrollHead').css('overflow', 'auto');
    jQuery('#table_330_wrapper .dataTables_scrollHead').css('overflow', 'auto');
    jQuery('#table_336_wrapper .dataTables_scrollHead').css('overflow', 'auto');
    jQuery('#table_886_wrapper .dataTables_scrollHead').css('overflow', 'auto');
  }

  jQuery('.dataTables_scrollHead').sticky({ 'topSpacing': topSpacing , 'bottomSpacing': bottomSpacing, getWidthFrom:'.dataTables_scroll' });
  jQuery('.dataTables_scrollHead').sticky('update');

  if(jQuery('.DTFC_ScrollWrapper') && jQuery('.DTFC_ScrollWrapper').offset()) {
    jQuery('.DTFC_LeftHeadWrapper').unstick();
    jQuery('.DTFC_LeftHeadWrapper').sticky({ 'topSpacing': topSpacing , 'bottomSpacing': bottomSpacing, getWidthFrom:'.DTFC_LeftWrapper' });
    jQuery('.DTFC_LeftHeadWrapper').sticky('update');
  }
  jQuery('.dataTables_scrollHead').scrollLeft(0);
  jQuery('.dataTables_scrollBody').scrollLeft(0);
}

function applyTableListFiltersAutocomplete(label, field){
  var cUrl = prepareTableListFilterUrl();
  var value = replaceAllOccurrences('/', '__', label.item.value);
  value = replaceAllOccurrences('%2F', encodeURIComponent('__'), value);
  value = replaceAllOccurrences('%3A', encodeURIComponent('@Q'), value);
  cUrl = updateURLForTableListFilters(cUrl, jQuery(field).attr("name"), value);

  oTable.fnSettings().sAjaxSource = cUrl;
  oTable.fnClearTable(0);
  oTable.fnDraw();
  reloadSidebar(cUrl);
}

function updateURLForTableListFilters(cUrl, id, value){

  //var reg = /agency\/[^\/]*/
  var reg = new RegExp( id + "\/[^\/]*" );
  var matches = cUrl.match(reg);
  if(matches != null && matches.length > 0  ){
    cUrl = cUrl.replace(reg,matches[0] + '~' + value);
  }else{
    cUrl = cUrl + '/' + id + '/'+value;
  }

  return cUrl;
}

(function ($) {
  $(document).on("click", '.styled',
    function (event) {
      if($(this).is(':checked')){
        $(this).parent().parent().find('.results').addClass('active');
      }else{
        $(this).parent().parent().find('.results').removeClass('active');
      }
    }
  );

  $(document).on('ajaxStop', function() {
    if (typeof addExpandBottomContURL == 'function') {
      addExpandBottomContURL();
    }
  })
}(jQuery));

/** Replacing all occurrences of a pattern in a string
 * @param {String} find pattern to be replaced
 * @param {string} replace new pattern
 * @param {string} str subject
 */
function replaceAllOccurrences(find, replace, str) {
  //This function should handle null/empty strings
  if (str == null || str.length === 0)
    return str;
  else
    return str.replace(new RegExp(find, 'g'), replace);
}

(function ($) {
  'use strict';

  function addHiddenText($header, text) {
    if (text && !$header.text().trim()) {
      $header.append(
        $('<span>', {
          class: 'visually-hidden',
          text: text
        })
      );
    }
  }

  function getColumnName($header, settings) {
    let ariaLabel = ($header.attr('aria-label') || '').trim();
    let columnName = ariaLabel.split(':')[0].trim();
    let columnIndex = $header.index();

    if (!columnName && settings &&
      settings.aoColumns[columnIndex]) {
      let column = settings.aoColumns[columnIndex];

      columnName = $('<div>')
        .html(column.sTitle || '')
        .text()
        .trim();

      if (!columnName && column.sName) {
        columnName = column.sName.trim();
      }

      if (!columnName && column.nTh) {
        columnName = $(column.nTh).text().trim();
      }
    }

    return columnName;
  }

  function isEmptyColumn($table, $wrapper, columnIndex) {
    let $rows = $wrapper.find(
      '.dataTables_scrollBody tbody tr'
    );

    if (!$rows.length) {
      $rows = $table.find('tbody tr');
    }

    if (!$rows.length) {
      return false;
    }

    let hasContent = false;
    let checked = 0;

    $rows.each(function () {
      let $cell = $(this).children('td, th').eq(columnIndex);

      if (!$cell.length) {
        return;
      }

      checked++;

      if ($cell.text().trim() ||
        $cell.find(
          'a, button, input, select, textarea, ' +
          '[role], [tabindex], img, svg'
        ).length) {
        hasContent = true;
        return false;
      }
    });

    return checked > 0 && !hasContent;
  }

  /**
   * Fix keyboard accessibility for DataTables scrollable regions.
   * WCAG 2.1.1 - Keyboard.
   */
  function fixScrollableRegions($wrapper) {
    $wrapper.find('.dataTables_scrollBody').each(function () {
      let $region = $(this);

      // Make the scrollable region keyboard focusable.
      if (!$region.is('[tabindex]')) {
        $region.attr('tabindex', '0');
      }

      // Provide an accessible name if one does not exist.
      if (!$region.attr('aria-label') &&
        !$region.attr('aria-labelledby')) {

        let $table = $region.find('table').first();
        let labelledBy = $table.attr('aria-labelledby');
        let tableLabel = $table.attr('aria-label');

        if (labelledBy &&
          document.getElementById(labelledBy)) {
          $region.attr('aria-labelledby', labelledBy);
        }
        else if (tableLabel) {
          $region.attr('aria-label', tableLabel);
        }
        else {
          let headingText = $wrapper
            .closest('.node-widget')
            .find('.tableHeader h2')
            .first()
            .text()
            .replace(/\s+/g, ' ')
            .trim();

          $region.attr(
            'aria-label',
            headingText || 'Scrollable data table'
          );
        }
      }
    });
  }

  function fixTableAccessibility(context) {
    let $context = $(context || document);
    let $tables = $context.is('table.dataTable')
      ? $context
      : $context.find('table.dataTable');

    $tables.each(function () {
      let $table = $(this);
      let $wrapper = $table.closest('.dataTables_wrapper');

      if (!$wrapper.length) {
        return;
      }

      // Fix keyboard accessibility for scrollable DataTables.
      fixScrollableRegions($wrapper);

      let settings = $.fn.dataTable.isDataTable(this)
        ? $table.DataTable().settings()[0]
        : null;

      // Remove invalid pagination ARIA attributes.
      $wrapper.find(
        '.dataTables_paginate .paginate_button[aria-role]'
      ).removeAttr('aria-role');

      // Fix empty decorative double headers.
      $wrapper.find('thead th.doubleHeader').each(function () {
        let $header = $(this);

        if (!$header.text().trim()) {
          $header.attr('role', 'presentation');
        }
      });

      // Add screen-reader text to expander headers.
      $wrapper.find('thead th.expander').each(function () {
        let $header = $(this);

        addHiddenText($header, 'Row details');
        $header.removeAttr('aria-label');
      });

      // Fix sortable and non-sortable column headers.
      $wrapper.find('thead th')
        .not('.doubleHeader, .expander')
        .each(function () {
          let $header = $(this);

          // Expose existing header text.
          $header.find(
            '.datatable-col-label[aria-hidden="true"]'
          ).filter(function () {
            return $(this).text().trim() !== '' &&
              !$(this).hasClass(
                'datatable-col-label-part-arrow'
              );
          }).removeAttr('aria-hidden');

          // Keep decorative sorting arrows hidden.
          $header.find('.datatable-col-label-part-arrow')
            .attr('aria-hidden', 'true');

          // Skip headers with existing text.
          if ($header.text().trim()) {
            return;
          }

          // Get the column name from DataTables.
          let columnName = getColumnName($header, settings);

          if (columnName) {
            addHiddenText($header, columnName);
            $header.removeAttr('role');
            return;
          }

          let columnIndex = $header.index();

          let isSortable =
            $header.hasClass('sorting') ||
            $header.hasClass('sorting_asc') ||
            $header.hasClass('sorting_desc');

          // Handle empty sortable headers.
          if (isSortable) {
            addHiddenText($header, 'Sortable column');
            $header.removeAttr('role');
            return;
          }

          // Handle empty non-sortable spacer headers.
          if ($header.hasClass('sorting_disabled')) {
            if (isEmptyColumn($table, $wrapper, columnIndex)) {
              addHiddenText($header, 'Spacer column');
              $header.removeAttr('role');
            }
            return;
          }

          // Handle explicitly decorative headers.
          if ($header.hasClass('decorative-header') ||
            $header.attr('data-decorative') === 'true') {
            $header.attr('role', 'presentation');
            $header.removeAttr('aria-label');
          }
        });
    });
  }

  // Apply fixes after DataTables initialization.
  $(document).on('init.dt', function (event, settings) {
    fixTableAccessibility(settings.nTable);
  });

  // Apply fixes after DataTables redraw.
  $(document).on('draw.dt', function (event, settings) {
    fixTableAccessibility(settings.nTable);
  });

  // Apply fixes to existing tables on page load.
  $(function () {
    $('table.dataTable').each(function () {
      fixTableAccessibility(this);
    });
  });

})(jQuery);
