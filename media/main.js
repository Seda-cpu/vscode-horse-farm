
const canvas = document.getElementById("farm");
const ctx = canvas.getContext("2d");
const vscode = acquireVsCodeApi();


let mouseX = -1;
let mouseY = -1;
let carrot = null;

let currentTheme = "none";
let backgroundImage = null;
let backgroundRequestId = 0;

let obstacle = null;

ctx.imageSmoothingEnabled = false;

const horses = [];

const horseTypes = {
    black: "assets/horses/Horse_fullcolor_black.png",
    brown: "assets/horses/Horse_fullcolor_brown.png",
    white: "assets/horses/Horse_fullcolor_White.png",
    beigePaint: "assets/horses/Horse_paint_beige.png",
    blackPaint: "assets/horses/Horse_paint_black.png",
    beigeSocks: "assets/horses/Horse_socks_beige.png",
    brownSocks: "assets/horses/Horse_socks_brown.png"
};

const horseImages = {};

const horseJumpTypes = {
    black: "assets/jumps/Horse_fullcolor_black_jump.png",
    brown: "assets/jumps/Horse_fullcolor_brown_jump.png",
    white: "assets/jumps/Horse_fullcolor_white_jump.png",
    beigePaint: "assets/jumps/Horse_paint_beige_jump.png",
    blackPaint: "assets/jumps/Horse_paint_black_jump.png",
    beigeSocks: "assets/jumps/Horse_socks_beige_jump.png",
    brownSocks: "assets/jumps/Horse_socks_brown_jump.png"
};

const horseJumpImages = {};

let lastTime = null;


function loadImage(src) {

    return new Promise((resolve, reject) => {

        const image = new Image();

        image.onload = () => resolve(image);

        image.onerror = () => reject(
            new Error(`Image could not be loaded: ${src}`)
        );

        image.src = src;
    });
}

function addHorse(id, name, type) {

    const image = horseImages[type];

    if (!image) {
        console.error("Invalid horse type:", type);
        return;
    }

    const x = randomBetween(
        0,
        Math.max(0, canvas.width - 80)
    );

    const y = canvas.height - 64;

    const horse = new Horse(
        id,
        name,
        type,
        image,
        x,
        y,
        horseJumpImages[type]
    );

    horses.push(horse);

    return horse;
}

function syncHorses(savedHorses) {

    const savedIds = new Set(
        savedHorses.map(horse => horse.id)
    );

    // Artık kayıtlı olmayan atları kaldır
    for (let i = horses.length - 1; i >= 0; i--) {

        if (!savedIds.has(horses[i].id)) {
            horses.splice(i, 1);
        }
    }

    // Kayıtlı atları kontrol et
    for (const savedHorse of savedHorses) {

        const existingHorse = horses.find(
            horse => horse.id === savedHorse.id
        );

        if (existingHorse) {

            existingHorse.name = savedHorse.name;

        } else {

            addHorse(
                savedHorse.id,
                savedHorse.name,
                savedHorse.type
            );
        }
    }
}

function throwCarrot() {

    if (horses.length === 0) {
        return;
    }

    carrot = {
        x: randomBetween(
            20,
            Math.max(20, canvas.width - 20)
        ),
        y: canvas.height - 10
    };
}

function drawCarrot() {

    if (!carrot) {
        return;
    }

    ctx.save();

    ctx.font = "16px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "🥕",
        carrot.x,
        carrot.y
    );

    ctx.restore();
}

function drawObstacle() {

    if (!obstacle) {
        return;
    }

    const x = Math.round(
        obstacle.x - obstacle.width / 2
    );

    const y = canvas.height - obstacle.height;

    ctx.save();

    // Ahşap dikmeler
    ctx.fillStyle = "#8b6747";

    ctx.fillRect(x, y, 3, obstacle.height);

    ctx.fillRect(
        x + obstacle.width - 3,
        y,
        3,
        obstacle.height
    );

    // Dikmelerin açık renkli kenarları
    ctx.fillStyle = "#c6a57c";

    ctx.fillRect(x, y, 1, obstacle.height);

    ctx.fillRect(
        x + obstacle.width - 3,
        y,
        1,
        obstacle.height
    );

    // Kırmızı-beyaz engel sırıkları
    const polePositions = [4, 12];

    for (const poleY of polePositions) {

        for (let i = 0; i < 6; i++) {

            ctx.fillStyle = i % 2 === 0
                ? "#b94848"
                : "#f5eee2";

            ctx.fillRect(
                x + 3 + i * 4,
                y + poleY,
                4,
                4
            );

            // Sırık gölgesi
            ctx.fillStyle = "rgba(0, 0, 0, 0.2)";

            ctx.fillRect(
                x + 3 + i * 4,
                y + poleY + 3,
                4,
                1
            );
        }
    }

    // Engel ayakları
    ctx.fillStyle = "#705239";

    ctx.fillRect(
        x - 1,
        y + obstacle.height - 2,
        5,
        2
    );

    ctx.fillRect(
        x + obstacle.width - 4,
        y + obstacle.height - 2,
        5,
        2
    );

    ctx.restore();
}




function changeTheme(theme, backgroundUri) {

    const requestId = ++backgroundRequestId;

    if (theme === "none" || !backgroundUri) {

        currentTheme = "none";
        backgroundImage = null;

        return;
    }

    const image = new Image();

    image.onload = () => {

        if (requestId !== backgroundRequestId) {
            return;
        }

        backgroundImage = image;
        currentTheme = theme;
    };

    image.onerror = () => {

        console.error(
            "Background could not be loaded:",
            backgroundUri
        );
    };

    image.src = backgroundUri;
}

function drawBackground() {

    if (!backgroundImage) {

        ctx.fillStyle = "#ffffff";

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        return;
    }

    const scale = Math.max(
        canvas.width / backgroundImage.width,
        canvas.height / backgroundImage.height
    );

    const width = backgroundImage.width * scale;
    const height = backgroundImage.height * scale;

    const x = (canvas.width - width) / 2;
    const y = canvas.height - height;

    ctx.save();

    ctx.imageSmoothingEnabled = false;

    ctx.drawImage(
        backgroundImage,
        x,
        y,
        width,
        height
    );

    ctx.restore();
}


function toggleObstacle() {

    if (obstacle) {

        obstacle = null;
        return;
    }

    if (canvas.width < 240) {
        return;
    }

    obstacle = {
        x: Math.round(canvas.width / 2),
        width: 30,
        height: 20
    };
}



function animate(timestamp) {

    if (lastTime === null) {
        lastTime = timestamp;
    }

    const deltaTime = Math.min(
        (timestamp - lastTime) / 1000,
        0.1
    );

    lastTime = timestamp;

    ctx.clearRect(
        0, 0, canvas.width, canvas.height
    );

    drawBackground();

    drawObstacle();

    // Atların davranışlarını güncelle
    for (const horse of horses) {

        const reachedCarrot = horse.update(
            deltaTime,
            canvas.width,
            carrot,
            obstacle
        );

        if (carrot && reachedCarrot) {

            horse.eatCarrot();

            carrot = null;
        }
    }

    // Mouse kontrolü
    updateHover();

    // Havucu çiz
    drawCarrot();

    // Atları çiz
    for (const horse of horses) {

        horse.draw(ctx);
    }

    requestAnimationFrame(animate);
}




function updateHover() {

    let hoveredHorse = null;

    for (const horse of horses) {

        horse.isHovered = false;

        const width = horse.frameWidth * horse.scale;
        const height = horse.frameHeight * horse.scale;

        if (
            mouseX >= horse.x &&
            mouseX <= horse.x + width &&
            mouseY >= horse.y &&
            mouseY <= horse.y + height
        ) {
            hoveredHorse = horse;
        }
    }

    if (hoveredHorse) {
        hoveredHorse.isHovered = true;
    }

    canvas.style.cursor = hoveredHorse
        ? "pointer"
        : "default";
}


window.addEventListener("message", event => {

    const message = event.data;

    switch (message.command) {

        case "syncHorses":
            syncHorses(message.horses);
            break;

        case "throwCarrot":
            throwCarrot();
            break;

        case "changeTheme":
            changeTheme(message.theme, message.backgroundUri);
            break;

        case "toggleObstacle":
            toggleObstacle();
            break;

    }
});

canvas.addEventListener("mousemove", event => {

    const rect = canvas.getBoundingClientRect();

    mouseX = (event.clientX - rect.left)
        * canvas.width / rect.width;

    mouseY = (event.clientY - rect.top)
        * canvas.height / rect.height;
});

canvas.addEventListener("mouseleave", () => {

    mouseX = -1;
    mouseY = -1;
});

async function init() {

    //for (const [type, path] of Object.entries(horseTypes)) {
    //    horseImages[type] = await loadImage(path);
    //}

    for (const [type, path] of Object.entries(horseTypes)) {

        try {
            horseImages[type] = await loadImage(path);

            console.log(
                "Loaded:", type,
                horseImages[type].naturalWidth,
                horseImages[type].naturalHeight
            );

        } catch (error) {
            console.error("Failed:", type, path);
        }
    }

    for (const [type, path] of Object.entries(horseJumpTypes)) {

        try {
            horseJumpImages[type] = await loadImage(path);

            console.log(
                "Jump loaded:",
                type,
                horseJumpImages[type].naturalWidth,
                horseJumpImages[type].naturalHeight
            );

        } catch (error) {
            console.error("Jump failed:", type, path);
        }
    }

    //addHorse("Jade", "black");
    //addHorse("Poyraz", "brown");
    //addHorse("Alcan", "white");



    requestAnimationFrame(animate);

    vscode.postMessage({
        command: "ready"
    });
}

function resizeCanvas() {

    canvas.width = Math.max(
        80,
        Math.floor(canvas.clientWidth)
    );

    canvas.height = 200;

    ctx.imageSmoothingEnabled = false;

    for (const horse of horses) {

        horse.y = canvas.height -
            horse.frameHeight * horse.scale;

        horse.x = Math.max(
            0,
            Math.min(
                horse.x,
                canvas.width -
                horse.frameWidth * horse.scale
            )
        );
    }

    if (carrot) {

        carrot.x = Math.max(
            20,
            Math.min(
                carrot.x,
                canvas.width - 20
            )
        );

        carrot.y = canvas.height - 10;
    }

    if (obstacle) {
        if (canvas.width < 240) {
            obstacle = null;
        } else {
            obstacle.x = Math.round(
                canvas.width / 2
            );
        }
    }
}



const resizeObserver = new ResizeObserver(
    resizeCanvas
);

resizeObserver.observe(canvas);

resizeCanvas();



init().catch(console.error);