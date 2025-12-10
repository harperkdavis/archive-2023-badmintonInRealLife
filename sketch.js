const input = { keys: {}, mouse: {} }
const INTRO_THRESHOLD = 0.1;
const game = {
    playerX: 0,
    playerY: 0,
    playerVelX: 0,
    playerVelY: 0,

    paddleAngle: 0,
    paddleX: 0,
    paddleY: 0,

    birdies: [
        {
            x: 0,
            y: -200,
            vx: 0,
            vy: 1,
        }
    ],

    cameraX: 0,
    cameraTargetX: 0,
    cameraY: -200,
    cameraTargetY: -100,
    cameraZoom: 10,
    cameraZoomTarget: 1,
    cameraRotation: 0,
    cameraRotationTarget: 0,

    cameraShake: 0,

    introVal: 1,
    mouseHasMoved: false,
    gameStarted: false,

    aimX: 0,
    aimY: 0,
    
    shakeX: 0,
    shakeY: 0,
    shakeRotation: 0,
    shakeZoom: 0,

    boundsAspect: 1,
    boundsAspectTarget: 1,
    boundsWidth: 0,
    boundsHeight: 0,

    boundsShrink: 0.9,
    boundsShrinkTarget: 1,

    bounds: [],
    screenEdge: [],

    cameraMatrix: null,
    inverseCameraMatrix: null,
};
const gameInitial = { ...game};

function setup() {
    noCursor();
    createCanvas();
    windowResized();
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    game.boundsAspectTarget = 1;
    game.aimX = width / 2;
    game.aimY = height / 2;
}

function mouseMoved() {
    game.mouseHasMoved = true;
}

function mouseClicked() {
    if (!game.gameStarted) {
        game.gameStarted = true;
        console.log('game started');
        game.introVal = 0;
        game.boundsShrink = 1;
        game.cameraZoom = 1;
        game.cameraZoomTarget = 1;
        game.cameraRotation = 0;
        game.cameraRotationTarget = 0;
        game.cameraTargetX = 0;
        game.cameraTargetY = -100;
        game.birdies = [
            {
                x: 0,
                y: -200,
                vx: 0,
                vy: -10,
            }
        ]
    }
}

function keyPressed() {
    input.keys[keyCode] = 0;
}

function keyReleased() {
    input.keys[keyCode] = -1;
}

function mousePressed() {
    input.mouse[mouseButton] = 0;
}

function mouseReleased() {
    input.mouse[mouseButton] = -1;
}

function updateInput() {
    for (let key in input.keys) {
        if (input.keys[key] >= 0) {
            input.keys[key] += 1;
        }
    }
    for (let button in input.mouse) {
        if (input.mouse[button] >= 0) {
            input.mouse[button] += 1;
        }
    }
}

function drawBirdie(birdie) {
    const { x, y, vx, vy } = birdie;

    const ang = atan2(vx, vy);

    stroke(127, 100);
    noFill();
    line(x, y, x - sin(ang) * 25, y - cos(ang) * 25);
    line(x, y, x - sin(ang - 0.3) * 25, y - cos(ang - 0.3) * 25);
    line(x, y, x - sin(ang + 0.3) * 25, y - cos(ang + 0.3) * 25);
    line(x - sin(ang - 0.3) * 20, y - cos(ang - 0.3) * 20, x - sin(ang + 0.3) * 20, y - cos(ang + 0.3) * 20);
    line(x - sin(ang - 0.3) * 15, y - cos(ang - 0.3) * 15, x - sin(ang + 0.3) * 15, y - cos(ang + 0.3) * 15);
    line(x - sin(ang - 0.3) * 10, y - cos(ang - 0.3) * 10, x - sin(ang + 0.3) * 10, y - cos(ang + 0.3) * 10);


    stroke(0);
    fill(200 + random(0, 50), 100, 100);
    ellipse(x, y, 8, 8);


}

function update() {

    game.introVal = lerp(game.introVal, 0, 0.1);

    game.cameraShake = lerp(game.cameraShake, 0, 0.1);
    game.cameraShake = min(max(game.cameraShake, 0), 1000);

    game.boundsShrink = lerp(game.boundsShrink, game.boundsShrinkTarget, 0.1);

    game.shakeX = lerp(game.shakeX, random(-game.cameraShake, game.cameraShake), 0.5);
    game.shakeY = lerp(game.shakeY, random(-game.cameraShake, game.cameraShake), 0.5);
    game.shakeRotation = lerp(game.shakeRotation, random(-game.cameraShake, game.cameraShake) / 360, 0.5);
    game.shakeZoom = 0;

    game.aimX = lerp(game.aimX, game.mouseHasMoved ? mouseX : width / 2, 0.5) + random(-game.cameraShake, game.cameraShake) + game.shakeX;
    game.aimY = lerp(game.aimY, game.mouseHasMoved ? mouseY : height / 2, 0.5) + random(-game.cameraShake, game.cameraShake) + game.shakeY;
    
    const normMouseX = (game.aimX / width - 0.5) * 2;
    const normMouseY = (game.aimY / height - 0.5) * 2;

    game.boundsAspect = lerp(game.boundsAspect, game.boundsAspectTarget, 0.5);
    game.boundsAspect = min(max(game.boundsAspect, 0.5), 2);
    const aspectZoom = 1 / (abs(game.boundsAspect - 1) + 1);

    game.cameraX = lerp(game.cameraX, game.cameraTargetX + normMouseX * 20, 0.1) + game.shakeX;
    game.cameraY = lerp(game.cameraY, game.cameraTargetY + normMouseY * 20, 0.1) + game.shakeY;
    game.cameraZoom = lerp(game.cameraZoom, game.cameraZoomTarget, 0.1) + game.shakeZoom;
    game.cameraRotation = lerp(game.cameraRotation, game.cameraRotationTarget, 0.1) + game.shakeRotation;

    game.cameraMatrix = new Matrix();
    game.cameraMatrix.translate(width / 2, height / 2);
    game.cameraMatrix.scale(game.cameraZoom * aspectZoom, game.cameraZoom * aspectZoom);
    game.cameraMatrix.rotate(game.cameraRotation);
    game.cameraMatrix.translate(-game.cameraX, -game.cameraY);

    game.inverseCameraMatrix = game.cameraMatrix.getInverse();

    console.log({...game});

    
    const edge = width * (1 / 16);
    const bw = width - edge;
    const bh = height - edge;

    game.boundsWidth = (bw / max(game.boundsAspect, 1)) * game.boundsShrink;
    game.boundsHeight = bh * min(game.boundsAspect, 1) * game.boundsShrink;

    const w2 = width / 2, h2 = height / 2, bw2 = game.boundsWidth / 2, bh2 = game.boundsHeight / 2;
    game.bounds = [
        screenToWorld(w2 - bw2, h2 - bh2), // top left
        screenToWorld(w2 + bw2, h2 - bh2), // top right
        screenToWorld(w2 + bw2, h2 + bh2), // bottom right
        screenToWorld(w2 - bw2, h2 + bh2), // bottom left
    ];

    game.screenEdge = [
        screenToWorld(0, 0),
        screenToWorld(width, 0),
        screenToWorld(width, height),
        screenToWorld(0, height),
    ];

    const armOriginX = game.playerX;
    const armOriginY = game.playerY - 60;

    const aimWorld = screenToWorld(game.aimX, game.aimY);

    const armTargetX = aimWorld.x;
    const armTargetY = aimWorld.y;

    const armDistance = dist(armOriginX, armOriginY, armTargetX, armTargetY);
    const wantedArmDistance = min(armDistance, 50);

    const armAngle = atan2(armTargetY - armOriginY, armTargetX - armOriginX);
    const armX = armOriginX + cos(armAngle) * wantedArmDistance;
    const armY = armOriginY + sin(armAngle) * wantedArmDistance;

    game.paddleAngle = lerp(game.paddleAngle, armAngle, 0.1);
    game.paddleX = lerp(game.paddleX, armX, 0.1);
    game.paddleY = lerp(game.paddleY, armY, 0.1);

    game.cameraTargetX = game.playerX;
    game.cameraTargetY = game.playerY - 100;

    if (!game.gameStarted) {
        return; ////////////////////////////////////////////////////////
    }

    let inputX = 0;
    if (input.keys['A'.charCodeAt(0)] >= 0) {
        inputX -= 1;
    }
    if (input.keys['D'.charCodeAt(0)] >= 0) {
        inputX += 1;
    }

    if (input.keys['X'.charCodeAt(0)] == 0) {
        game.cameraShake += 100;
    }

    if (input.mouse[LEFT] == 0) {
        game.birdies[0].vx += random(-10, 10);
        game.birdies[0].vy *= 2;
    }

    game.playerVelX = lerp(game.playerVelX, inputX * 5, 0.1);
    game.playerX += game.playerVelX;

    console.log(game.playerX);

    for (const birdie of game.birdies) {
        birdie.vy += 0.5;
        birdie.x += birdie.vx;
        birdie.y += birdie.vy;

        if (birdie.y > 0) {
            birdie.y = 0;
            birdie.vy *= -0.9;
            birdie.vx *= 0.9;
        }
        
        const screenBirdie = worldToScreen(birdie.x, birdie.y);
        if (screenBirdie.x < w2 - bw2) {
            const distance = screenBirdie.x - (w2 - bw2);
            game.cameraShake += 5;
            birdie.vx += (distance ** 2) / 100;
            birdie.vy *= 0.9;
        }
        if (screenBirdie.x > w2 + bw2) {
            const distance = screenBirdie.x - (w2 + bw2);
            game.cameraShake += 5;
            birdie.vx -= (distance ** 2) / 100;
            birdie.vy *= 0.9;
        }
        if (screenBirdie.y < h2 - bh2) {
            const distance = screenBirdie.y - (h2 - bh2);
            game.cameraShake += 5;
            birdie.vy += (distance ** 2) / 100;
            birdie.vx *= 0.9;
        }
        if (screenBirdie.y > h2 + bh2) {
            const distance = screenBirdie.y - (h2 + bh2);
            game.cameraShake += 5;
            birdie.vy -= (distance ** 2) / 100;
            birdie.vx *= 0.9;
        }
    }
}

function worldToScreen(x, y) {
    const p = game.cameraMatrix.applyToPoint(x, y);
    return p;
}

function screenToWorld(x, y) {
    const p = game.inverseCameraMatrix.applyToPoint(x, y);
    return p;
}


function draw() {
    update();
    updateInput();
    background(250);

    push(); /////////////////////////////////
    applyMatrix(game.cameraMatrix.a, game.cameraMatrix.b, game.cameraMatrix.c, game.cameraMatrix.d, game.cameraMatrix.e, game.cameraMatrix.f);

    fill(0);
    noStroke();
    rect(-100000, 0, 200000, 200000);

    textAlign(LEFT, TOP);
    textSize(32);
    fill(0);
    text('badminton', 0, -300);
    textSize(16);
    text('in real life', 0, -270);
    if (!game.gameStarted) {
        textSize(12);
        textAlign(LEFT, CENTER);
        fill(game.introVal * 255)
        text('click to serve', 20, -200);
    }

    fill(100);
    stroke(0);

    rect(game.playerX - 15, game.playerY - 100, 30, 100);
    rect(game.playerX - 20, game.playerY - 110, 40, 40);

    rect(game.paddleX - 5, game.paddleY - 5 , 10, 10);

    for (const birdie of game.birdies) {
        drawBirdie(birdie);
    }

    blendMode(DIFFERENCE);
    noFill();
    stroke(game.introVal > INTRO_THRESHOLD ? (frameCount % 4 >= 2 ? 255 : 0) : 255);
    const p = screenToWorld(game.aimX, game.aimY);
    const m = screenToWorld(mouseX, mouseY);
    if (mouseX !== 0 && mouseY !== 0) {
        line(p.x, p.y, m.x, m.y);
    }
    line(p.x - 10, p.y, p.x + 10, p.y);
    line(p.x, p.y - 10, p.x, p.y + 10);

    blendMode(BLEND);


    pop(); /////////////////////////////////

    

    resetMatrix();
    translate(width / 2, height / 2);
    translate(random(-game.cameraShake, game.cameraShake) / 4, random(-game.cameraShake, game.cameraShake) / 4);
    rotate(random(-game.cameraShake, game.cameraShake) / 4 /  360);
    translate(-width / 2, -height / 2);

    fill(127, 127);
    noStroke();
    
    rect(-400, -400, width + 800, (height - game.boundsHeight) / 2 + 400);
    rect(-400, height - (height - game.boundsHeight) / 2, width + 800, (height - game.boundsHeight) / 2 + 400);
    rect(-400, (height - game.boundsHeight) / 2, (width - game.boundsWidth) / 2 + 400, game.boundsHeight);
    rect(width - (width - game.boundsWidth) / 2, (height - game.boundsHeight) / 2, (width - game.boundsWidth) / 2 + 400, game.boundsHeight);

    noFill();
    stroke(255);

    blendMode(DIFFERENCE);
    
    rect(width / 2 - game.boundsWidth / 2 + 1, height / 2 - game.boundsHeight / 2 + 1, game.boundsWidth - 2, game.boundsHeight - 2);

    line(width / 2 - game.boundsWidth / 2 + 10, height / 2 - game.boundsHeight / 2 + 10, width / 2 - game.boundsWidth / 2 + 50, height / 2 - game.boundsHeight / 2 + 10);
    line(width / 2 - game.boundsWidth / 2 + 10, height / 2 - game.boundsHeight / 2 + 10, width / 2 - game.boundsWidth / 2 + 10, height / 2 - game.boundsHeight / 2 + 50);

    line(width / 2 + game.boundsWidth / 2 - 10, height / 2 - game.boundsHeight / 2 + 10, width / 2 + game.boundsWidth / 2 - 50, height / 2 - game.boundsHeight / 2 + 10);
    line(width / 2 + game.boundsWidth / 2 - 10, height / 2 - game.boundsHeight / 2 + 10, width / 2 + game.boundsWidth / 2 - 10, height / 2 - game.boundsHeight / 2 + 50);

    line(width / 2 + game.boundsWidth / 2 - 10, height / 2 + game.boundsHeight / 2 - 10, width / 2 + game.boundsWidth / 2 - 50, height / 2 + game.boundsHeight / 2 - 10);
    line(width / 2 + game.boundsWidth / 2 - 10, height / 2 + game.boundsHeight / 2 - 10, width / 2 + game.boundsWidth / 2 - 10, height / 2 + game.boundsHeight / 2 - 50);

    line(width / 2 - game.boundsWidth / 2 + 10, height / 2 + game.boundsHeight / 2 - 10, width / 2 - game.boundsWidth / 2 + 50, height / 2 + game.boundsHeight / 2 - 10);
    line(width / 2 - game.boundsWidth / 2 + 10, height / 2 + game.boundsHeight / 2 - 10, width / 2 - game.boundsWidth / 2 + 10, height / 2 + game.boundsHeight / 2 - 50);

    blendMode(BLEND);
}