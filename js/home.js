// =====================================================
// home.js — the home page
// =====================================================

function render() {
  const c = count(seats);
  const total = seats.length;
  let h = '';

  // Page heading: a light first line and a bold second line
  h = h + '<div><h1><span class="lite">เช็กที่นั่งว่าง</span><br>ก่อนเดินไป!</h1>' +
    '<p class="small muted" style="margin-top:6px">ห้องสมุดชั้น 1 · ดูได้จากที่ไหนก็ได้ ไม่ต้องล็อกอิน</p></div>';

  // Summary box: two values side by side (small gray label above a bold value)
  let bigClass = 'big';
  if (c.free === 0) {
    bigClass = 'big none';
  }
  let timeLabel = 'อัปเดตเมื่อ';
  if (netDown()) {
    timeLabel = 'ข้อมูลเมื่อ';
  }
  h = h + '<section class="panel" aria-label="สรุปที่นั่งว่าง">' +
    '<div class="kv">' +
      '<div><small>ที่นั่งว่างตอนนี้</small><b class="' + bigClass + '">' + c.free + '</b><span class="muted"> / ' + total + '</span></div>' +
      '<div><small>' + timeLabel + '</small><b class="mono">' + clock(lastSync) + '</b></div>' +
    '</div>' +
    statusBar(seats) + legend(seats) +
  '</section>';

  // "Free seats you can take now": the first free seat of each zone
  let picks = '';
  let pickCount = 0;
  for (const zone in ZONES) {
    const list = inZone(zone);
    for (let i = 0; i < list.length; i++) {
      if (eff(list[i]) === 'free') {
        picks = picks + seatRow(list[i]);
        pickCount = pickCount + 1;
        break;   // only one seat per zone
      }
    }
  }
  h = h + '<section class="sec" aria-labelledby="pick-h"><div class="sec-h"><h2 id="pick-h">ที่ว่างให้นั่งได้เลย</h2></div>';
  if (pickCount > 0) {
    h = h + '<div class="list">' + picks + '</div>';
  } else {
    h = h + '<p class="muted small">ตอนนี้ไม่มีที่ว่าง ตั้ง <a href="notifications.html">แจ้งเตือน</a> ให้ระบบบอกเมื่อมีที่ว่าง ไม่ต้องเฝ้าหน้านี้</p>';
  }
  h = h + '</section>';

  // "Browse by zone": one row per zone
  h = h + '<section class="sec" aria-labelledby="zone-h"><h2 id="zone-h">ดูตามโซน</h2><div class="list">';
  for (const zone in ZONES) {
    const list = inZone(zone);
    h = h + '<a class="rowlink" href="map.html?zone=' + zone + '" data-fk="z-' + zone + '">' +
      '<span class="t"><b>โซน ' + zone + '</b><span class="muted xs">ทั้งหมด ' + list.length + ' ที่นั่ง</span></span>' +
      '<span class="zfree"><b>' + count(list).free + '</b><small>ที่ว่าง</small></span></a>';
  }
  h = h + '</div></section>';

  // How many seats have a real node
  let realCount = 0;
  for (let i = 0; i < seats.length; i++) {
    if (seats[i].real) {
      realCount = realCount + 1;
    }
  }
  let dataNote = 'ข้อมูลในหน้านี้เป็นตัวอย่างที่ระบบสุ่ม ยังไม่ได้ต่อกับโหนดจริง 5 วินาที เท่ากับ 1 นาที · ';
  if (realCount > 0) {
    dataNote = 'ที่นั่งที่ติดตั้งโหนดแล้ว ' + realCount + ' ที่นั่งเป็นข้อมูลจริง ที่เหลือเป็นข้อมูลตัวอย่างที่ระบบสุ่ม (5 วินาที เท่ากับ 1 นาที) · ';
  }

  // How it works + demo note + "simulate offline" button
  let demoText = 'จำลองเน็ตหลุด';
  if (demoDown) {
    demoText = 'ต่อเน็ตกลับ';
  }
  h = h + '<section class="sec"><details><summary>ระบบนี้ทำงานอย่างไร</summary>' +
    '<p class="small muted" style="margin-top:8px">ที่นั่งแต่ละที่มีโหนดตรวจเอง (เรดาร์ตรวจคนนั่ง เซนเซอร์วัดระยะตรวจของบนโต๊ะ) ถ้าวางของไว้โดยไม่มีคนเกิน ' + RELEASE_MIN + ' นาที ระบบจะปล่อยเป็นที่ว่าง ถ้าโหนดไม่ส่งข้อมูลเกิน 90 วินาที จะแสดงเป็น "ไม่ทราบ" แทนสถานะเก่า</p></details>' +
    '<p class="xs muted">' + dataNote +
    '<button type="button" class="linkbtn" data-act="demo-net" aria-pressed="' + demoDown + '">' + demoText + '</button></p></section>';

  showView(h);
}

// The "simulate offline" button
document.addEventListener('click', function (event) {
  const button = event.target.closest('[data-act="demo-net"]');
  if (button) {
    setDemoDown(!demoDown);
    render();
  }
});

render();
startTimer();
