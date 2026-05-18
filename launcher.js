const playerName = document.getElementById("playerName")
const difficulty = document.getElementById("difficulty")
const gameLength = document.getElementById("gameLength")
const openGameBtn = document.getElementById("openGameBtn")
const doublePoints = document.getElementById("doublePoints")
const previewText = document.getElementById("previewText")
const saveBtn = document.getElementById("saveSettingsBtn")

playerName.addEventListener("input", updatePreview)
difficulty.addEventListener("input", updatePreview)

function updatePreview(){
    if (playerName.value.trim() !== ""){
        previewText.textContent = "Ready to play " + difficulty.value + " mode, " + playerName.value + "?"
    } else {
        previewText.textContent = "Please enter your name to start"
    }
}

saveSettingsBtn.addEventListener ("click", function() {
    const name = playerName.value.trim()

    if (name != "") {
        document.cookie = "playerName=" + encodeURIComponent(name) + "; expires=1 Apr 2050 23:59:00 GMT; path=/; secure; HttpOnly",
        alert("Settings saved for " + name)
    } else {
        alert("Please enter your name before saving.")
    }
})

openGameBtn.addEventListener ("click", function() {
    const name = playerName.value.trim()
    if (name === ""){
        alert("You must enter a name before starting the game")
        return;
    }
    
    const difficulty = document.getElementById("difficulty").value
    const doublePoints = document.getElementById("doublePoints").value

    sessionStorage.setItem("inputName",name)
    sessionStorage.setItem("gameDifficulty",difficulty)
    sessionStorage.setItem("doublePoints",doublePoints)

    window.open('game.html',"_blank")
    console.log(name)
})

