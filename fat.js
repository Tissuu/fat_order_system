/* ============================================================
   月半食客 — 線上點餐系統  (fat.js)
   ============================================================ */

// ─── 菜單資料 ───────────────────────────────────────────────
const MENU = {
  rice: [
    { name: '滷肉飯', sizes: [{ label: '小', price: 25 }, { label: '大', price: 35 }] },
    { name: '月見滷肉飯', sizes: [{ label: '小', price: 40 }, { label: '大', price: 50 }] },
    { name: '火腿蛋炒飯', price: 65 },
    { name: '咖哩炒飯', price: 85 },
  ],
  noodle: [
    { name: '炸醬麵', sizes: [{ label: '小', price: 40 }, { label: '大', price: 50 }] },
    { name: '貢丸麵', sizes: [{ label: '小', price: 45 }, { label: '大', price: 55 }] },
    { name: '餛飩麵', sizes: [{ label: '小', price: 45 }, { label: '大', price: 55 }] },
    { name: '榨菜肉絲麵', sizes: [{ label: '小', price: 45 }, { label: '大', price: 55 }] },
    { name: '咖哩炸醬麵', sizes: [{ label: '小', price: 45 }, { label: '大', price: 55 }] },
    { name: '蒜香辣拌麵', sizes: [{ label: '小', price: 45 }, { label: '大', price: 55 }] },
    { name: '炒烏龍', price: 75 },
    { name: '咖哩炒烏龍', price: 95 },
    { name: '紅油炒手', price: 55 },
  ],
  soup: [
    { name: '貢丸湯', price: 35 },
    { name: '餛飩湯', price: 35 },
    { name: '榨菜肉絲湯', price: 35 },
    { name: '綜合湯', price: 45 },
    { name: '肝連湯', price: 45 },
    { name: '嘴邊肉湯', price: 45 },
  ],
  side: [
    { name: '荷包蛋', price: 15 },
    { name: '涼拌雲耳', price: 30 },
    { name: '油豆腐', price: 30 },
    { name: '豬頭皮', price: 30 },
    { name: '燙青菜', price: 30 },
    { name: '涼拌豬肝', price: 30 },
    { name: '皮蛋豆腐', price: 35 },
    { name: '白玉蘿蔔', price: 30 },
    { name: '涼拌小黃瓜', price: 30 },
    { name: '小魚乾炒豆干', price: 30 },
    { name: '肝連', price: 45 },
    { name: '嘴邊肉', price: 45 },
  ],
};

const CAT_LABEL = { rice: '飯類', noodle: '麵類', soup: '湯類', side: '小菜類' };

// ─── 全域狀態 ───────────────────────────────────────────────
let cart = [];          // { id, name, size, price, qty }
let currentTab = 'rice';
let orderType = 'dine-in';

// ─── DOM 快取 ────────────────────────────────────────────────
const $grid      = document.getElementById('menuGrid');
const $cartCount = document.getElementById('cartCount');
const $cartTotal = document.getElementById('cartTotal');
const $cartBarTotal = document.getElementById('cartBarTotal');
const $cartBody  = document.getElementById('cartBody');
const $cartEmpty = document.getElementById('cartEmpty');
const $orderBtn  = document.getElementById('orderBtn');
const $cartBar   = document.getElementById('cartBar');

// ─── 初始化 ──────────────────────────────────────────────────
renderMenu();

// ─── 分類頁籤 ────────────────────────────────────────────────
function switchTab(cat) {
  currentTab = cat;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.cat === cat));
  renderMenu();
}

// ─── 用餐方式 ────────────────────────────────────────────────
function setOrderType(type) {
  orderType = type;
  document.querySelectorAll('.type-btn').forEach(b => b.classList.toggle('active', b.dataset.type === type));
  const isDineIn = type === 'dine-in';
  document.getElementById('tableWrap').style.display = isDineIn ? 'flex' : 'none';
  document.getElementById('takeoutTip').hidden = isDineIn;
}

// ─── 菜單渲染 ────────────────────────────────────────────────
function renderMenu() {
  const items = MENU[currentTab];
  $grid.innerHTML = items.map(item => {
    if (item.sizes) {
      // 有大小碗的品項
      const rows = item.sizes.map(s => {
        const id = itemId(item.name, s.label);
        const qty = getCartQty(id);
        return `
          <div class="size-row">
            <span class="size-label">${s.label}</span>
            <span class="size-price">$${s.price}</span>
            <div class="qty-ctrl">
              <button class="qty-btn" onclick="addToCart('${item.name}','${s.label}',${s.price},-1)">−</button>
              <span class="qty-num" id="qty-${id}">${qty}</span>
              <button class="qty-btn" onclick="addToCart('${item.name}','${s.label}',${s.price},1)">＋</button>
            </div>
          </div>`;
      }).join('');
      return `<div class="menu-card"><div class="card-top"><span class="card-name">${item.name}</span></div>${rows}</div>`;
    } else {
      // 單一價格品項
      const id = itemId(item.name, '');
      const qty = getCartQty(id);
      return `
        <div class="menu-card">
          <div class="card-top">
            <span class="card-name">${item.name}</span>
            <span class="card-price">$${item.price}</span>
          </div>
          <div class="size-row">
            <span></span>
            <div class="qty-ctrl">
              <button class="qty-btn" onclick="addToCart('${item.name}','',${item.price},-1)">−</button>
              <span class="qty-num" id="qty-${id}">${qty}</span>
              <button class="qty-btn" onclick="addToCart('${item.name}','',${item.price},1)">＋</button>
            </div>
          </div>
        </div>`;
    }
  }).join('');
}

// ─── 購物車操作 ──────────────────────────────────────────────
function itemId(name, size) {
  return (name + '_' + size).replace(/\s/g, '');
}

function getCartQty(id) {
  const found = cart.find(c => c.id === id);
  return found ? found.qty : 0;
}

function addToCart(name, size, price, delta) {
  const id = itemId(name, size);
  let entry = cart.find(c => c.id === id);

  if (entry) {
    entry.qty += delta;
    if (entry.qty <= 0) {
      cart = cart.filter(c => c.id !== id);
    }
  } else if (delta > 0) {
    cart.push({ id, name, size, price, qty: 1 });
  }

  // 更新菜單上的數量顯示
  const qtyEl = document.getElementById('qty-' + id);
  if (qtyEl) {
    const current = getCartQty(id);
    qtyEl.textContent = current;
    qtyEl.style.color = current > 0 ? 'var(--brand)' : '';
    qtyEl.style.fontWeight = current > 0 ? '900' : '';
  }

  updateCartUI();
}

function updateCartQtyFromPanel(id, delta) {
  let entry = cart.find(c => c.id === id);
  if (!entry) return;

  entry.qty += delta;
  if (entry.qty <= 0) {
    cart = cart.filter(c => c.id !== id);
  }

  updateCartUI();
  renderCartPanel();
  renderMenu(); // 同步更新菜單上的數量
}

function clearCart() {
  cart = [];
  updateCartUI();
  renderCartPanel();
  renderMenu();
}

function updateCartUI() {
  const count = cart.reduce((s, c) => s + c.qty, 0);
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);

  $cartCount.textContent = count;
  $cartBarTotal.textContent = '$' + total;
  $cartTotal.textContent = '$' + total;
  $cartBar.classList.toggle('hide', count === 0);
  $orderBtn.disabled = count === 0;
}

// ─── 購物車面板 ──────────────────────────────────────────────
function openCart() {
  renderCartPanel();
  document.getElementById('cartOverlay').classList.add('show');
  document.getElementById('cartPanel').classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartOverlay').classList.remove('show');
  document.getElementById('cartPanel').classList.remove('show');
  document.body.style.overflow = '';
}

function renderCartPanel() {
  if (cart.length === 0) {
    $cartBody.innerHTML = '<p class="empty">尚未加入任何品項</p>';
    return;
  }

  $cartBody.innerHTML = cart.map(c => {
    const sizeText = c.size ? `（${c.size}）` : '';
    return `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-name">${c.name}${sizeText}</div>
          <div class="cart-item-size">$${c.price} / 份</div>
        </div>
        <div class="qty-ctrl">
          <button class="qty-btn" onclick="updateCartQtyFromPanel('${c.id}',-1)">−</button>
          <span class="qty-num">${c.qty}</span>
          <button class="qty-btn" onclick="updateCartQtyFromPanel('${c.id}',1)">＋</button>
        </div>
        <span class="cart-item-price">$${c.price * c.qty}</span>
      </div>`;
  }).join('');
}

// ─── 確認訂單 ────────────────────────────────────────────────
function showConfirm() {
  if (cart.length === 0) return;

  // 驗證內用要填桌號
  if (orderType === 'dine-in') {
    const table = document.getElementById('tableNum').value;
    if (!table) {
      alert('請先輸入桌號！');
      closeCart();
      document.getElementById('tableNum').focus();
      return;
    }
  }

  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const table = document.getElementById('tableNum').value;
  const typeLabel = orderType === 'dine-in' ? `內用（桌號：${table}）` : '外帶';

  let html = `<div class="confirm-type">${typeLabel}</div>`;
  html += cart.map(c => {
    const sizeText = c.size ? `（${c.size}）` : '';
    return `<div class="confirm-item"><span>${c.name}${sizeText} x${c.qty}</span><span>$${c.price * c.qty}</span></div>`;
  }).join('');
  html += `<div class="confirm-total"><span>總計</span><span>$${total}</span></div>`;

  document.getElementById('confirmContent').innerHTML = html;

  closeCart();
  document.getElementById('confirmOverlay').classList.add('show');
  document.getElementById('confirmModal').classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeConfirm() {
  document.getElementById('confirmOverlay').classList.remove('show');
  document.getElementById('confirmModal').classList.remove('show');
  document.body.style.overflow = '';
}

// ─── 送出訂單 ────────────────────────────────────────────────
function sendOrder() {
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const table = document.getElementById('tableNum').value;

  let msg = '';
  if (orderType === 'dine-in') {
    msg = `桌號 ${table}，共 $${total} 元，請稍候！`;
  } else {
    msg = `外帶訂單，共 $${total} 元，請稍候！`;
  }

  closeConfirm();

  document.getElementById('successMsg').textContent = msg;
  document.getElementById('successOverlay').classList.add('show');
  document.getElementById('successModal').classList.add('show');
  document.body.style.overflow = 'hidden';

  // 訂單已送出，清空購物車
  cart = [];
  updateCartUI();
  renderMenu();
}

function closeSuccess() {
  document.getElementById('successOverlay').classList.remove('show');
  document.getElementById('successModal').classList.remove('show');
  document.body.style.overflow = '';
}

// ─── 初始隱藏購物車列 ────────────────────────────────────────
$cartBar.classList.add('hide');

// ─── 不知道吃什麼轉盤 ────────────────────────────────────────
const WHEEL_COLORS = [
  '#5C3A1E', '#B8860B', '#8B6914', '#A0522D',
  '#D2691E', '#CD853F', '#DEB887', '#C4A265',
  '#7A5C3A', '#9B7B4F', '#6B4226', '#BDA06D',
];

// 從菜單中提取所有品項名稱（不含大小碗區分）
function getWheelItems() {
  const items = [];
  Object.keys(MENU).forEach(cat => {
    MENU[cat].forEach(item => {
      items.push(item.name);
    });
  });
  return items;
}

let wheelItems = getWheelItems();
let wheelAngle = 0;
let wheelSpinning = false;

function drawWheel() {
  const canvas = document.getElementById('wheelCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 8;
  const count = wheelItems.length;
  const arc = (2 * Math.PI) / count;

  ctx.clearRect(0, 0, size, size);

  // 繪製外圈裝飾
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, 2 * Math.PI);
  ctx.fillStyle = '#5C3A1E';
  ctx.fill();

  for (let i = 0; i < count; i++) {
    const startAngle = wheelAngle + i * arc;
    const endAngle = startAngle + arc;

    // 繪製扇形
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
    ctx.fill();

    // 扇形邊線
    ctx.strokeStyle = 'rgba(255,255,255,.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 繪製文字
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(startAngle + arc / 2);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const textR = r * 0.62;
    const name = wheelItems[i];

    // 如果文字太長，垂直排列
    if (name.length > 4) {
      const chars = name.split('');
      const charSpacing = 14;
      const totalHeight = (chars.length - 1) * charSpacing;
      chars.forEach((ch, ci) => {
        const x = textR;
        const y = -totalHeight / 2 + ci * charSpacing;
        ctx.fillText(ch, x, y);
      });
    } else {
      // 水平排列短文字
      ctx.fillText(name, textR, 0);
    }

    ctx.restore();
  }

  // 中心圓
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, 2 * Math.PI);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.strokeStyle = '#5C3A1E';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#5C3A1E';
  ctx.font = 'bold 13px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('轉盤', cx, cy);
}

function openWheel() {
  document.getElementById('wheelOverlay').classList.add('show');
  document.getElementById('wheelModal').classList.add('show');
  document.body.style.overflow = 'hidden';
  document.getElementById('wheelResult').hidden = true;
  document.getElementById('spinBtn').disabled = false;
  wheelAngle = 0;
  drawWheel();
}

function closeWheel() {
  document.getElementById('wheelOverlay').classList.remove('show');
  document.getElementById('wheelModal').classList.remove('show');
  document.body.style.overflow = '';
  wheelSpinning = false;
}

function spinWheel() {
  if (wheelSpinning) return;
  wheelSpinning = true;
  document.getElementById('spinBtn').disabled = true;
  document.getElementById('wheelResult').hidden = true;

  const count = wheelItems.length;
  const arc = (2 * Math.PI) / count;

  // 隨機旋轉 5~9 圈 + 隨機角度
  const extraTurns = 5 + Math.random() * 4;
  const targetAngle = wheelAngle + extraTurns * 2 * Math.PI + Math.random() * 2 * Math.PI;

  const duration = 4000; // 4 秒
  const startAngle = wheelAngle;
  const startTime = performance.now();

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function animate(now) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);
    const easedT = easeOutCubic(t);

    wheelAngle = startAngle + (targetAngle - startAngle) * easedT;
    drawWheel();

    if (t < 1) {
      requestAnimationFrame(animate);
    } else {
      wheelSpinning = false;
      document.getElementById('spinBtn').disabled = false;

      // 計算指針指向的品項（指針在正上方，即 -PI/2 方向）
      // 正規化角度
      let normalizedAngle = wheelAngle % (2 * Math.PI);
      if (normalizedAngle < 0) normalizedAngle += 2 * Math.PI;

      // 指針在頂部 (-PI/2)，計算對應的扇形索引
      // 指針角度 = 3*PI/2（從正右方順時針量到正上方）
      const pointerAngle = (2 * Math.PI - normalizedAngle + 3 * Math.PI / 2) % (2 * Math.PI);
      const index = Math.floor(pointerAngle / arc) % count;

      const chosen = wheelItems[index];
      document.getElementById('wheelResultText').textContent = chosen;
      document.getElementById('wheelResult').hidden = false;
    }
  }

  requestAnimationFrame(animate);
}
