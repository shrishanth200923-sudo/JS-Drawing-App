# Ex07 Smiley Drawing using HTML5 Canvas
## Date:2.12.2026
## AIM:.
To desig.n a web application to draw a smiley face using HTML5 Canvas and JavaScript.
## DESIGN STEPS:
### Step 1:
Create an HTML5 web page with a Canvas element for drawing the smiley face.

### Step 2:
Set the width and height of the Canvas and define its drawing area.

### Step 3:
Use JavaScript to obtain the Canvas context and draw the circular face using the arc() method.

### Step 4:
Use different colors and drawing methods to create the face, eyes, nose and smiling mouth.

### Step 5:
Use CSS to create an attractive webpage and properly align the Canvas.

### Step 6:
Validate the HTML and CSS code and execute the web application in Localhost.

## PROGRAM
index.html
~~~html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Drawing Application</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<main class="app">
  <h1>Drawing Studio</h1>

  <section class="toolbar">
    <div class="group">
      <span class="label">Tools</span>
      <button class="tool active" data-tool="pen">Pen</button>
      <button class="tool" data-tool="line">Line</button>
      <button class="tool" data-tool="rect">Rectangle</button>
      <button class="tool" data-tool="circle">Circle</button>
      <button class="tool" data-tool="eraser">Erase</button>
    </div>

    <div class="group">
      <span class="label">Colour</span>
      <input type="color" id="color" value="#e63946" title="Pick a colour">
      <button class="swatch" data-color="#e63946" style="background:#e63946"></button>
      <button class="swatch" data-color="#ff9f1c" style="background:#ff9f1c"></button>
      <button class="swatch" data-color="#2ec4b6" style="background:#2ec4b6"></button>
      <button class="swatch" data-color="#3a86ff" style="background:#3a86ff"></button>
      <button class="swatch" data-color="#111111" style="background:#111111"></button>
    </div>

    <div class="group">
      <span class="label">Line width</span>
      <input type="range" id="width" min="1" max="40" value="4">
      <span id="widthValue" class="value">4</span>
    </div>

    <div class="group">
      <label class="check"><input type="checkbox" id="fill"> Fill shapes</label>
      <button id="undo" class="action">Undo</button>
      <button id="clear" class="action danger">Clear Canvas</button>
      <button id="save" class="action ok">Save PNG</button>
    </div>
  </section>

  <canvas id="board" width="1000" height="560"></canvas>
  <p class="footer">Designed by <b>Shrishanth S</b></p>
</main>
<script src="script.js"></script>
</body>
</html>
~~~
script.js
~~~javascript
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

~~~
style.css
~~~css
:root{--bg1:#0f2027;--bg2:#2c5364;--panel:#14212b;--btn:#243746;--hover:#2f4a5e;--accent:#ff9f1c;--danger:#e63946;--ok:#2ec4b6;--text:#fff}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;font-family:"Segoe UI",Arial,sans-serif;background:linear-gradient(135deg,var(--bg1),var(--bg2));color:var(--text);display:flex;justify-content:center;padding:20px}
.app{width:100%;max-width:1040px;background:var(--panel);border-radius:20px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.5)}
h1{margin:0 0 14px;text-align:center;font-size:22px;letter-spacing:3px;text-transform:uppercase;color:var(--accent)}
.toolbar{display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:center;margin-bottom:16px}
.group{display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:#0d1820;padding:10px 12px;border-radius:12px}
.label{font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#9fb3c2}
button{font:inherit;cursor:pointer;border:0;color:var(--text);transition:background .15s,transform .08s}
button:active{transform:scale(.95)}
.tool,.action{background:var(--btn);padding:8px 14px;border-radius:10px}
.tool:hover,.action:hover{background:var(--hover)}
.tool.active{background:var(--accent);color:#1b1b1b;font-weight:700}
.action.danger{background:var(--danger)}
.action.ok{background:var(--ok);color:#10231f;font-weight:700}
.swatch{width:26px;height:26px;border-radius:50%;border:2px solid #fff3}
.swatch:hover{border-color:#fff}
input[type=color]{width:38px;height:30px;border:0;border-radius:8px;background:none;cursor:pointer;padding:0}
input[type=range]{width:130px;accent-color:var(--accent)}
.value{min-width:22px;text-align:center;font-weight:700}
.check{display:flex;align-items:center;gap:6px;font-size:14px}
canvas{display:block;width:100%;height:auto;background:#fff;border-radius:12px;cursor:crosshair;touch-action:none}
.footer{margin:14px 0 0;text-align:center;font-size:13px;color:#9fb3c2}
.footer b{color:var(--accent)}

~~~


## OUTPUT

<img width="1788" height="968" alt="image" src="https://github.com/user-attachments/assets/46fcd405-8e78-45f5-a452-3939e3aa466b" />


## RESULT
Thus the program for creating Smiley using HTML5 Canvas graphics is successfully executed.
