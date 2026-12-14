const game = document.getElementById("game");
const player = document.getElementById("player");
const scoreText = document.getElementById("score");
const livesText = document.getElementById("lives");
const scoreChange = document.getElementById("scoreChange");
const livesChange = document.getElementById("livesChange");
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const finalScore = document.getElementById("finalScore");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const musicButton = document.getElementById("musicButton");

const backgroundMusic = new Audio("audio/background-music.mp3");
const pointSound = new Audio("audio/+point.mp3");
const healthSound = new Audio("audio/-health.mp3");

backgroundMusic.loop = true;
backgroundMusic.volume = 0.35;
pointSound.volume = 0.7;
healthSound.volume = 0.7;

const itemImages = [
    { name: "Blume", image: "img/Blume.png", chance: 50 },
    { name: "Pilz", image: "img/Pilz_bad.png", chance: 25 },
    { name: "Herz", image: "img/Herz.png", chance: 20 },
    { name: "Glocke", image: "img/Glocke.png", chance: 5 }
];

let points = 0;
let lives = 5;
let gameRunning = false;
let spawnTimer;
let itemTimers = [];
let invincible = false;
let invincibleTimer;
let musicOn = true;

function movePlayer(clientX) {
    const gameRect = game.getBoundingClientRect();
    const maxX = game.offsetWidth - player.offsetWidth;
    let x = clientX - gameRect.left - player.offsetWidth / 2;

    if (x < 0) x = 0;
    if (x > maxX) x = maxX;

    player.style.left = x + "px";
    player.style.transform = "none";
}

game.addEventListener("touchmove", (event) => {
    event.preventDefault();
    movePlayer(event.touches[0].clientX);
});

game.addEventListener("mousemove", (event) => {
    movePlayer(event.clientX);
});

function spawnItem() {
    if (!gameRunning) return;

    const item = document.createElement("div");
    item.classList.add("item");

    let randomNumber = Math.random() * 100;
    let catchItem = itemImages[0];

    for (let i = 0; i < itemImages.length; i++) {
        if (randomNumber < itemImages[i].chance) {
            catchItem = itemImages[i];
            break;
        }
        randomNumber -= itemImages[i].chance;
    }

    if (catchItem.name === "Pilz") {
        item.classList.add("bad");
    } else {
        item.classList.add(catchItem.name);
    }
    item.style.backgroundImage = 'url("' + catchItem.image + '")';

    item.style.left = Math.random() * (game.offsetWidth - 50) + "px";
    item.style.top = "-50px";
    game.appendChild(item);
    moveItem(item);
}

function shakeLives() {
    livesText.classList.remove("shake");
    void livesText.offsetWidth;
    livesText.classList.add("shake");
}

function showChange(element, text) {
    clearTimeout(element.hideTimer);
    element.textContent = text;
    element.classList.remove("show");
    void element.offsetWidth;
    element.classList.add("show");

    element.hideTimer = setTimeout(() => {
        element.classList.remove("show");
    }, 900);
}

function playSound(sound) {
    sound.currentTime = 0;
    sound.play();
}

function toggleMusic() {
    if (musicOn) {
        backgroundMusic.pause();
        musicButton.textContent = "Musik: Aus";
        musicOn = false;
    } else {
        backgroundMusic.play();
        musicButton.textContent = "Musik: An";
        musicOn = true;
    }
}

function startInvincibility() {
    invincible = true;
    player.classList.add("invincible");

    clearTimeout(invincibleTimer);
    invincibleTimer = setTimeout(() => {
        invincible = false;
        player.classList.remove("invincible");
    }, 1000);
}

function moveItem(item) {
    let y = -50;

    const interval = setInterval(() => {
        y += 5;
        item.style.top = y + "px";

        const itemRect = item.getBoundingClientRect();
        const playerRect = player.getBoundingClientRect();

        const touchesPlayer =
            itemRect.left < playerRect.right &&
            itemRect.right > playerRect.left &&
            itemRect.top < playerRect.bottom &&
            itemRect.bottom > playerRect.top;

        if (touchesPlayer) {
            if (item.classList.contains("bad") && !invincible) {
                lives -= 1;
                livesText.textContent = lives + " Leben";
                shakeLives();
                showChange(livesChange, "-1");
                playSound(healthSound);
                startInvincibility();

                if (lives <= 0) {
                    gameOver();
                }
            } else if (item.classList.contains("Glocke") && !invincible) {
                lives -= 2;
                if (lives < 0) lives = 0;

                livesText.textContent = lives + " Leben";
                shakeLives();
                showChange(livesChange, "-2");
                playSound(healthSound);
                startInvincibility();

                if (lives <= 0) {
                    gameOver();
                }
            } else if (item.classList.contains("Herz")) {
                points += 5;
                scoreText.textContent = points + " Punkte";
                showChange(scoreChange, "+5");
                playSound(pointSound);
            } else if (!item.classList.contains("bad") &&
                       !item.classList.contains("Glocke")) {
                points += 1;
                scoreText.textContent = points + " Punkte";
                showChange(scoreChange, "+1");
                playSound(pointSound);
            }

            item.remove();
            clearInterval(interval);
        }

        if (y > game.offsetHeight) {
            item.remove();
            clearInterval(interval);
        }
    }, 20);

    itemTimers.push(interval);
}

function startGame() {
    points = 0;
    lives = 3;
    gameRunning = true;
    invincible = false;

    clearTimeout(invincibleTimer);
    player.classList.remove("invincible");
    if (musicOn) {
        backgroundMusic.play();
    }

    scoreText.textContent = "0 Punkte";
    livesText.textContent = "3 Leben";
    startScreen.classList.add("hidden");
    gameOverScreen.classList.add("hidden");

    player.style.left = "50%";
    player.style.transform = "translateX(-50%)";

    clearInterval(spawnTimer);
    spawnTimer = setInterval(spawnItem, 1000);
}

function gameOver() {
    gameRunning = false;
    clearInterval(spawnTimer);

    itemTimers.forEach((timer) => clearInterval(timer));
    itemTimers = [];

    document.querySelectorAll(".item").forEach((item) => item.remove());

    finalScore.textContent = points + " Punkte";
    gameOverScreen.classList.remove("hidden");
}

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);
musicButton.addEventListener("click", toggleMusic);