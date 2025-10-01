// Simple 2D collect-the-coins game (canvas)
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const W = canvas.width, H = canvas.height;
const gravity = 0.6;
const friction = 0.9;

let keys = {};
document.addEventListener('keydown', e => keys[e.code] = true);
document.addEventListener('keyup', e => keys[e.code] = false);

const player = {
  x: 80, y: 350, w: 36, h: 48,
  vx:0, vy:0, speed: 3.2, jumpPower: 12,
  onGround:false, color:'#ff6b6b'
};

const platforms = [
  {x:0,y:460,w:800,h:40}, // ground
  {x:150,y:380,w:120,h:16},
  {x:320,y:300,w:120,h:16},
  {x:520,y:220,w:120,h:16},
  {x:680,y:330,w:80,h:16}
];

let coins = [
  {x:190,y:340,r:8, got:false},
  {x:360,y:260,r:8, got:false},
  {x:560,y:180,r:8, got:false},
  {x:720,y:290,r:8, got:false}
];

let score = 0;
const scoreEl = document.getElementById('score');
const messageEl = document.getElementById('message');
document.getElementById('restart').addEventListener('click', resetGame);

function resetGame(){
  player.x=80; player.y=350; player.vx=0; player.vy=0;
  score=0; coins.forEach(c=>c.got=false);
  updateUI();
  messageEl.textContent = '';
}

function updateUI(){
  scoreEl.textContent = `Score: ${score}`;
}

function rectsCollide(a,b){
  return !(a.x+a.w < b.x || a.x > b.x+b.w || a.y+a.h < b.y || a.y > b.y+b.h);
}

function circleRectCollide(cx, cy, r, rect){
  // nearest point
  const nx = Math.max(rect.x, Math.min(cx, rect.x+rect.w));
  const ny = Math.max(rect.y, Math.min(cy, rect.y+rect.h));
  const dx = nx - cx, dy = ny - cy;
  return dx*dx + dy*dy <= r*r;
}

function physics(){
  // horizontal movement
  if (keys['ArrowLeft'] || keys['KeyA']) player.vx = Math.max(player.vx - 0.4, -player.speed*1.6);
  if (keys['ArrowRight'] || keys['KeyD']) player.vx = Math.min(player.vx + 0.4, player.speed*1.6);
  // jump
  if ((keys['ArrowUp'] || keys['Space'] || keys['KeyW']) && player.onGround){
    player.vy = -player.jumpPower;
    player.onGround = false;
  }

  // apply gravity
  player.vy += gravity;
  player.x += player.vx;
  player.y += player.vy;

  // simple world bounds
  if (player.x < 0) { player.x = 0; player.vx *= -0.2; }
  if (player.x + player.w > W) { player.x = W - player.w; player.vx *= -0.2; }
  if (player.y > H) { // fell off
    player.y = 460; player.vy = 0; player.vx = 0;
  }

  // platform collisions
  player.onGround = false;
  for (let p of platforms){
    const pl = {x:p.x, y:p.y, w:p.w, h:p.h};
    if (rectsCollide(player, pl)){
      // simple resolution: place player on top if falling
      if (player.vy > 0 && (player.y + player.h - player.vy) <= pl.y + 6){
        player.y = pl.y - player.h;
        player.vy = 0;
        player.onGround = true;
        player.vx *= friction;
      } else if (player.vy < 0 && (player.y - player.vy) >= pl.y + pl.h - 6){
        // hit from below
        player.y = pl.y + pl.h;
        player.vy = 0;
      } else {
        // side collision
        if (player.x < pl.x) player.x = pl.x - player.w;
        else player.x = pl.x + pl.w;
        player.vx = 0;
      }
    }
  }

  // coin collection
  for (let c of coins){
    if (!c.got && circleRectCollide(c.x, c.y, c.r, {x:player.x,y:player.y,w:player.w,h:player.h})){
      c.got = true;
      score += 1;
      updateUI();
      if (score === coins.length){
        messageEl.textContent = "You collected all coins! 🎉";
      }
    }
  }

  // slow down horizontal velocity slowly
  player.vx *= 0.98;
}

function drawRoundedRect(x,y,w,h,r=6, fill=true, stroke=false, color='#000'){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  if (fill){ ctx.fillStyle = color; ctx.fill(); }
  if (stroke){ ctx.stroke(); }
}

function render(){
  // sky background
  ctx.clearRect(0,0,W,H);
  // simple gradient sky is in CSS; canvas background will be blue-ish
  // draw platforms
  for (let p of platforms){
    drawRoundedRect(p.x, p.y, p.w, p.h, 4, true, false, '#4b5563');
  }
  // draw coins
  for (let c of coins){
    if (c.got) continue;
    ctx.beginPath();
    ctx.fillStyle = '#ffd166';
    ctx.arc(c.x, c.y, c.r, 0, Math.PI*2);
    ctx.fill();
    ctx.strokeStyle = '#a57d00';
    ctx.stroke();
  }
  // draw player
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.w, player.h);
  // eyes
  ctx.fillStyle = '#222';
  ctx.fillRect(player.x + 8, player.y + 12, 6, 6);
  ctx.fillRect(player.x + 22, player.y + 12, 6, 6);
}

function loop(){
  physics();
  render();
  requestAnimationFrame(loop);
}

// initialize
resetGame();
loop();
