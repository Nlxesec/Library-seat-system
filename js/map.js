// =====================================================
// map.js — the seat map page (address: map.html?zone=B)
// =====================================================

// Which zone is shown (A if the address has no valid zone)
let zone = getParam('zone');
if (!ZONES[zone]) {
  zone = 'A';
}

// "Highlight free only": fade every seat that is not free
let onlyFree = false;

// One seat button: number, or "?" when the status is unknown
function seatCell(x) {
  const e = eff(x);
  let label = x.seat;
  if (e === 'unk') {
    label = '?';
  }
  return '<a class="seat ' + e + '" href="seat.html?id=' + x.id + '" data-fk="' + x.id + '" ' +
    'aria-label="' + seatName(x) + ' ' + NAME[e] + '">' + label + '</a>';
}

// One desk: header (T7 ... free 3/4) and two rows of seats
function drawDesk(desk, zoneSeats) {
  const deskSeats = [];
  for (let i = 0; i < zoneSeats.length; i++) {
    if (zoneSeats[i].desk === desk) {
      deskSeats.push(zoneSeats[i]);
    }
  }

  const half = deskSeats.length / 2;
  let firstRow = '';
  let secondRow = '';
  for (let i = 0; i < deskSeats.length; i++) {
    if (i < half) {
      firstRow = firstRow + seatCell(deskSeats[i]);
    } else {
      secondRow = secondRow + seatCell(deskSeats[i]);
    }
  }

  // Two rows of seats with a grey "table" bar between them
  return '<div class="desk">' +
    '<div class="srow" style="--c:' + half + '">' + firstRow + '</div>' +
    '<div class="tbl"><b>T' + desk + '</b><span>ว่าง ' + count(deskSeats).free + '/' + deskSeats.length + '</span></div>' +
    '<div class="srow" style="--c:' + half + '">' + secondRow + '</div>' +
  '</div>';
}

function render() {
  const zoneSeats = inZone(zone);
  let h = '<h1>แผนผังที่นั่ง</h1>';

  // Zone buttons
  h = h + '<div class="seg" aria-label="เลือกโซน">';
  for (const z in ZONES) {
    let current = '';
    if (z === zone) {
      current = ' aria-current="page"';
    }
    h = h + '<a href="map.html?zone=' + z + '" data-fk="s-' + z + '"' + current + '>' +
      '<b>โซน ' + z + '</b><small>ว่าง ' + count(inZone(z)).free + '</small></a>';
  }
  h = h + '</div>';

  // "Highlight free only" button and hint
  let buttonText = 'เน้นเฉพาะที่ว่าง';
  if (onlyFree) {
    buttonText = 'แสดงทุกสถานะ';
  }
  h = h + '<div class="head">' +
    '<button type="button" class="btn sec sm" data-act="only-free" aria-pressed="' + onlyFree + '">' + buttonText + '</button>' +
    '<span class="muted xs" style="display:inline-flex;align-items:center;gap:6px">แตะที่นั่งเพื่อดูรายละเอียด' + svg(ICON.info, 16) + '</span>' +
  '</div>';

  // Legend with the counts of this zone
  h = h + legend(zoneSeats);

  // Desks of this zone
  let dimClass = '';
  if (onlyFree) {
    dimClass = ' dim';
  }
  h = h + '<div class="desks' + dimClass + '">';
  const desks = ZONES[zone].desks;
  for (let i = 0; i < desks.length; i++) {
    h = h + drawDesk(desks[i], zoneSeats);
  }
  h = h + '</div>';

  showView(h);
}

// The "highlight free only" button
document.addEventListener('click', function (event) {
  const button = event.target.closest('[data-act="only-free"]');
  if (button) {
    onlyFree = !onlyFree;
    render();
  }
});

render();
startTimer();
