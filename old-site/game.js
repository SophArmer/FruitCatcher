"use strict";
const gameArea = document.getElementById("gameArea");
const basket = document.getElementById("basket");
const scoreSpan = document.getElementById("displayScore");
const livesSpan = document.getElementById("displayLives");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const messageArea = document.getElementById("messageArea");
const backBtn = document.getElementById("backBtn")
const pauseBtn = document.getElementById("pauseBtn")
let isPaused = false

//pause and/or resume game
pauseBtn.addEventListener("click", function(){
    //only allow pause if game is running
    if (!gameRunning) return;

    if (!isPaused) {
        //pause the game
        clearGameTimers();
        isPaused = true;
        pauseBtn.textContent = "Resume";
        messageArea.textContent = "Game Paused";
        addToLog(" Game paused.")
    } else {
        //resume the game
        //restart spawn timer and animatino lioop
        spawnTimer = setInterval(createFallingObject, 1000);
        animationTimer = setInterval(updateGame, 20);

        isPaused = false;
        pauseBtn.textContent = "Pause"
        messageArea.textContent = "Game resumed"
        addToLog(" Game resumed.")
    }
})

//return to the launcher
backBtn.addEventListener ("click", function() {
    if (confirm("Are you sure? Your progress will be lost"))
    window.close();
})

//function to update displayPlayer span
function loadPlayerInfo() {
    const displayPlayer = document.getElementById("displayPlayer")

    //attempt name retrieval from cookie

    //CHANGE 1 - fixed logic
    //old code:
    // let name = sessionStorage.getItem("name")

    //replaced by:
    let name = sessionStorage.getItem("inputName")
    //End of change 1

    //if name is missing, prompt feedback requirement
    if (name === "" || name === "null") {
        name = prompt("We couldn't find your name. Please enter your name here:", "Guest")

        //if name still is not found, default to Guest
        if (!name) name = "Guest"

        name = name.trim()
        name = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()

        //save it in a cookie
        document.cookie = "playerName=" + encodeURIComponent(name) + "; expires=1 Apr 2030 23:59:00 GMT; path=/"
    }

    //print to the screen
    displayPlayer.textContent = name;
    //print to console for testing
    console.log(name)
}

//immediately call the function as soon as scirpt runs
loadPlayerInfo();

let difficulty = sessionStorage.getItem("ganeDifficulty") || "medium"
let isDoublePoints = sessionStorage.getItem("doublePoints") === "true"

//falling objects methods and properties
function fallingObject(id, left, type) {
    //properties
    this.id = id;
    this.left = left
    this.top = 0
    this.type = type
    this.speed = 2 + Math.floor(Math.random() * 3)
    this.element = null

    //using math and logic to set speed based on difficutlty
    let baseSpeed = 2;
    if(difficulty === "hard") baseSpeed = 5
    if(difficulty === "easy") baseSpeed = 1

    this.speed = baseSpeed + Math.floor(Math.random() * 3)
    this.element = null

    //method
    this.fall = function() {
        this.top += this.speed
    }
}

function addToLog(message) {
    const logArea = document.getElementById("logArea")
    const newEntry = document.createElement("div")

    const time = new Date().toLocaleTimeString().split(' ')[0]

    newEntry.textContent = "[" + time + "]" + message
    logArea.prepend(newEntry);
}



let score = 0;
let lives = 3;
let gameRunning = false;
let spawnTimer = null;
let animationTimer = null;
let basketLeft = 280;
let fallingObjects = [];
let objectId = 0;

startBtn.addEventListener("click", startGame);
resetBtn.addEventListener("click", resetGame);
document.addEventListener("keydown", moveBasket);

function startGame() {
    score = 0;
    lives = 3;
    gameRunning = true;
    basketLeft = 280;
    fallingObjects = [];
    objectId = 0;

    scoreSpan.textContent = score;
    livesSpan.textContent = lives;
    messageArea.textContent = "Game started. Catch the falling objects.";

    basket.style.left = basketLeft + "px";
    clearGameTimers();
    removeAllObjects();

    spawnTimer = setInterval(createFallingObject, 1000);
    animationTimer = setInterval(updateGame, 20);
}

function resetGame() {
    gameRunning = false;
    score = 0;
    lives = 3;
    basketLeft = 280;
    fallingObjects = [];

    scoreSpan.textContent = score;
    livesSpan.textContent = lives;
    basket.style.left = basketLeft + "px";
    messageArea.textContent = "Game reset. Click Start Game to begin.";
    addToLog(" Game Reset.")

    clearGameTimers();
    removeAllObjects();
}

function clearGameTimers() {
    clearInterval(spawnTimer);
    clearInterval(animationTimer);
    spawnTimer = null;
    animationTimer = null;
}

function moveBasket(event) {
    if (!gameRunning) {
        return;
    }

    if (event.key === "ArrowLeft") {
        basketLeft -= 25;
    }

    if (event.key === "ArrowRight") {
        basketLeft += 25;
    }

    if (basketLeft < 0) {
        basketLeft = 0;
    }

    const maxLeft = gameArea.clientWidth - basket.offsetWidth;
    if (basketLeft > maxLeft) {
        basketLeft = maxLeft;
    }

    basket.style.left = basketLeft + "px";
}

function createFallingObject() {
    const maxLeft = gameArea.clientWidth - 30;
    const randomLeft = Math.floor(Math.random() * (maxLeft + 1));

    const types = ["apple","banana","burger"]
    const randomType = types[Math.floor(Math.random() * types.length)]

    const newItem = new fallingObject(objectId, randomLeft, randomType);

    const objectDiv = document.createElement("div")
    objectDiv.className = "falling-item " + newItem.type

    objectDiv.style.left = newItem.left + "px";
    objectDiv.style.top = "0px";
    objectDiv.style.backgroundColor = "red"

    objectDiv.textContent = (newItem.type === "burger") ? "BURGER" : "FRUIT";

    newItem.element = objectDiv
    gameArea.appendChild(objectDiv);

    fallingObjects.push(newItem);

    objectId++;
}

function updateGame() {
    for (let i = fallingObjects.length - 1; i >= 0; i--) {
        let currentObject = fallingObjects[i];
        currentObject.fall();
        currentObject.element.style.top = currentObject.top + "px";

        if (isCaught(currentObject)) {
            handleCatch(currentObject)
            
            currentObject.element.remove();
            fallingObjects.splice(i, 1);
            continue;
        }

        if (hasHitGround(currentObject)) {
            if (currentObject.type !== "burger") {
                lives--;
                livesSpan.textContent = lives;
                addToLog(" Missed: " + currentObject.type + ". -1 lives")
            }
            currentObject.element.remove();
            fallingObjects.splice(i, 1);

            if (lives <= 0) {
                endGame();
            }
        }
    }
}

function isCaught(currentObject) {
    const basketTop = gameArea.clientHeight - 40;
    const basketBottom = gameArea.clientHeight - 20;
    const basketRight = basketLeft + basket.offsetWidth;

    const objectBottom = currentObject.top + 30;
    const objectRight = currentObject.left + 30;

    const verticalHit = objectBottom >= basketTop && objectBottom <= basketBottom;
    const horizontalHit = objectRight >= basketLeft && currentObject.left <= basketRight;

    return verticalHit && horizontalHit;
}

function hasHitGround(currentObject) {
    return currentObject.top + 30 >= gameArea.clientHeight - 10;
}

function removeAllObjects() {
    const objectsOnScreen = document.querySelectorAll(".falling-item");
    objectsOnScreen.forEach(item => item.remove());
}

function endGame() {
    gameRunning = false;
    clearGameTimers();
    messageArea.textContent = "Game over.";

    alert("Game over. Final score: " + score);
}



//make a getcookie function
function getCookie(name) {
    let cookieArray = document.cookie.split("; ")
    for (let i = 0; i < cookieArray.length; i++) {
        let parts = cookieArray[i].split("=")
        if (parts[0] === name) {
            return decodeURIComponent(parts[1])
        }
    }
    return "";
}

//save session
const saveBtn = document.getElementById("saveBtn")
const loadBtn = document.getElementById("loadBtn")

saveBtn.addEventListener("click", function(){
    //store the current session's game data
    sessionStorage.setItem("savedScore",score)
    sessionStorage.setItem("savedLives",lives)

    messageArea.textContent = "Game session saved locally"
    addToLog(" Session saved at score: " + score);
})

loadBtn.addEventListener("click", function(){
    const savedScore = sessionStorage.getItem("savedScore")

    if(savedScore !== null){
        score = parseInt(savedScore)
        lives = parseInt(sessionStorage.getItem("savedLives"))

        scoreSpan.textContent = score
        livesSpan.textContent = lives

        messageArea.textContent = "Game session restored"
        addToLog(" Session loaded. Continuing from " + score)
    } else {
        alert("No saved session found")
    }
})

//handling scoring logic
function handleCatch(currentObject) {
    const displayCorect = document.getElementById("displayCorrect")
    const displayWorg = document.getElementById("displayWrong")

    //check douple points setting
    const isDoublePoints = sessionStorage.getItem("doublePoints") === "true"

    //check item type
    if(currentObject.type === "burger"){
        //penalty logic
        score = Math.max(0, score - 5)
        lives--;

        displayWorg.textContent = parseInt(displayWorg.textContent) + 1
        messageArea.textContent = "Oops. You caught junk food"
        addToLog(" Caught: " + currentObject.type + " . -10 points")
    } else {
        //rewards logic with double points check
        let pointsToAdd = isDoublePoints ? 20 : 10;
        score += pointsToAdd

        //update correc counter in html
        displayCorect.textContent = parseInt(displayCorect.textContent) + 1

        let typeName = currentObject.type.toUpperCase()
        messageArea.textContent = "Nice, delicious " + typeName
        addToLog(" Caught : " + currentObject.type + ". + 10 points")
    }
    scoreSpan.textContent = score
    livesSpan.textContent = lives

    if (lives <= 0) {
        endGame();
    }
}