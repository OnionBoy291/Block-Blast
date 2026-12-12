
const board = document.getElementById("game-board");

// SOUND EFFECTS
const sounds = {
    place: new Audio("sounds/place.mp3"),
    clear: new Audio("sounds/clear.mp3"),
    invalid: new Audio("sounds/invalid.mp3"),
    combo: new Audio("sounds/combo.mp3"),
    gameover: new Audio("sounds/gameover.mp3"),
    click: new Audio("sounds/click.mp3")
};

// Background Music
const bgm = new Audio("sounds/bgm.mp3");

bgm.loop = true;
bgm.volume = 0.3;

let musicEnabled = true;
let musicStarted = false;


// SOUND SETTINGS
let soundEnabled = true;

function playSound(soundName) {
    if (!soundEnabled) return;

    const sound = sounds[soundName];

    if (sound) {
        sound.currentTime = 0;
        sound.play().catch(error => {
            console.log("Audio playback failed:", error);
        });
    }
}

function toggleSound(enabled) {

    soundEnabled = enabled;

    if (!soundEnabled) {

        Object.values(sounds).forEach(sound => {
            sound.pause();
            sound.currentTime = 0;
        });

    }

    updateSoundButton();

    if (soundEnabled) {
        playSound("click");
    }

}

function updateSoundButton() {

    const muteButton = document.getElementById("mute-button");
    const unmuteButton = document.getElementById("unmute-button");

    muteButton.disabled = !soundEnabled;
    unmuteButton.disabled = soundEnabled;

}

// SETTINGS BUTTON
document.getElementById("settings-button")
    .addEventListener("click", () => {

        const panel = document.getElementById("settings-panel");

        panel.classList.toggle("show");

        playSound("click");

    });


// MUTE BUTTON
document.getElementById("mute-button")
    .addEventListener("click", () => {

        toggleSound(false);

    });


// UNMUTE BUTTON
document.getElementById("unmute-button")
    .addEventListener("click", () => {

        toggleSound(true);

    });

function updateMusicButton() {
    const musicOnButton = document.getElementById("music-on-button");
    const musicOffButton = document.getElementById("music-off-button");

    musicOnButton.disabled = musicEnabled;
    musicOffButton.disabled = !musicEnabled;
}

function toggleMusic(enabled) {
    musicEnabled = enabled;

    if (musicEnabled) {
        bgm.play().then(() => {
            musicStarted = true;
        }).catch(error => {
            console.log("Background music waiting for user interaction.");
        });
    } else {
        bgm.pause();
    }

    updateMusicButton();
}


let score = 0;

let gameOverTimer = null;
let isGameOver = false;

let bestScore = Number(localStorage.getItem("bestScore")) || 0;

for (let row = 0; row < 8; row++) {

    for (let col = 0; col < 8; col++) {

        const cell = document.createElement("div");

        cell.classList.add("cell");

        cell.dataset.row = row;

        cell.dataset.col = col;

        board.appendChild(cell);

    }
}

const boardData = Array.from(
    { length: 8 },
    () => Array(8).fill(0)
);

const blockShapes = [

    // Single block
    [[1]],

    // Horizontal
    [[1, 1]],
    [[1, 1, 1]],
    [[1, 1, 1, 1]],

    // Vertical
    [[1], [1]],
    [[1], [1], [1]],
    [[1], [1], [1], [1]],

    // Square
    [
        [1, 1],
        [1, 1]
    ],

    // L shape
    [
        [1, 0],
        [1, 0],
        [1, 1]
    ],

    // Reverse L
    [
        [0, 1],
        [0, 1],
        [1, 1]
    ],

    //upside down L shape
    [
        [1, 1],
        [0, 1],
        [0, 1]
    ],

    //upside down reverse L shape
    [
        [1, 1],
        [1, 0],
        [1, 0]
    ],

    //variant L
    [
        [1, 0, 0],
        [1, 1, 1]
    ],

    //variant reverse L
    [
        [0, 0, 1],
        [1, 1, 1]
    ],

    //upside down variant L
    [
        [1, 1, 1],
        [1, 0, 0]
    ],

    //upside down variant reverse L
    [
        [1, 1, 1],
        [0, 0, 1]
    ],

    // T shape
    [
        [1, 1, 1],
        [0, 1, 0]
    ],

    // Upside down T shape
    [
        [0, 1, 0],
        [1, 1, 1]
    ],

    // Reverse T shape
    [
        [1, 0],
        [1, 1],
        [1, 0]
    ],

    // Upside down reverse T shape
    [
        [0, 1],
        [1, 1],
        [0, 1]
    ],

    // Z shape
    [
        [1, 1, 0],
        [0, 1, 1]
    ],

    // Reverse Z shape
    [
        [0, 1, 1],
        [1, 1, 0]
    ],

    //upside down z
    [
        [1, 0],
        [1, 1],
        [0, 1]
    ],

    //upside down reverse z
    [
        [0, 1],
        [1, 1],
        [1, 0]
    ],

    // S shape
    [
        [0, 1, 1],
        [1, 1, 0]
    ],

    // Big square
    [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1]
    ],

    // mini l
    [
        [1, 0],
        [1, 1]
    ],

    // mini reverse l
    [
        [0, 1],
        [1, 1]
    ],

    //upside down mini l
    [
        [1, 1],
        [1, 0]
    ],

    //upside down mini reverse l
    [
        [1, 1],
        [0, 1]
    ],

    //big L
    [
        [1, 0, 0],
        [1, 0, 0],
        [1, 1, 1]
    ],

    //big reverse L
    [
        [0, 0, 1],
        [0, 0, 1],
        [1, 1, 1]
    ],

    //upside down big l
    [
        [1, 1, 1],
        [1, 0, 0],
        [1, 0, 0]
    ],

    //upside down big reverse l
    [
        [1, 1, 1],
        [0, 0, 1],
        [0, 0, 1]
    ],

    //rectangle
    [
        [1, 1, 1],
        [1, 1, 1]
    ],

    //reverse rectangle
    [
        [1, 1],
        [1, 1],
        [1, 1]
    ]
    
    


];


function generateBlocks() {

    const selectedBlocks = [];

    for (let i = 0; i < 3; i++) {

        const randomIndex = Math.floor(
            Math.random() * blockShapes.length
        );

        selectedBlocks.push(blockShapes[randomIndex]);

    }

    return selectedBlocks;

}

const blocks = generateBlocks();

let selectedBlockIndex = null;

let isDragging = false;
let dragRow = 0;
let dragCol = 0;
let draggedElement = null;
let offsetX = 0;
let offsetY = 0;

let isOverBoard = false;

function displayBlocks(blocks) {

    const container = document.getElementById("block-container");

    container.innerHTML = "";

    blocks.forEach((block, index) => {

        if (block === null) return;

        const preview = document.createElement("div");

        preview.classList.add("block-preview");

        preview.style.gridTemplateColumns =
            `repeat(${block[0].length}, 24px)`;

        block.forEach(row => {

            row.forEach(value => {

                const cell = document.createElement("div");

                cell.classList.add("mini-cell");

                if (value === 1) {
                    cell.classList.add("filled");
                }

                preview.appendChild(cell);

            });

        });

        preview.addEventListener("pointerdown", (event) => {

            if (
            document.getElementById("game-over").style.display === "flex"
            ) return;

            playSound("click");

            event.preventDefault();

            isDragging = true;
            selectedBlockIndex = index;

            draggedElement = preview.cloneNode(true);

            draggedElement.classList.add("dragging-block");

            document.body.appendChild(draggedElement);

            const rect = preview.getBoundingClientRect();

            offsetX = event.clientX - rect.left;
            offsetY = event.clientY - rect.top;

            moveDraggedBlock(event.clientX, event.clientY);

        });

        container.appendChild(preview);

    });

}

function canPlaceBlock(block, startRow, startCol) {

    for (let r = 0; r < block.length; r++) {

        for (let c = 0; c < block[r].length; c++) {

            if (block[r][c] === 1) {

                const newRow = startRow + r;
                const newCol = startCol + c;

                // Check board boundaries
                if (
                 newRow < 0 ||
                  newCol < 0 ||
                 newRow >= 8 ||
                  newCol >= 8
                ) {
                return false;
}

                // Check occupied cells
                if (boardData[newRow][newCol] === 1) {
                    return false;
                }

            }

        }

    }

    return true;

}

function canAnyBlockBePlaced() {

    for (const block of blocks) {

        if (block === null) continue;

        for (let row = 0; row < 8; row++) {

            for (let col = 0; col < 8; col++) {

                if (canPlaceBlock(block, row, col)) {
                    return true;
                }

            }

        }

    }

    return false;

}

function gameOver() {

    if (isGameOver) return;

    isGameOver = true;

    console.log("GAME OVER! Popup in 3 seconds...");

    gameOverTimer = setTimeout(() => {

        document.getElementById("final-score").textContent = score;

        document.getElementById("game-over").style.display = "flex";

        playSound("gameover");

    }, 3000);

}


function placeBlock(block, startRow, startCol) {

    if (!canPlaceBlock(block, startRow, startCol)) {
        console.log("Invalid placement!");
        playSound("invalid");
        return false;
    }

    for (let r = 0; r < block.length; r++) {

        for (let c = 0; c < block[r].length; c++) {

            if (block[r][c] === 1) {

                const newRow = startRow + r;
                const newCol = startCol + c;

                boardData[newRow][newCol] = 1;

                const cell = document.querySelector(
                    `.cell[data-row="${newRow}"][data-col="${newCol}"]`
                );

                cell.classList.add("occupied");

            }

        }
    }
    playSound("place");
    return true;

}


document.addEventListener("pointermove", (event) => {

    if (!isDragging || selectedBlockIndex === null) return;

    moveDraggedBlock(event.clientX, event.clientY);

    const hoveredElement = document.elementFromPoint(
        event.clientX,
        event.clientY
    );

    const cell = hoveredElement?.closest(".cell");

    if (!cell) {
     isOverBoard = false;
     dragRow = -1;
     dragCol = -1;
     clearPreview();
     return;
    }

    isOverBoard = true;

    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);

    dragRow = row;
    dragCol = col;

    showPreview(
        blocks[selectedBlockIndex],
        row,
        col
    );

});

function clearPreview() {

    document.querySelectorAll(".cell").forEach(cell => {

        cell.classList.remove("preview");
        cell.classList.remove("invalid-preview");

    });

}

function showPreview(block, startRow, startCol) {

    clearPreview();

    const valid = canPlaceBlock(block, startRow, startCol);

    for (let r = 0; r < block.length; r++) {

        for (let c = 0; c < block[r].length; c++) {

            if (block[r][c] === 1) {

                const row = startRow + r;
                const col = startCol + c;

                if (row < 0 || row >= 8 || col < 0 || col >= 8) {
                    continue;
                }

                const cell = document.querySelector(
                    `.cell[data-row="${row}"][data-col="${col}"]`
                );

                cell.classList.add(
                    valid ? "preview" : "invalid-preview"
                );

            }

        }

    }

}

document.addEventListener("pointerup", () => {

    if (!isDragging) return;

    isDragging = false;
    if (draggedElement) {
    draggedElement.remove();
    draggedElement = null;
    }
    document.querySelectorAll(".block-preview")
        .forEach(item => item.classList.remove("dragging"));

    if (selectedBlockIndex !== null && isOverBoard) {

        const selectedBlock = blocks[selectedBlockIndex];

        if (placeBlock(selectedBlock, dragRow, dragCol)) {

            score += selectedBlock.flat()
                .filter(cell => cell === 1).length;

            blocks[selectedBlockIndex] = null;

            selectedBlockIndex = null;

            const cleared = checkLines();

            score += calculateLinePoints(cleared);

            if (cleared > 0) {
             if (cleared >= 2) {
                 playSound("combo");
               } else {
            playSound("clear");
              }
            }
            

            if (cleared > 0 && isBoardEmpty()) {
                score += 300;
            }

            clearPreview();
            renderBoard();
            checkBlocksUsed();
            displayBlocks(blocks);
            updateScore();

            if (!canAnyBlockBePlaced()) {
                gameOver();
            }

        }

    }

    clearPreview();
    isOverBoard = false;
   selectedBlockIndex = null;
});

document.getElementById("music-on-button").addEventListener("click", () => {
    toggleMusic(true);
    playSound("click");
});

document.getElementById("music-off-button").addEventListener("click", () => {
    toggleMusic(false);
    playSound("click");
});

document.addEventListener("click", function startMusic() {
    if (musicEnabled && !musicStarted) {
        bgm.play().then(() => {
            musicStarted = true;
        }).catch(error => {
            console.log("Music could not start:", error);
        });
    }
});


function moveDraggedBlock(x, y) {

    if (!draggedElement) return;

    draggedElement.style.left = `${x - offsetX}px`;
    draggedElement.style.top = `${y - offsetY}px`;

}

function checkBlocksUsed() {

    const allUsed = blocks.every(block => block === null);

    if (allUsed) {

        blocks.splice(0, blocks.length, ...generateBlocks());

        displayBlocks(blocks);

    }

}

function restartGame() {

    document.getElementById("settings-panel").classList.remove("show");

    clearTimeout(gameOverTimer);
    gameOverTimer = null;
    isGameOver = false;

    playSound("click");

    // Reset score
    score = 0;

    // Clear board data
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            boardData[row][col] = 0;
        }
    }

    // Generate new blocks
    blocks.splice(0, blocks.length, ...generateBlocks());

    // Reset selected block
    selectedBlockIndex = null;

    document.getElementById("game-over").style.display = "none";

    // Update display
    renderBoard();
    displayBlocks(blocks);
    updateScore();

    isDragging = false;
    isOverBoard = false;
    dragRow = -1;
    dragCol = -1;

    if (draggedElement) {
     draggedElement.remove();
     draggedElement = null;
    }

    clearPreview();
}



function checkLines() {

    const fullRows = [];
    const fullColumns = [];

    // Find completed rows
    for (let row = 0; row < 8; row++) {

        if (boardData[row].every(cell => cell === 1)) {
            fullRows.push(row);
        }

    }

    // Find completed columns
    for (let col = 0; col < 8; col++) {

        let full = true;

        for (let row = 0; row < 8; row++) {

            if (boardData[row][col] === 0) {
                full = false;
                break;
            }

        }

        if (full) {
            fullColumns.push(col);
        }

    }

    // Clear completed rows
    for (const row of fullRows) {

        for (let col = 0; col < 8; col++) {
            boardData[row][col] = 0;
        }

    }

    // Clear completed columns
    for (const col of fullColumns) {

        for (let row = 0; row < 8; row++) {
            boardData[row][col] = 0;
        }

    }

    return fullRows.length + fullColumns.length;

}



function renderBoard() {

    for (let row = 0; row < 8; row++) {

        for (let col = 0; col < 8; col++) {

            const cell = document.querySelector(
                `.cell[data-row="${row}"][data-col="${col}"]`
            );

            cell.classList.toggle(
                "occupied",
                boardData[row][col] === 1
            );

        }

    }

}

function calculateLinePoints(linesCleared) {

    const scoringTable = {
        0: 0,
        1: 10,
        2: 20,
        3: 60,
        4: 120,
        5: 200,
        6: 300
    };

    return scoringTable[linesCleared] ?? 0;

}

function isBoardEmpty() {

    return boardData.every(row =>
        row.every(cell => cell === 0)
    );

}

function updateScore() {

    document.getElementById("score").textContent = score;

    if (score > bestScore) {

        bestScore = score;

        localStorage.setItem("bestScore", bestScore);

    }

    document.getElementById("best-score").textContent = bestScore;

}


displayBlocks(blocks);

updateScore();

document.getElementById("restart-button")
    .addEventListener("click", restartGame);

updateSoundButton();
updateMusicButton();
