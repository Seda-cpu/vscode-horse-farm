
class Horse {

    constructor(id, name, type, image, x, y) {

        this.id = id;
        this.name = name;
        this.type = type;
        this.image = image;

        this.isHovered = false;
        this.heartTimer = 0;
        this.isChasingCarrot = false;

        this.x = x;
        this.y = y;

        this.frameWidth = 80;
        this.frameHeight = 64;
        this.scale = 1;

        this.direction = 1;

        this.currentState = "idle";

        this.frame = 0;
        this.frameTimer = 0;

        this.stateTimer = 0;
        this.stateDuration = randomBetween(2, 5);
    }

    changeState(newState) {

        if (!animations[newState]) {
            return;
        }

        if (this.currentState === newState) {
            return;
        }

        this.currentState = newState;

        this.frame = 0;
        this.frameTimer = 0;
        this.stateTimer = 0;

        const duration = stateDurations[newState];

        this.stateDuration = randomBetween(
            duration.min,
            duration.max
        );

        console.log(
            this.name,
            "New state:",
            this.currentState
        );
    }

    chooseNextState() {

        if (this.currentState !== "idle") {
            return "idle";
        }

        const random = Math.random();

        if (random < 0.5) {
            return "walk";
        }

        if (random < 0.8) {
            return "trot";
        }

        return "gallop";
    }

    updateState(deltaTime) {

        this.stateTimer += deltaTime;

        if (this.stateTimer >= this.stateDuration) {

            this.changeState(
                this.chooseNextState()
            );
        }
    }

    update(deltaTime, canvasWidth, carrot = null) {

        const maxX = Math.max(
            0,
            canvasWidth - this.frameWidth * this.scale
        );

        let reachedCarrot = false;

        // 1. Mutluluk durumu
        if (this.heartTimer > 0) {

            this.heartTimer = Math.max(
                0,
                this.heartTimer - deltaTime
            );

            this.changeState("idle");
        }

        // 2. Havuç takip durumu
        else if (carrot) {

            this.isChasingCarrot = true;

            const targetX = Math.max(
                0,
                Math.min(
                    carrot.x - this.frameWidth * this.scale / 2,
                    maxX
                )
            );

            const distance = targetX - this.x;

            this.direction = distance >= 0 ? 1 : -1;

            this.changeState("gallop");

            const step = animations.gallop.speed * deltaTime;

            if (Math.abs(distance) <= Math.max(step, 5)) {

                this.x = targetX;
                reachedCarrot = true;

            } else {

                this.x += this.direction * step;
            }
        }

        // 3. Normal otonom davranış
        else {

            if (this.isChasingCarrot) {

                this.isChasingCarrot = false;
                this.changeState("idle");
            }

            this.updateState(deltaTime);

            const animation = animations[this.currentState];

            this.x += animation.speed
                * this.direction
                * deltaTime;

            if (this.x > maxX) {
                this.x = maxX;
                this.direction = -1;
            }

            if (this.x < 0) {
                this.x = 0;
                this.direction = 1;
            }
        }

        // 4. Animasyon karesini güncelle
        const animation = animations[this.currentState];

        this.frameTimer += deltaTime * 1000;

        while (
            this.frameTimer >= animation.frameInterval
        ) {

            this.frame = (this.frame + 1)
                % animation.frameCount;

            this.frameTimer -= animation.frameInterval;
        }

        return reachedCarrot;
    }

    eatCarrot() {

        this.isChasingCarrot = false;

        this.changeState("idle");

        this.stateTimer = 0;

        this.heartTimer = 1.5;
    }

    draw(ctx) {

        const animation = animations[this.currentState];

        const row = this.direction === 1
            ? animation.row
            : animation.row + 5;

        ctx.drawImage(
            this.image,
            this.frame * this.frameWidth,
            row * this.frameHeight,
            this.frameWidth,
            this.frameHeight,
            Math.round(this.x),
            Math.round(this.y),
            this.frameWidth * this.scale,
            this.frameHeight * this.scale
        );

        // Atın ismini çiz
        

        if (this.isHovered) {
            ctx.save();

            ctx.font = "12px Arial";
            ctx.fillStyle = "black";
            ctx.textAlign = "center";

            ctx.fillText(
                this.name,
                this.x + this.frameWidth * this.scale / 2,
                this.y - 5
            );

            ctx.restore();
        }

        if (this.heartTimer > 0) {

            ctx.save();

            ctx.font = "14px Arial";
            ctx.textAlign = "center";

            ctx.globalAlpha = Math.min(
                1,
                this.heartTimer / 0.5
            );

            ctx.fillText(
                "❤️",
                this.x + this.frameWidth * this.scale / 2,
                this.y - 10 - (1.5 - this.heartTimer) * 10
            );

            ctx.restore();
        }


    }
}
