// Makes every table.sortable sortable by clicking a column heading, and adds
// a search box above it. Rows in <tfoot> (totals) stay put at the bottom.
// Numbers ("1,210.1", "$2,003,479", "-0.6%", "01") and dates
// ("December 07, 1787") sort by value; "-" and empty cells always sort last.
(function () {
  var MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july',
                'august', 'september', 'october', 'november', 'december'];

  function key(text) {
    var t = text.replace(/\s+/g, ' ').trim();
    if (t === '' || t === '-' || t === '--') return null;
    var n = t.replace(/[$,%\s]/g, '');
    if (/^[-+]?\d*\.?\d+$/.test(n)) return parseFloat(n);
    var d = t.match(/^([A-Za-z]+) (\d{1,2}), ?(\d{4})$/);
    if (d && MONTHS.indexOf(d[1].toLowerCase()) >= 0) {
      return parseInt(d[3], 10) * 10000 + (MONTHS.indexOf(d[1].toLowerCase()) + 1) * 100 + parseInt(d[2], 10);
    }
    return t.toLowerCase();
  }

  function compare(a, b) {
    if (a === null || b === null) return a === b ? 0 : (a === null ? 1 : -1);
    if (typeof a === typeof b) return a < b ? -1 : a > b ? 1 : 0;
    return typeof a === 'number' ? -1 : 1;   // numbers before text
  }

  document.querySelectorAll('table.sortable').forEach(function (table) {
    var tbody = table.tBodies[0];
    var headers = table.tHead ? table.tHead.rows[0].cells : [];
    var rows = Array.prototype.slice.call(tbody.rows);
    rows.forEach(function (r, i) { r.dataset.order = i; });

    // search box
    var search = document.createElement('label');
    search.className = 'table-search';
    search.innerHTML = 'Search: <input type="search">';
    table.parentNode.insertBefore(search, table);
    search.querySelector('input').addEventListener('input', function () {
      var q = this.value.trim().toLowerCase();
      rows.forEach(function (r) {
        r.hidden = q !== '' && r.textContent.toLowerCase().indexOf(q) < 0;
      });
    });

    Array.prototype.forEach.call(headers, function (th, col) {
      th.tabIndex = 0;
      th.setAttribute('aria-sort', 'none');
      function sort() {
        var dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
        Array.prototype.forEach.call(headers, function (h) { h.setAttribute('aria-sort', 'none'); });
        th.setAttribute('aria-sort', dir);
        var keyed = rows.map(function (r) { return [key(r.cells[col] ? r.cells[col].textContent : ''), r]; });
        keyed.sort(function (x, y) {
          var c = compare(x[0], y[0]);
          if (x[0] !== null && y[0] !== null && dir === 'descending') c = -c;
          return c || x[1].dataset.order - y[1].dataset.order;
        });
        keyed.forEach(function (k) { tbody.appendChild(k[1]); });
      }
      th.addEventListener('click', sort);
      th.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sort(); }
      });
    });
  });
})();
