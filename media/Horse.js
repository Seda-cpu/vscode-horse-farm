
class Horse {

    constructor(id, name, type, image, x, y, jumpImage = null) {

        this.id = id;
        this.name = name;
        this.type = type;
        this.image = image;

        this.jumpImage = jumpImage;
        this.isJumping = false;
        this.jumpElapsed = 0;

        this.isHovered = false;
        this.heartTimer = 0;
        this.isChasingCarrot = false;

        this.isApproachingObstacle = false;
        this.obstacleCooldown = 0;

        this.obstacleDetectionDistance = 120;
        this.jumpTriggerDistance = 68;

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

        if (duration) {
            this.stateDuration = randomBetween(
                duration.min,
                duration.max
            );
        } else {
            this.stateDuration = Infinity;
        }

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


    startJump() {

        if (this.isJumping || !this.jumpImage) {
            return;
        }

        if (this.heartTimer > 0) {
            return;
        }

        this.isJumping = true;
        this.jumpElapsed = 0;

        this.changeState("jump");
    }


    updateJump(deltaTime, canvasWidth) {

        const animation = animations.jump;

        const duration =
            animation.frameCount *
            animation.frameInterval / 1000;

        const remaining = Math.max(
            0,
            duration - this.jumpElapsed
        );

        const stepTime = Math.min(deltaTime, remaining);

        this.jumpElapsed += stepTime;

        // Yatay hareket
        this.x += animation.speed
            * this.direction
            * stepTime;

        const maxX = Math.max(
            0,
            canvasWidth - this.frameWidth * this.scale
        );

        this.x = Math.max(
            0,
            Math.min(this.x, maxX)
        );

        // Animasyon karesi
        this.frame = Math.min(
            animation.frameCount - 1,
            Math.floor(
                this.jumpElapsed * 1000 /
                animation.frameInterval
            )
        );

        // Atlama tamamlandı
        if (this.jumpElapsed >= duration) {

            this.isJumping = false;
            this.jumpElapsed = 0;

            this.isApproachingObstacle = false;

            this.obstacleCooldown = 1.5;

            this.changeState("gallop");

            this.stateDuration = randomBetween(1, 2);
        }
    }





    updateState(deltaTime) {

        this.stateTimer += deltaTime;

        if (this.stateTimer >= this.stateDuration) {

            this.changeState(
                this.chooseNextState()
            );
        }
    }

    updateAnimation(deltaTime) {

        const animation = animations[this.currentState];

        this.frameTimer += deltaTime * 1000;

        while (
            this.frameTimer >= animation.frameInterval
        ) {

            this.frame = (this.frame + 1)
                % animation.frameCount;

            this.frameTimer -= animation.frameInterval;
        }
    }





    update(
        deltaTime,
        canvasWidth,
        carrot = null,
        obstacle = null
    ) {

        this.obstacleCooldown = Math.max(
            0,
            this.obstacleCooldown - deltaTime
        );

        // 1. Devam eden atlama
        if (this.isJumping) {

            this.updateJump(deltaTime, canvasWidth);

            return false;
        }

        const maxX = Math.max(
            0,
            canvasWidth - this.frameWidth * this.scale
        );

        let reachedCarrot = false;

        // 2. Mutluluk durumu
        if (this.heartTimer > 0) {

            this.isApproachingObstacle = false;

            this.heartTimer = Math.max(
                0,
                this.heartTimer - deltaTime
            );

            this.changeState("idle");
        }

        // 3. Havuç takibi
        else if (carrot) {

            this.isChasingCarrot = true;

            const targetX = Math.max(
                0,
                Math.min(
                    carrot.x -
                    this.frameWidth * this.scale / 2,
                    maxX
                )
            );

            const distance = targetX - this.x;

            this.direction = distance >= 0 ? 1 : -1;

            this.changeState("gallop");

            const horseCenter =
                this.x + this.frameWidth * this.scale / 2;

            const targetCenter =
                targetX + this.frameWidth * this.scale / 2;

            // Engel at ile havuç arasında mı?
            const obstacleBetween = obstacle &&
                (obstacle.x - horseCenter) *
                    this.direction > 0 &&
                (targetCenter - obstacle.x) *
                    this.direction > 0;

            if (
                this.updateObstacle(
                    deltaTime,
                    canvasWidth,
                    obstacleBetween ? obstacle : null
                )
            ) {

                if (!this.isJumping) {
                    this.updateAnimation(deltaTime);
                }

                return false;
            }

            const step =
                animations.gallop.speed * deltaTime;

            if (
                Math.abs(distance) <= Math.max(step, 5)
            ) {

                this.x = targetX;
                reachedCarrot = true;

            } else {

                this.x += this.direction * step;
            }
        }

        // 4. Normal otonom davranış
        else {

            if (this.isChasingCarrot) {

                this.isChasingCarrot = false;

                this.changeState("idle");
            }

            // Engele yaklaşma sırasında rastgele
            // state değişikliklerini durdur
            if (!this.isApproachingObstacle) {

                this.updateState(deltaTime);
            }

            // Engel algılama
            if (
                this.updateObstacle(
                    deltaTime,
                    canvasWidth,
                    obstacle
                )
            ) {

                if (!this.isJumping) {
                    this.updateAnimation(deltaTime);
                }

                return false;
            }

            const animation =
                animations[this.currentState];

            this.x += animation.speed *
                this.direction *
                deltaTime;

            if (this.x > maxX) {

                this.x = maxX;
                this.direction = -1;
            }

            if (this.x < 0) {

                this.x = 0;
                this.direction = 1;
            }
        }

        this.updateAnimation(deltaTime);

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

        const isJump = this.isJumping;

        const image = isJump
            ? this.jumpImage
            : this.image;

        const frameWidth = isJump
            ? animation.frameWidth
            : this.frameWidth;

        const frameHeight = isJump
            ? animation.frameHeight
            : this.frameHeight;

        const row = isJump
            ? (this.direction === 1
                ? animation.row
                : animation.leftRow)
            : (this.direction === 1
                ? animation.row
                : animation.row + 5);

        const drawY = this.y -
            (frameHeight - this.frameHeight) * this.scale;

        ctx.drawImage(
            image,
            this.frame * frameWidth,
            row * frameHeight,
            frameWidth,
            frameHeight,
            Math.round(this.x),
            Math.round(drawY),
            frameWidth * this.scale,
            frameHeight * this.scale
        );

        
        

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


    getObstacleDistance(obstacle) {

        const horseCenter =
            this.x + this.frameWidth * this.scale / 2;

        return (obstacle.x - horseCenter)
            * this.direction;
    }

    updateObstacle(deltaTime, canvasWidth, obstacle) {

        if (
            !obstacle ||
            !this.jumpImage ||
            this.obstacleCooldown > 0
        ) {

            this.isApproachingObstacle = false;

            return false;
        }

        const distance = this.getObstacleDistance(obstacle);

        const jumpDuration =
            animations.jump.frameCount *
            animations.jump.frameInterval / 1000;

        const jumpTravel =
            animations.jump.speed * jumpDuration;

        const maxX = Math.max(
            0,
            canvasWidth - this.frameWidth * this.scale
        );

        // Engel arkamızda veya çok uzakta
        if (
            distance <= 0 ||
            distance > this.obstacleDetectionDistance
        ) {

            this.isApproachingObstacle = false;

            return false;
        }

        // Kalkış için çok geç kalındı
        if (
            !this.isApproachingObstacle &&
            distance < this.jumpTriggerDistance - 8
        ) {
            return false;
        }

        // Hareketsiz atı zorla koşturma
        if (
            this.currentState === "idle" &&
            !this.isApproachingObstacle &&
            !this.isChasingCarrot
        ) {
            return false;
        }

        // Engel sonrasında yeterli iniş alanı var mı?
        const takeoffX =
            this.x +
            this.direction *
            (distance - this.jumpTriggerDistance);

        const landingX =
            takeoffX + this.direction * jumpTravel;

        if (landingX < 0 || landingX > maxX) {

            this.isApproachingObstacle = false;

            return false;
        }

        this.isApproachingObstacle = true;

        // Atlama mesafesine ulaştık
        if (distance <= this.jumpTriggerDistance) {

            this.isApproachingObstacle = false;

            this.startJump();

            return this.isJumping;
        }

        // Engele doğru dörtnal yaklaş
        this.changeState("gallop");

        const step = Math.min(
            animations.gallop.speed * deltaTime,
            distance - this.jumpTriggerDistance
        );

        this.x += this.direction * step;

        return true;
    }


}
