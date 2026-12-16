// =====================================================
// seat.js — details of one seat (address: seat.html?id=F1-T4-S1)
// =====================================================

const seatId = getParam('id');

// Draws the whole page from the current data
function render() {
  const x = find(seatId);

  // The id in the address is not a real seat
  if (!x) {
    showView('<a class="back" href="map.html">← กลับไปแผนผัง</a>' +
      '<div class="card empty"><b>ไม่พบที่นั่งนี้</b><a class="btn sm" href="map.html">ดูแผนผัง</a></div>');
    return;
  }

  const e = eff(x);

  // Is there already a "notify me" alert for this seat?
  let watching = false;
  for (let i = 0; i < watches.length; i++) {
    if (watches[i].t === 'seat' && watches[i].id === x.id) {
      watching = true;
    }
  }

  // What the status means, in words
  const explain = {
    free: 'ไม่พบคนและไม่พบของบนโต๊ะ นั่งได้เลย',
    person: 'เรดาร์ตรวจพบคนนั่งอยู่ที่ที่นั่งนี้',
    items: 'ไม่พบคน แต่มีของวางบนโต๊ะ',
    unk: 'โหนดของที่นั่งนี้ไม่ส่งข้อมูลเกิน 90 วินาที จึงยังบอกสถานะไม่ได้ ลองไปดูที่โต๊ะ หรือเลือกที่นั่งอื่น'
  };

  // Where this seat's data comes from
  let sourceText = 'ข้อมูลตัวอย่าง';
  if (x.real) {
    sourceText = 'ข้อมูลจริงจากโหนด';
  }

  let h = '<a class="back" href="map.html?zone=' + x.zone + '">← แผนผังโซน ' + x.zone + '</a>';

  // The ticket: colored top part (status) + three big numbers
  h = h + '<section class="ticket" aria-label="' + seatName(x) + '">' +
    '<div class="tk-top ' + e + '">' +
      '<span class="pill">' + NAME[e] + '</span>' +
      '<div class="st">' + seatName(x) + '</div>' +
      '<p class="small">' + explain[e] + '</p>';

  // Items only: how long nobody came back
  if (e === 'items') {
    const left = RELEASE_MIN - x.mins;
    h = h + '<div class="meter" role="img" aria-label="ไม่มีคนมา ' + x.mins + ' จาก ' + RELEASE_MIN + ' นาที">' +
      '<i style="width:' + (x.mins / RELEASE_MIN * 100) + '%"></i></div>' +
      '<p class="small">ไม่มีคนกลับมา ' + x.mins + ' นาทีแล้ว อีก ' + left + ' นาทีระบบจะปล่อยเป็นที่ว่าง</p>';
  }

  h = h + '</div>' +
    '<div class="perf"></div>' +
    '<div class="tk-bot">' +
      '<div><small>โซน</small><b>' + x.zone + '</b></div>' +
      '<div><small>โต๊ะ</small><b>T' + x.desk + '</b></div>' +
      '<div><small>ที่นั่ง</small><b>' + x.seat + '</b></div>' +
    '</div>' +
    '<p class="tk-id mono">' + x.id + ' · ชั้น 1 · ' + sourceText + '</p>' +
  '</section>';

  // Notify button (not shown for a free seat)
  h = h + '<div class="btns">';
  if (e !== 'free') {
    let watchAct = 'watch-seat';
    let watchText = 'แจ้งเมื่อว่าง';
    if (watching) {
      watchAct = 'unwatch-seat';
      watchText = 'ยกเลิกการรอแจ้ง';
    }
    h = h + '<button type="button" class="btn" data-act="' + watchAct + '">' + watchText + '</button>';
  }
  h = h + '</div>';

  if (watching) {
    h = h + '<p class="small muted">กำลังรอ จะมีแจ้งเตือนขึ้นเมื่อที่นั่งนี้ว่าง (ต้องเปิดหน้านี้ค้างไว้)</p>';
  }

  // Other seats on the same desk
  let others = '';
  let otherCount = 0;
  for (let i = 0; i < seats.length; i++) {
    const s = seats[i];
    if (s.desk === x.desk && s.id !== x.id) {
      const se = eff(s);
      let label = s.seat;
      if (se === 'unk') {
        label = '?';
      }
      others = others + '<a class="seat ' + se + '" href="seat.html?id=' + s.id + '" data-fk="o-' + s.id + '" ' +
        'aria-label="ที่นั่ง ' + s.seat + ' ' + NAME[se] + '">' + label + '</a>';
      otherCount = otherCount + 1;
    }
  }
  h = h + '<section class="sec"><h3>ที่นั่งอื่นบนโต๊ะ T' + x.desk + '</h3>' +
    '<div class="srow" style="--c:' + Math.min(otherCount, 3) + '">' + others + '</div></section>';

  // Sensor values (closed by default)
  let radar = 'ไม่พบ';
  let distance = x.tof + ' mm';
  if (e === 'unk') {
    radar = '—';
    distance = '—';
  } else if (x.real && x.radar) {
    radar = 'พบคน';
  } else if (!x.real && e === 'person') {
    radar = 'พบคน';
  }
  h = h + '<section class="sec"><details><summary>ดูค่าจากเซนเซอร์</summary><div class="rows" style="margin-top:8px">' +
    '<div class="row"><span>เรดาร์ตรวจคน</span><span class="mono">' + radar + '</span></div>' +
    '<div class="row"><span>ระยะเซนเซอร์ถึงผิวโต๊ะ</span><span class="mono">' + distance + '</span></div>' +
    '<div class="row"><span>ผิวโต๊ะเปล่า</span><span class="mono">' + EMPTY_MM + ' mm</span></div>' +
    '<div class="row"><span>ข้อมูลล่าสุด</span><span>' + ago(x) + '</span></div>' +
  '</div></details></section>';

  h = h + '<a class="back" href="report.html?id=' + x.id + '" style="text-decoration:underline">แจ้งว่าสถานะที่นั่งนี้ไม่ตรง</a>';

  showView(h);
}

// Buttons: save / notify
document.addEventListener('click', function (event) {
  const button = event.target.closest('[data-act]');
  if (!button) {
    return;
  }
  const act = button.dataset.act;

  if (act === 'watch-seat') {
    watches.push({ t: 'seat', id: seatId });
    persist();
    render();
  } else if (act === 'unwatch-seat') {
    const keep = [];
    for (let i = 0; i < watches.length; i++) {
      if (!(watches[i].t === 'seat' && watches[i].id === seatId)) {
        keep.push(watches[i]);
      }
    }
    watches = keep;
    persist();
    render();
  }
});

render();
startTimer();
