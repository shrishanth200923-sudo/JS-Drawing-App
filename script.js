const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const colorInput = document.getElementById('color');
const widthInput = document.getElementById('width');
const widthValue = document.getElementById('widthValue');
const fillInput = document.getElementById('fill');

let tool = 'pen';
let drawing = false;
let startX = 0, startY = 0;
let snapshot = null;      // canvas before the current shape, used for live preview
const history = [];       // saved states for Undo

function clearCanvas() {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function saveState() {
  history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  if (history.length > 30) history.shift();
}

function getPos(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (canvas.width / r.width),
    y: (e.clientY - r.top) * (canvas.height / r.height)
  };
}

function setStyle() {
  ctx.lineWidth = Number(widthInput.value);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const c = tool === 'eraser' ? '#ffffff' : colorInput.value;
  ctx.strokeStyle = c;
  ctx.fillStyle = c;
}

function drawShape(x, y) {
  ctx.putImageData(snapshot, 0, 0);          // remove the previous preview
  setStyle();
  ctx.beginPath();
  if (tool === 'line') {
    ctx.moveTo(startX, startY);
    ctx.lineTo(x, y);
  } else if (tool === 'rect') {
    ctx.rect(startX, startY, x - startX, y - startY);
  } else if (tool === 'circle') {
    const radius = Math.hypot(x - startX, y - startY);
    ctx.arc(startX, startY, radius, 0, Math.PI * 2);
  }
  if (fillInput.checked && (tool === 'rect' || tool === 'circle')) ctx.fill();
  ctx.stroke();
}

canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  saveState();
  drawing = true;
  const p = getPos(e);
  startX = p.x; startY = p.y;
  snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
  if (tool === 'pen' || tool === 'eraser') {
    setStyle();
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 0.01, p.y + 0.01);      // draws a dot on a simple click
    ctx.stroke();
  }
});

canvas.addEventListener('pointermove', e => {
  if (!drawing) return;
  const p = getPos(e);
  if (tool === 'pen' || tool === 'eraser') {
    setStyle();
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  } else {
    drawShape(p.x, p.y);
  }
});

function stop() { drawing = false; }
canvas.addEventListener('pointerup', stop);
canvas.addEventListener('pointercancel', stop);

document.querySelectorAll('.tool').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelector('.tool.active').classList.remove('active');
    btn.classList.add('active');
    tool = btn.dataset.tool;
  });
});

document.querySelectorAll('.swatch').forEach(s => {
  s.addEventListener('click', () => {
    colorInput.value = s.dataset.color;
    if (tool === 'eraser') document.querySelector('[data-tool="pen"]').click();
  });
});

widthInput.addEventListener('input', () => { widthValue.textContent = widthInput.value; });

document.getElementById('clear').addEventListener('click', () => {
  saveState();
  clearCanvas();
});

document.getElementById('undo').addEventListener('click', () => {
  const last = history.pop();
  if (last) ctx.putImageData(last, 0, 0);
});

document.getElementById('save').addEventListener('click', () => {
  const a = document.createElement('a');
  a.download = 'my-drawing.png';
  a.href = canvas.toDataURL('image/png');
  a.click();
});

clearCanvas();
