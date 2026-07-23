// ---------------------------------------------------------
// SPRITES: sprite sheet definitions (cowboy + horse)
// ---------------------------------------------------------
const SPRITES = {
  cowboy: {
    path: "assets/images/cowboy_sprite.png",
    img: null,
    cols: 7,
    frameWidth: 109,
    frameHeight: 109,
    frameSize: 1,
    animationSpeed: 7,
    colX: [0, 109, 218, 327, 435, 544, 653],
    colW: [109, 109, 109, 108, 109, 109, 109],
    directions: {
      down: {
        row: 0,
        frames: [
          { cropLeft: 16, cropRight: 30, cropTop: 9,  cropBottom: 20 },
          { cropLeft: 16, cropRight: 29, cropTop: 12, cropBottom: 17 },
          { cropLeft: 16, cropRight: 30, cropTop: 16, cropBottom: 13 },
          { cropLeft: 20, cropRight: 24, cropTop: 13, cropBottom: 16 },
          { cropLeft: 24, cropRight: 20, cropTop: 12, cropBottom: 17 },
          { cropLeft: 28, cropRight: 16, cropTop: 16, cropBottom: 13 },
          { cropLeft: 27, cropRight: 18, cropTop: 13, cropBottom: 16 }
        ]
      },
      left: {
        row: 1,
        frames: [
          { cropLeft: 14, cropRight: 30, cropTop: 11, cropBottom: 18 },
          { cropLeft: 11, cropRight: 32, cropTop: 13, cropBottom: 16 },
          { cropLeft: 14, cropRight: 30, cropTop: 16, cropBottom: 14 },
          { cropLeft: 14, cropRight: 28, cropTop: 14, cropBottom: 14 },
          { cropLeft: 19, cropRight: 24, cropTop: 13, cropBottom: 16 },
          { cropLeft: 19, cropRight: 24, cropTop: 16, cropBottom: 14 },
          { cropLeft: 22, cropRight: 20, cropTop: 14, cropBottom: 14 }
        ]
      },
      up: {
        row: 2,
        frames: [
          { cropLeft: 14, cropRight: 28, cropTop: 12, cropBottom: 16 },
          { cropLeft: 16, cropRight: 27, cropTop: 15, cropBottom: 12 },
          { cropLeft: 20, cropRight: 22, cropTop: 18, cropBottom: 8  },
          { cropLeft: 20, cropRight: 22, cropTop: 17, cropBottom: 10 },
          { cropLeft: 22, cropRight: 20, cropTop: 15, cropBottom: 12 },
          { cropLeft: 22, cropRight: 22, cropTop: 18, cropBottom: 8  },
          { cropLeft: 26, cropRight: 17, cropTop: 17, cropBottom: 10 }
        ]
      },
      right: {
        row: 1,
        mirror: true,
        frames: [
          { cropLeft: 14, cropRight: 30, cropTop: 11, cropBottom: 18 },
          { cropLeft: 11, cropRight: 32, cropTop: 13, cropBottom: 16 },
          { cropLeft: 14, cropRight: 30, cropTop: 16, cropBottom: 14 },
          { cropLeft: 14, cropRight: 28, cropTop: 14, cropBottom: 14 },
          { cropLeft: 19, cropRight: 24, cropTop: 13, cropBottom: 16 },
          { cropLeft: 19, cropRight: 24, cropTop: 16, cropBottom: 14 },
          { cropLeft: 22, cropRight: 20, cropTop: 14, cropBottom: 14 }
        ]
      }
    }
  },
  horse: {
    file: "assets/images/horse_sprite.png",
    img: null,
    cols: 4,
    rows: 4,
    frameCount: 4,
    frameSize: 1,
    animationSpeed: 8,
    frameWidth: 0,
    frameHeight: 0,
    directions: {
      S: { row: 0, crops: [ [35, 4, 55, 4], [33, 4, 56, 4], [34, 4, 56, 4], [42, 5, 47, 4] ] },
      A: { row: 1, crops: [ [9, 15, 18, 7], [7, 15, 19, 7], [15, 15, 11, 7], [24, 15, 0, 10] ] },
      W: { row: 2, crops: [ [35, 13, 59, 0], [34, 13, 60, 0], [34, 13, 59, 0], [46, 13, 48, 0] ] },
      D: { row: 3, crops: [ [3, 10, 26, 1], [3, 10, 27, 1], [5, 10, 23, 0], [6, 10, 22, 4] ] }
    }
  }
};

// map horse direction letters <-> cowboy direction words (used for collision box sizing)
const HORSE_DIR_TO_DXDY = {
  S: { dx: 0, dy: 1 },
  W: { dx: 0, dy: -1 },
  A: { dx: -1, dy: 0 },
  D: { dx: 1, dy: 0 }
};

// Transparent clickable area over the Start button on the startScreen image
const startBtn = {
  x: 0,
  y: 0,
  w: 0,
  h: 0
};


// ---------------------------------------------------------
// Game state
// ---------------------------------------------------------
let bgImg;
let combinedImg; // cowboy_on_horse.png, shown after the catch

let totalTime = 15;     // seconds
let timeLeft = totalTime;
let timerStarted = false;

let player = {
  x: 0,
  y: 0,
  speed: 4,
  direction: "down", // down | up | left | right
  moving: false,
  frameIndex: 0,
  frameTimer: 0
};

let horse = {
  x: 0,
  y: 0,
  speed: 7,
  direction: "S", // S | A | W | D
  moving: true,
  frameIndex: 0,
  frameTimer: 0,
  changeTimer: 0,
  changeInterval: 90 // frames before picking a new random direction
};

// half-extent used to keep the horse fully inside the background at all times
const HORSE_MARGIN = 45;
const CATCH_DISTANCE = 50;

let gameState = "start"; // "start" | "story" | "chasing" | "caught"
let storyPanel = 0;

let caughtPos = { x: 0, y: 0 };

// remembers where the background image is actually drawn so we can
// clamp the horse to the visible bg area (bg always covers the full
// canvas via the cover-scale in draw(), so canvas bounds == bg bounds)
let bgBounds = { minX: 0, minY: 0, maxX: 0, maxY: 0 };

function preload() {
  bgImg = loadImage("assets/images/desert_bg.jpg");
  SPRITES.cowboy.img = loadImage(SPRITES.cowboy.path);
  SPRITES.horse.img = loadImage(SPRITES.horse.file);
  combinedImg = loadImage("assets/images/cowboy_on_horse.png");
  startScreen = loadImage("assets/images/start_screen.png");
  story = loadImage("assets/images/cowboy_story.png");
  wood = loadImage("assets/images/wood_texture.png");
}

function setup() {
  createCanvas(windowWidth, windowHeight);

  startBtn.x = width * 0.36; 
  startBtn.y = height * 0.48;
  startBtn.w = width * 0.28; 
  startBtn.h = height * 0.12;
  const s = SPRITES.horse;
  s.frameWidth = s.img.width / s.cols;
  s.frameHeight = s.img.height / s.rows;

  player.x = width / 2 - 80;
  player.y = height / 2;

  horse.x = width / 2 + 80;
  horse.y = height / 2;

  updateBgBounds();
}

function draw() {
  background(0);

  if (gameState === "start") {
    drawStartScreen();
    return;
  }

   if (gameState === "story") {
    drawStoryPanel();
    return;
  }

  drawBackground();

  if (gameState === "chasing") {
    updatePlayer();
    updateHorse();
    checkCollision();
    drawHorse();
    drawPlayer();
    if (timerStarted) {
      updateTimer();
    }
    drawTimer();
  } 
  
  if (gameState === "win")  {
    drawCombined();
    drawCaughtMessage();
  }

  if (gameState === "lose") {
    drawLoseScreen();
    return;
  }

}

function updateTimer() {
  // decrease based on frame rate
  if (frameCount % 60 === 0 && timeLeft > 0) {
    timeLeft--;
  }

  if (timeLeft <= 0) {
    timeLeft = 0;
    timerStarted = false;
    gameState = "lose";
  }
}

function drawTimer() {
  textSize(32);
  fill(255);
  stroke(0);
  strokeWeight(4);
  textAlign(CENTER, TOP);
  text("Time: " + timeLeft, width / 2, 20);
}

function drawStartScreen() {
  image(startScreen, 0, 0, width, height);
  if (
    mouseX > startBtn.x &&
    mouseX < startBtn.x + startBtn.w &&
    mouseY > startBtn.y &&
    mouseY < startBtn.y + startBtn.h
  ) {
    cursor(HAND);   // pointer hand
  } else {
    cursor(ARROW);  // normal cursor
  }
}

function drawLoseScreen() {
  textSize(64);
  fill(255, 146, 20);
  stroke(145, 66, 1)
  strokeWeight(6)
  textFont("American Typewriter");
  text("TOO SLOW COWBOY, THE HORSE ESCAPED!", width / 2, height / 2);
}


// Crop values to remove padding around each storyboard panel
const STORY_CROP = {
  left: 20,   // adjust these
  right: 20,  // adjust these
  top: 10,    // adjust these
  bottom: 10  // adjust these
};

function drawStoryPanel() {
  image(wood, 0, 0, windowWidth, windowHeight);
  fill(0, 0, 0, 180);
  noStroke();
  rect(0, 0, windowWidth, windowHeight);

  const panelCount = 5;
  const fullPanelW = story.width / panelCount;
  const fullPanelH = story.height;

  let sx = storyPanel * fullPanelW;
  let sy = 0;
  let sw = fullPanelW;
  let sh = fullPanelH;

  sx += STORY_CROP.left;
  sy += STORY_CROP.top;
  sw -= STORY_CROP.left + STORY_CROP.right;
  sh -= STORY_CROP.top + STORY_CROP.bottom;

  let scaleF = min(width / sw, height / sh);

  const shrink = 0.6;
  scaleF *= shrink;

  const drawW = sw * scaleF;
  const drawH = sh * scaleF;

  const dx = (width - drawW) / 2;
  const dy = (height - drawH) / 2;

  textSize(42);
  fill(199, 123, 36);
  textFont("American Typewriter");
  textAlign(CENTER, CENTER);
  if (storyPanel === 4) {
    text("SADDLE UP COWBOY, CAPTURE THE HORSE!", width / 2, height - 130);
  }
  else if (storyPanel === 3) {
    text("THE HORSE IS ON THE LOOSE!", width / 2, height - 130);
  }
  else {
    text("PRESS SPACE", width / 2, height - 130);
  }
  image(story, dx, dy, drawW, drawH, sx, sy, sw, sh);
}


function drawBackground() {
  let scaleF = max(width / bgImg.width, height / bgImg.height);
  let imgW = bgImg.width * scaleF;
  let imgH = bgImg.height * scaleF;
  let x = (width - imgW) / 2;
  let y = (height - imgH) / 2;
  image(bgImg, x, y, imgW, imgH);
}

function updateBgBounds() {
  // background is scaled with "cover" behavior so it always fills the
  // entire canvas -> the visible bg area is simply the canvas itself.
  bgBounds = { minX: 0, minY: 0, maxX: width, maxY: height };
}

// ---------------------------------------------------------
// Cowboy (player) - controlled with WASD
// ---------------------------------------------------------
function updatePlayer() {
  if (gameState === "lose") return;
  const spr = SPRITES.cowboy;
  let dx = 0;
  let dy = 0;
  let newDirection = player.direction;

  if (keyIsDown(65)) { dx -= player.speed; newDirection = "left"; }  // A
  if (keyIsDown(68)) { dx += player.speed; newDirection = "right"; } // D
  if (keyIsDown(87)) { dy -= player.speed; newDirection = "up"; }    // W
  if (keyIsDown(83)) { dy += player.speed; newDirection = "down"; }  // S

  player.moving = dx !== 0 || dy !== 0;

  if (player.moving) {
    player.direction = newDirection;
    player.x = constrain(player.x + dx, 0, width);
    player.y = constrain(player.y + dy, 0, height);

    player.frameTimer++;
    if (player.frameTimer >= spr.animationSpeed) {
      player.frameTimer = 0;
      player.frameIndex = (player.frameIndex + 1) % spr.cols;
    }
  } else {
    player.frameTimer = 0;
    player.frameIndex = 0;
  }
}

function drawPlayer() {
  const spr = SPRITES.cowboy;
  const dir = spr.directions[player.direction];
  const frame = dir.frames[player.frameIndex];

  const sx = spr.colX[player.frameIndex] + frame.cropLeft;
  const sy = dir.row * spr.frameHeight + frame.cropTop;
  const sw = spr.colW[player.frameIndex] - frame.cropLeft - frame.cropRight;
  const sh = spr.frameHeight - frame.cropTop - frame.cropBottom;

  const dw = sw * spr.frameSize;
  const dh = sh * spr.frameSize;

  push();
  if (dir.mirror) {
    translate(player.x + dw / 2 - 35, player.y - dh / 2 + 40);
    scale(-1, 1);
    image(spr.img, -dw / 2, -dh / 2, dw, dh, sx, sy, sw, sh);
  } else {
    image(spr.img, player.x - dw / 2, player.y - dh / 2, dw, dh, sx, sy, sw, sh);
  }
  pop();
}

// ---------------------------------------------------------
// Horse - moves around randomly, always stays fully on-screen
// ---------------------------------------------------------
function updateHorse() {
  const s = SPRITES.horse;

  horse.changeTimer++;
  if (horse.changeTimer >= horse.changeInterval) {
    pickNewHorseDirection();
  }

  const move = HORSE_DIR_TO_DXDY[horse.direction];
  let newX = horse.x + move.dx * horse.speed;
  let newY = horse.y + move.dy * horse.speed;

  // If the move would push the horse past the visible background edge,
  // clamp it and immediately pick a fresh direction (steers it back in).
  let hitEdge = false;
  if (newX < bgBounds.minX + HORSE_MARGIN || newX > bgBounds.maxX - HORSE_MARGIN) {
    newX = constrain(newX, bgBounds.minX + HORSE_MARGIN, bgBounds.maxX - HORSE_MARGIN);
    hitEdge = true;
  }
  if (newY < bgBounds.minY + HORSE_MARGIN || newY > bgBounds.maxY - HORSE_MARGIN) {
    newY = constrain(newY, bgBounds.minY + HORSE_MARGIN, bgBounds.maxY - HORSE_MARGIN);
    hitEdge = true;
  }

  horse.x = newX;
  horse.y = newY;

  if (hitEdge) {
    pickNewHorseDirection();
  }

  horse.moving = true;
  horse.frameTimer++;
  if (horse.frameTimer >= s.animationSpeed) {
    horse.frameTimer = 0;
    horse.frameIndex = (horse.frameIndex + 1) % s.frameCount;
  }
}

function pickNewHorseDirection() {
  const dirs = ["S", "A", "W", "D"];
  // bias away from repeating the exact same direction so it visibly changes course
  let choices = dirs.filter(d => d !== horse.direction);
  horse.direction = random(choices);
  horse.changeTimer = 0;
  horse.changeInterval = floor(random(60, 180));
}

function drawHorse() {
  const s = SPRITES.horse;
  const dirData = s.directions[horse.direction];
  const [cropLeft, cropTop, cropRight, cropBottom] = dirData.crops[horse.frameIndex];

  const col = horse.frameIndex;
  const row = dirData.row;

  const sourceX = col * s.frameWidth + cropLeft;
  const sourceY = row * s.frameHeight + cropTop;
  const sourceW = s.frameWidth - cropLeft - cropRight;
  const sourceH = s.frameHeight - cropTop - cropBottom;

  const drawW = sourceW * s.frameSize;
  const drawH = sourceH * s.frameSize;

  const drawX = horse.x - drawW / 2;
  const drawY = horse.y - drawH;

  image(s.img, drawX, drawY, drawW, drawH, sourceX, sourceY, sourceW, sourceH);
}

// ---------------------------------------------------------
// Collision: cowboy catches the horse
// ---------------------------------------------------------
function checkCollision() {
  const d = dist(player.x, player.y, horse.x, horse.y);
  if (d < CATCH_DISTANCE) {
    caughtPos.x = horse.x;
    caughtPos.y = horse.y;
    gameState = "win";
  }
}

function drawCombined() {
  const scale = 0.7; // 60% of original size
  const dw = combinedImg.width * scale;
  const dh = combinedImg.height * scale;
  image(combinedImg, caughtPos.x - dw / 2, caughtPos.y - dh, dw, dh);
}

function drawCaughtMessage() {
  push();
  textSize(64);
  fill(255, 146, 20);
  stroke(145, 66, 1)
  strokeWeight(6)
  textFont("American Typewriter");
  textAlign(CENTER, CENTER);
  text("YOU CAUGHT THE HORSE, \nGREAT WORK COWBOY.", width / 2, height/2);
  pop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateBgBounds();
  startBtn.x = width * 0.35;
  startBtn.y = height * 0.70;
  startBtn.w = width * 0.30;
  startBtn.h = height * 0.10;
}

function keyPressed() {
  // Advance story panels
  if (gameState === "story" && key === " ") {
    storyPanel++;

    if (storyPanel >= 5) {
      // Finished all 5 panels
      storyPanel = 0;
      gameState = "chasing";
      timerStarted = true;
      timeLeft = totalTime;
    }
  }
}


function mouseReleased() {
  if (gameState === "start") {
    if (
      mouseX > startBtn.x &&
      mouseX < startBtn.x + startBtn.w &&
      mouseY > startBtn.y &&
      mouseY < startBtn.y + startBtn.h
    ) {
      gameState = "story"; // go to story instead of chasing
      return;
    }
  }
}