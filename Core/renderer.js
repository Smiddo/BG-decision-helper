const selectors = require("./board")
const state = require("./state")


function renderShop(){
    const shop = selectors.getShop();
    if(!shop.length) return;
    document.getElementById("shop").innerHTML = shop.map(s => {
        return `
        <div class="cardsInPlay shop">
            <div class="cardName">
                ${s.card.name}
            </div>
            <div class="cardAttack">
                ${s.tags.ATK || "-"}
            </div>
            <div class="cardHealth">
                ${s.tags.HEALTH || "-"}
            </div>
        </div>
        `
    }).filter(Boolean).join("\n")
}

function renderBoard(){
    const board = selectors.getBoard();
    if(!board.length) return;
    document.getElementById("output").innerHTML = board.map(b => {
        return `
        <div class="cardsInPlay board">
            <div class="cardName ${b.tags?.PREMIUM === 1 ? "golden": ""}">
                ${b.card.name}
            </div>
            <div class="cardAttack">
                ${b.tags.ATK || "-"}
            </div>
            <div class="cardHealth">
                ${b.tags.HEALTH || "-"}
            </div>
        </div>
        `
    }).filter(Boolean).join("\n")
}

state.subscribe(renderBoard);
state.subscribe(renderShop)

module.exports = {
    renderBoard,
    renderShop,
}