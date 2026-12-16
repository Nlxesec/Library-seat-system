// =====================================================
// ui.js — pieces shared by every page
// (icons, header, menu, status bar, legend, seat row, timer)
// =====================================================

// Icons: only the inside of an <svg> (drawn with lines)
const ICON = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  alerts: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 4 5.6 4 9s-1.4 6.4-4 9c-2.6-2.6-4-5.6-4-9s1.4-6.4 4-9z"/>'
};

// Builds an <svg> icon of the given size
function svg(path, size) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:' + size + 'px;height:' + size + 'px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none">' + path + '</svg>';
}

// ---------- Header, menu and banner ----------

// Which menu item is highlighted on each page
const NAV_OF_PAGE = { home: 'home', report: 'home', map: 'map', seat: 'map', alerts: 'alerts' };

// The menu (4 links). The bell shows a red dot when there are unread alerts.
function drawNav() {
  const current = NAV_OF_PAGE[PAGE];
  const items = [
    { icon: 'home', text: 'หน้าแรก', href: 'index.html' },
    { icon: 'map', text: 'แผนผัง', href: 'map.html' },
    { icon: 'alerts', text: 'แจ้งเตือน', href: 'notifications.html' }
  ];

  let html = '<div class="nav-in">';
  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    html = html + '<a href="' + item.href + '"';
    if (item.icon === current) {
      html = html + ' aria-current="page"';
    }
    html = html + '>' + svg(ICON[item.icon], 22);

    // The bell gets a red dot when there are unread alerts
    if (item.icon === 'alerts' && unread > 0) {
      html = html + '<span class="badge" aria-label="ยังไม่ได้อ่าน ' + unread + '"></span>';
    }
    html = html + '<span>' + item.text + '</span></a>';
  }
  html = html + '</div>';
  document.getElementById('nav').innerHTML = html;
}

// The yellow bar shown when we cannot reach the data
function drawBanner() {
  const box = document.getElementById('banner');
  if (netDown()) {
    box.innerHTML = '<div class="banner"><b>เชื่อมต่อไม่ได้</b> กำลังแสดงข้อมูลล่าสุดเมื่อ ' + clock(lastSync) + ' สถานะที่เห็นอาจไม่ตรงความจริง หน้านี้จะลองใหม่เองเมื่อต่อเน็ตได้</div>';
  } else {
    box.innerHTML = '';
  }
}

// The language button shows the language you can switch TO ("EN" or "ไทย")
function langButton() {
  let text = 'EN';
  let label = 'Switch to English';
  if (lang === 'en') {
    text = 'ไทย';
    label = 'เปลี่ยนเป็นภาษาไทย';
  }
  return '<button type="button" class="lang" data-act="lang" data-keep-lang aria-label="' + label + '">' + svg(ICON.globe, 22) + '<span>' + text + '</span></button>';
}

// The header: logo, menu, language button, report link. Drawn once per page.
function drawHeader() {
  document.getElementById('top').innerHTML =
    '<div class="topin">' +
      '<a class="brand" href="index.html" aria-label="TeeWang หน้าแรก">' +
        'TeeWang' +
      '</a>' +
      '<nav class="nav" id="nav" aria-label="เมนูหลัก"></nav>' +
      langButton() +
      '<a class="cta" href="report.html">' + svg(ICON.warn, 20) + 'แจ้งปัญหา</a>' +
    '</div>';
  drawNav();
}

// Puts the page content in place and refreshes the banner and menu.
// It also gives the keyboard focus back to the same item (so tab users are not thrown out).
function showView(html) {
  const active = document.activeElement;
  let focusKey = null;
  if (active && active.dataset) {
    focusKey = active.dataset.fk;
  }

  document.getElementById('view').innerHTML = html;
  drawBanner();
  drawNav();

  if (focusKey) {
    const again = document.querySelector('[data-fk="' + focusKey + '"]');
    if (again) {
      again.focus({ preventScroll: true });
    }
  }
}

// ---------- Pieces used on several pages ----------

// The colored bar: one segment per status, width = its share of the seats
function statusBar(list) {
  const c = count(list);
  const total = list.length;
  const keys = ['free', 'person', 'items', 'unk'];

  let html = '<div class="bar" role="img" aria-label="ว่าง ' + c.free + ' มีคนนั่ง ' + c.person + ' มีแต่ของวาง ' + c.items + ' ไม่ทราบ ' + c.unk + '">';
  for (let i = 0; i < keys.length; i++) {
    html = html + '<span class="b-' + keys[i] + '" style="width:' + (c[keys[i]] / total * 100) + '%"></span>';
  }
  return html + '</div>';
}

// The color legend. With a list it also shows the counts.
function legend(list) {
  const keys = ['free', 'person', 'items', 'unk'];
  let c = null;
  if (list) {
    c = count(list);
  }

  let html = '<div class="legend" aria-label="คำอธิบายสี">';
  for (let i = 0; i < keys.length; i++) {
    let text = NAME[keys[i]];
    if (c) {
      text = text + ' ' + c[keys[i]];
    }
    html = html + '<span><i class="sw ' + keys[i] + '"></i>' + text + '</span>';
  }
  return html + '</div>';
}

// One row of a seat list: name, zone and the status pill
function seatRow(seat) {
  const e = eff(seat);
  return '<a class="rowlink" href="seat.html?id=' + seat.id + '" data-fk="r-' + seat.id + '">' +
    '<span class="t"><b>' + seatName(seat).replace(' ที่นั่ง', ' · ที่นั่ง') + '</b>' +
    '<span class="muted xs">' + seatSub(seat) + '</span></span>' +
    '<span class="pill ' + e + '">' + NAME[e] + '</span></a>';
}

// Reads one value from the address, for example ?id=F1-T4-S1
function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

// After new data arrived: check the alerts, then redraw.
// A page can define refresh() to redraw only a part; otherwise the whole page is redrawn.
function afterLoad() {
  // Do not send alerts from old data when we cannot reach the data
  if (!netDown()) {
    checkWatches();
  }
  if (typeof refresh === 'function') {
    refresh();
  } else {
    render();
  }
}

// Gets real data once right away, then every 5 seconds makes sample data and gets real data again.
function startTimer() {
  loadReal().then(afterLoad);

  setInterval(function () {
    tick();
    loadReal().then(afterLoad);
  }, 5000);
}

drawHeader();
