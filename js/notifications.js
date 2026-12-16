// =====================================================
// notifications.js — set up alerts, see the waiting alerts and the history
// =====================================================

// The list of alerts that are still waiting
function watchListHtml() {
  if (watches.length === 0) {
    return '<p class="muted small">ยังไม่มีรายการที่รอแจ้ง</p>';
  }

  let html = '<div class="list">';
  for (let i = 0; i < watches.length; i++) {
    const w = watches[i];
    let text = '';

    if (w.t === 'seat') {
      const x = find(w.id);
      if (x) {
        text = '<b>' + seatName(x) + '</b><span class="muted xs">แจ้งเมื่อที่นั่งนี้ว่าง</span>';
      } else {
        // The seat is not on the map any more (for example after the number of seats was reduced)
        text = '<b>' + w.id + '</b><span class="muted xs">ที่นั่งนี้ไม่มีในระบบแล้ว กดยกเลิกได้เลย</span>';
      }
    } else {
      text = '<b>โซน ' + w.z + '</b><span class="muted xs">แจ้งเมื่อว่างอย่างน้อย ' + w.n + ' ที่นั่ง</span>';
    }

    html = html + '<div class="rowwrap"><div class="rowlink"><span class="t">' + text + '</span></div>' +
      '<button type="button" class="btn sec sm" data-act="rm-watch" data-i="' + i + '" aria-label="ยกเลิกการแจ้งเตือนนี้">ยกเลิก</button></div>';
  }
  return html + '</div>';
}

// The alert history (newest first)
function logHtml() {
  if (logs.length === 0) {
    return '<p class="muted small">ยังไม่มีการแจ้งเตือน</p>';
  }

  let html = '<ul class="log">';
  for (let i = 0; i < logs.length; i++) {
    html = html + '<li><time>' + clock(logs[i].t).slice(0, 5) + '</time><span>' + logs[i].m + '</span></li>';
  }
  return html + '</ul>';
}

// Draws the whole page
function render() {
  let h = '<h1>แจ้งเตือนเมื่อมีที่ว่าง</h1>';

  h = h + '<div class="banner"><b>ตอนนี้ใช้ได้เมื่อยังเปิดแท็บนี้ค้างไว้</b> ไม่ต้องล็อกอินและไม่ต้องโหลดแอป ถ้าปิดแท็บ จะไม่มีเสียงเตือน</div>';

  // Coming soon: alerts when the page is closed
  h = h + '<section class="sec"><div class="head"><h2>แจ้งเตือนแม้ปิดหน้าเว็บ</h2><span class="chip">เร็ว ๆ นี้</span></div>' +
    '<p class="small muted">เหมาะกับตอนเดินทาง เมื่อเปิดใช้ มือถือจะเด้งแจ้งเตือนเองแม้ล็อกหน้าจออยู่ ต้องกดอนุญาตครั้งเดียว ยังไม่เปิดให้ใช้ในหน้าตัวอย่างนี้</p>' +
    '<details><summary>วิธีเตรียมบนมือถือ</summary><div class="small muted" style="display:flex;flex-direction:column;gap:6px;margin-top:8px">' +
      '<p><b>Android (Chrome):</b> กดอนุญาตการแจ้งเตือนเมื่อระบบถาม ใช้ได้เลย</p>' +
      '<p><b>iPhone (Safari):</b> กดปุ่มแชร์ แล้วเลือก "เพิ่มไปยังหน้าจอโฮม" เปิดจากไอคอนนั้น แล้วจึงกดอนุญาตการแจ้งเตือน (ต้องใช้ iOS 16.4 ขึ้นไป)</p>' +
    '</div></details></section>';

  // Form: alert by zone
  let zoneOptions = '';
  for (const z in ZONES) {
    zoneOptions = zoneOptions + '<option value="' + z + '">โซน ' + z + '</option>';
  }
  const numbers = [1, 2, 3, 4];
  let numberOptions = '';
  for (let i = 0; i < numbers.length; i++) {
    let selected = '';
    if (numbers[i] === 2) {
      selected = ' selected';
    }
    numberOptions = numberOptions + '<option value="' + numbers[i] + '"' + selected + '>' + numbers[i] + '</option>';
  }
  h = h + '<form class="sec" id="zform"><h2>แจ้งตามโซน</h2><div class="sentence"><span>แจ้งเมื่อ</span>' +
    '<select id="wz" aria-label="โซน">' + zoneOptions + '</select>' +
    '<span>ว่างอย่างน้อย</span><select id="wn" aria-label="จำนวนที่นั่ง">' + numberOptions + '</select><span>ที่นั่ง</span></div>' +
    '<button type="submit" class="btn">เปิดการแจ้งเตือน</button>' +
    '<p class="muted xs">อยากรอที่นั่งเฉพาะที่ ให้เปิดที่นั่งนั้นแล้วกด "แจ้งเมื่อว่าง"</p></form>';

  // Waiting list and history
  h = h + '<section class="sec"><h2>กำลังรอแจ้ง</h2><div id="watchlist">' + watchListHtml() + '</div></section>';

  let clearButton = '';
  if (logs.length > 0) {
    clearButton = '<button type="button" class="btn sec sm" data-act="clear-log">ล้างประวัติ</button>';
  }
  h = h + '<section class="sec"><div class="head"><h2>ประวัติการแจ้งเตือน</h2>' + clearButton + '</div>' +
    '<div id="loglist">' + logHtml() + '</div></section>';

  showView(h);
}

// Every 5 seconds only the two lists are redrawn (so the form keeps what you typed)
function refresh() {
  document.getElementById('watchlist').innerHTML = watchListHtml();
  document.getElementById('loglist').innerHTML = logHtml();
  drawBanner();
}

// Buttons: cancel one alert, clear the history
document.addEventListener('click', function (event) {
  const button = event.target.closest('[data-act]');
  if (!button) {
    return;
  }

  if (button.dataset.act === 'rm-watch') {
    watches.splice(Number(button.dataset.i), 1);
    persist();
    document.getElementById('watchlist').innerHTML = watchListHtml();
  } else if (button.dataset.act === 'clear-log') {
    logs = [];
    persist();
    render();
  }
});

// The form: add a zone alert
document.addEventListener('submit', function (event) {
  event.preventDefault();   // do not reload the page
  if (event.target.id !== 'zform') {
    return;
  }

  const z = document.getElementById('wz').value;
  const n = Number(document.getElementById('wn').value);
  const alreadyEnough = count(inZone(z)).free >= n;

  // If the zone already has enough free seats, the alert is marked as "told" already
  watches.push({ t: 'zone', z: z, n: n, fired: alreadyEnough });
  persist();
  document.getElementById('watchlist').innerHTML = watchListHtml();

  if (alreadyEnough) {
    showToast('ตอนนี้โซน ' + z + ' ว่างถึง ' + n + ' ที่แล้ว ดูแผนผังได้เลย', 'map.html?zone=' + z);
  } else {
    showToast('เปิดการแจ้งเตือนโซน ' + z + ' แล้ว');
  }
});

render();
startTimer();
