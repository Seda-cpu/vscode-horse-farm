const animations = {
    idle: {
        row: 0,
        frameCount: 9,
        frameInterval: 150,
        speed: 0
    },
    walk: {
        row: 2,
        frameCount: 9,
        frameInterval: 100,
        speed: 40
    },
    trot: {
        row: 3,
        frameCount: 8,
        frameInterval: 90,
        speed: 80
    },
    gallop: {
        row: 4,
        frameCount: 6,
        frameInterval: 80,
        speed: 130
    },
    jump: {
        row: 0,
        leftRow: 1,
        frameCount: 16,
        frameInterval: 65,
        frameWidth: 80,
        frameHeight: 82,
        speed: 130,
        loop: false
    }
};

const stateDurations = { //saniye cinsinden 
    idle:   { min: 2, max: 5 },
    walk:   { min: 3, max: 8 },
    trot:   { min: 2, max: 4 },
    gallop: { min: 3, max: 7 }
};


function randomBetween(min, max) {
    return min + Math.random() * (max - min);
}