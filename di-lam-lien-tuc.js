/* Thống kê chuỗi ngày đi làm liên tục - chỉ đọc dữ liệu chấm công. */
(function () {
  'use strict';
  function keyOf(name) { return String(name || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi-VN'); }
  function labelOf(name) { return typeof cleanEmployeeName === 'function' ? cleanEmployeeName(name) : String(name || ''); }
  function escapeHtml(value) {
    return typeof escHtml === 'function' ? escHtml(String(value)) : String(value).replace(/[&<>"']/g, function (c) {
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]);
    });
  }
  function isLeave(record) { return /nghỉ|\boff\b/i.test(String(record && record.shift || '').split('(')[0]); }
  function calculate(rows, selectedMonth) {
    var byEmployee = new Map(), latestDateInMonth = '', months = new Set();
    (Array.isArray(rows) ? rows : []).forEach(function (r) {
      if (!r || r.deleted || !r.employee || !/^\d{4}-\d{2}-\d{2}$/.test(String(r.date || ''))) return;
      var monthKey = String(r.date).slice(0, 7);
      months.add(monthKey);
      var name = String(r.employee).trim(), key = keyOf(name);
      if (!name) return;
      if (!byEmployee.has(key)) byEmployee.set(key, { name:name, days:new Map(), hasSelectedMonth:false });
      var person = byEmployee.get(key);
      if (monthKey === selectedMonth) {
        person.hasSelectedMonth = true;
        if (r.date > latestDateInMonth) latestDateInMonth = r.date;
      }
      var days = person.days;
      if (!days.has(r.date)) days.set(r.date, { work:false, leave:false });
      var day = days.get(r.date);
      if (isLeave(r)) day.leave = true; else day.work = true;
    });

    var result = [];
    var monthEnd = selectedMonth ? selectedMonth + '-31' : '9999-12-31';
    byEmployee.forEach(function (person) {
      // Chỉ hiển thị người có ít nhất một bản ghi trong tháng đang xem.
      if (!person.hasSelectedMonth) return;
      var streak = 0;
      Array.from(person.days.keys()).filter(function (date) { return date <= monthEnd; }).sort().forEach(function (date) {
        var day = person.days.get(date);
        // Nghỉ được ưu tiên nếu một ngày có cả bản ghi Nghỉ và đi làm.
        if (day.leave) streak = 0; else if (day.work) streak++;
      });
      if (streak > 0) {
        var leaveDates = Array.from(person.days.keys()).filter(function(date) {
          return date <= monthEnd && person.days.get(date).leave;
        }).sort();
        result.push({
          name:person.name,
          label:labelOf(person.name),
          days:streak,
          latestLeaveDate:leaveDates.length ? leaveDates[leaveDates.length - 1] : ''
        });
      }
    });
    if (!isAdmin && typeof getHiddenEmployees === 'function' && Array.isArray(emp)) {
      var hiddenIds = new Set(getHiddenEmployees().map(String));
      var hiddenKeys = new Set(emp.filter(function (e) { return e && hiddenIds.has(String(e.id)); }).map(function (e) { return keyOf(e.name); }));
      result = result.filter(function (r) { return !hiddenKeys.has(keyOf(r.name)); });
    }
    result.sort(function (a,b) { return b.days-a.days || a.label.localeCompare(b.label,'vi'); });
    return { rows:result, latestDate:latestDateInMonth, months:Array.from(months).sort() };
  }
  function monthLabel(value) {
    var parts = String(value || '').split('-');
    return parts.length === 2 ? 'Tháng ' + Number(parts[1]) + '/' + parts[0] : value;
  }
  window.renderConsecutiveWorkdays = function () {
    var table = document.getElementById('consecutiveWorkdaysTable');
    var summary = document.getElementById('consecutiveWorkdaysSummary');
    var monthSelect = document.getElementById('consecutiveWorkdaysMonth');
    var searchInput = document.getElementById('consecutiveWorkdaysSearch');
    if (!table || !summary) return;
    var rows = typeof L === 'function' ? L(REC_KEY, []) : [];
    var allMonths = Array.from(new Set((Array.isArray(rows) ? rows : []).filter(function(r) {
      return r && !r.deleted && r.employee && /^\d{4}-\d{2}-\d{2}$/.test(String(r.date || ''));
    }).map(function(r) { return String(r.date).slice(0,7); }))).sort();
    if (!allMonths.length) {
      summary.textContent='Chưa có dữ liệu chấm công để thống kê.';
      table.innerHTML='';
      if (monthSelect) monthSelect.innerHTML='<option value="">Chưa có tháng dữ liệu</option>';
      return;
    }
    var selectedMonth = monthSelect && monthSelect.value;
    if (!selectedMonth || allMonths.indexOf(selectedMonth) === -1) selectedMonth = allMonths[allMonths.length - 1];
    if (monthSelect) {
      monthSelect.innerHTML = allMonths.slice().reverse().map(function(m) {
        return '<option value="'+m+'">'+monthLabel(m)+'</option>';
      }).join('');
      monthSelect.value = selectedMonth;
    }
    var calculated = calculate(rows, selectedMonth);
    if (!calculated.latestDate) {
      summary.textContent = monthLabel(selectedMonth) + ' · Không có dữ liệu chấm công trong tháng này.';
      table.innerHTML='';
      return;
    }
    var allResults = calculated.rows;
    var query = searchInput ? keyOf(searchInput.value) : '';
    var visibleResults = query ? allResults.filter(function(person) {
      return keyOf(person.label).indexOf(query) !== -1 || keyOf(person.name).indexOf(query) !== -1;
    }) : allResults;
    summary.textContent = monthLabel(selectedMonth) + ' · Dữ liệu đến ngày ' + calculated.latestDate.split('-').reverse().join('/') + ' · Hiển thị ' + visibleResults.length + '/' + allResults.length + ' nhân viên.';
    if (!visibleResults.length) {
      table.innerHTML='<div class="muted" style="padding:20px;text-align:center">' + (query ? 'Không tìm thấy nhân viên phù hợp.' : 'Không có nhân viên nào còn chuỗi đi làm liên tục trong tháng này.') + '</div>';
      return;
    }
    var html='<table class="workdays-table"><thead><tr><th>STT</th><th>Nhân viên</th><th class="workdays-number">Số ngày liên tục</th></tr></thead><tbody>';
    visibleResults.forEach(function (person,i) {
      html += '<tr class="consecutive-employee-row" data-employee-key="'+escapeHtml(keyOf(person.name))+'" tabindex="0" role="button" aria-label="Xem ngày nghỉ gần nhất của '+escapeHtml(person.label)+'"><td>'+(i+1)+'</td><td>'+escapeHtml(person.label)+'</td><td class="workdays-number workdays-total">'+person.days+' ngày</td></tr>';
    });
    table.innerHTML=html+'</tbody></table>';
    function showLeaveInfo(row) {
      var person = visibleResults.find(function(item) { return keyOf(item.name) === row.getAttribute('data-employee-key'); });
      if (!person) return;
      var leaveText = person.latestLeaveDate
        ? person.latestLeaveDate.split('-').reverse().join('/')
        : 'Chưa tìm thấy bản ghi Nghỉ trong dữ liệu chấm công hiện có.';
      var message = 'Nhân viên: ' + person.label + '\\nNgày nghỉ gần nhất: ' + leaveText +
        (person.latestLeaveDate ? '\\n\\nNgày được xác định từ bản ghi có ca làm là “Nghỉ”, tính đến hết ' + monthLabel(selectedMonth) + '.' : '');
      if (typeof showAlert === 'function') showAlert(message, 'Ngày nghỉ gần nhất');
      else window.alert(message);
    }
    Array.from(table.querySelectorAll('.consecutive-employee-row')).forEach(function(row) {
      row.addEventListener('click', function() { showLeaveInfo(row); });
      row.addEventListener('keydown', function(event) {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showLeaveInfo(row); }
      });
    });
  };
  window.CHAMCONG_CONSECUTIVE_WORKDAYS_VERSION='20261217-consecutive-v4-latest-leave';
})();
