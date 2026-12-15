const DEFAULT_STATE = {
    money: 0,
    stress: 0,
    familyHealth: 100,
    otDays: 0,
    companyStorePurchases: 0,
    day: 1,
    familyCondition: "healthy",
    workStarted: false,
    workOrderIndex: 0,
    rushOrders: 0,
    fairPayChecks: 0,
    supplierPressure: 0,
    localShopSupport: 0,
    shopChoice: null,
    shiftComplete: false
};

const WORK_ORDERS = [
    {
        item: "Cotton shirts",
        supplier: "Garment factory workers",
        detail: "The brand wants cheap shirts by morning. The factory has promised the deadline; the workers pay for every delay.",
        rushLabel: "Rush it - the factory absorbs the delay",
        checkLabel: "Check overtime pay - risk the quota",
        rushFeedback: "The order ships. Another shift gets added at the factory.",
        checkFeedback: "You ask the contractor to pay for the extra hours. The order falls behind."
    },
    {
        item: "Phone chargers",
        supplier: "Component and assembly suppliers",
        detail: "The charger's price was set by the buyer. Mines, component shops and assembly lines all have to work inside it.",
        rushLabel: "Ship at the low bid - pass the cut upstream",
        checkLabel: "Review supplier terms - hold the order",
        rushFeedback: "Approved at the buyer's price. The cut moves to component suppliers.",
        checkFeedback: "You hold the order until someone checks what the low bid means for suppliers."
    },
    {
        item: "Coffee",
        supplier: "Small coffee growers",
        detail: "The buyer names a price before the beans cross the border. A small grower can accept it or risk being left with the harvest.",
        rushLabel: "Take the buyer's price - growers take the risk",
        checkLabel: "Ask for a better farm price - miss the deadline",
        rushFeedback: "The buyer gets its low-cost coffee. Growers carry the risk at the start of the chain.",
        checkFeedback: "You ask for a better price at the farm. The shipment waits; the quota doesn't."
    }
];

const RUSH_QUOTA = 2;
const QUOTA_BONUS = 2;
const SHOP_COSTS = { discount: 1, local: 3 };

let state = {};

function loadState() {
    const raw = localStorage.getItem("greySuitsState");
    if (raw) {
        state = { ...DEFAULT_STATE, ...JSON.parse(raw) };
    } else {
        state = { ...DEFAULT_STATE };
    }
}

function saveState() {
    localStorage.setItem("greySuitsState", JSON.stringify(state));
}

function startGame() {
    localStorage.removeItem("greySuitsState");
    location.href = "family.html";
}

function showDoorScene() {
    location.href = "field.html";
}

function exitGame() {
    location.href = "about:blank";
}

function showJobChoices() {
    document.getElementById("job-choices").hidden = false;
    document.getElementById("continue-button").hidden = true;
}

function acceptJob() {
    beginShift();
    location.href = "work.html";
}

function beginShift() {
    state.money = 0;
    state.workStarted = true;
    state.workOrderIndex = 0;
    state.rushOrders = 0;
    state.fairPayChecks = 0;
    state.supplierPressure = 0;
    state.localShopSupport = 0;
    state.shopChoice = null;
    state.shiftComplete = false;
    saveState();
}

function declineJob() {
    location.href = "ending.html?ending=family";
}

function showOvertimePrompt() {
    location.href = "ot.html";
}

function showShop() {
    location.href = "shop.html";
}

function showCEOEnding() {
    location.href = "ending.html?ending=ceo";
}

function showGreySuitEnding() {
    location.href = "ending.html?ending=grey";
}

function showFamilyEnding() {
    location.href = "ending.html?ending=family";
}

function showDaySummary() {
    location.href = "summary.html";
}

function setupWork() {
    if (!state.workStarted) {
        beginShift();
    }
    if (state.shiftComplete && state.rushOrders < RUSH_QUOTA) {
        location.href = "ending.html?ending=quota";
        return;
    }
    renderWork();
}

function chooseShipmentRoute(route) {
    if (state.shiftComplete) {
        return;
    }
    if (route !== "rush" && route !== "check") {
        return;
    }

    state.money += 1;

    if (route === "rush") {
        state.rushOrders += 1;
        state.supplierPressure += 1;
        document.getElementById("work-feedback").textContent = WORK_ORDERS[state.workOrderIndex].rushFeedback;
    } else {
        state.fairPayChecks += 1;
        document.getElementById("work-feedback").textContent = WORK_ORDERS[state.workOrderIndex].checkFeedback;
    }

    state.workOrderIndex += 1;

    if (state.workOrderIndex === WORK_ORDERS.length) {
        state.shiftComplete = true;
        if (state.rushOrders >= RUSH_QUOTA) {
            state.money += QUOTA_BONUS;
        } else {
            saveState();
            location.href = "ending.html?ending=quota";
            return;
        }
    }

    saveState();
    renderWork();
}

function renderWork() {
    renderMetrics();

    if (state.shiftComplete) {
        renderShiftComplete();
        return;
    }

    const order = WORK_ORDERS[state.workOrderIndex];
    document.getElementById("work-kicker").textContent = `PACKAGE ${state.workOrderIndex + 1} OF ${WORK_ORDERS.length}`;
    document.getElementById("work-title").textContent = order.item;
    document.getElementById("work-description").textContent =
        `Each order pays $1. Rush ${RUSH_QUOTA} to earn the $${QUOTA_BONUS} quota bonus.`;
    document.getElementById("work-item").textContent = order.item;
    document.getElementById("work-supplier").textContent = order.supplier;
    document.getElementById("work-detail").textContent = order.detail;
    document.getElementById("work-rush-choice").textContent = order.rushLabel;
    document.getElementById("work-check-choice").textContent = order.checkLabel;
    document.getElementById("work-package").hidden = false;
    document.getElementById("work-choices").hidden = false;
    document.getElementById("work-next").hidden = true;
}

function renderMetrics() {
    const feedback = document.getElementById("work-feedback");
    document.getElementById("work-pay").textContent = `Household pay: $${state.money}`;
    document.getElementById("work-quota").textContent = `Rush quota: ${state.rushOrders} / ${RUSH_QUOTA}`;
    document.getElementById("work-protection").textContent = `Supplier checks: ${state.fairPayChecks}`;
    document.getElementById("work-pressure").textContent = `Costs pushed upstream: ${state.supplierPressure}`;
    feedback.hidden = !feedback.textContent;
}

function renderShiftComplete() {
    let checks = "supplier checks";
    if (state.fairPayChecks === 1) {
        checks = "supplier check";
    }

    let title = "The quota was missed";
    if (state.rushOrders >= RUSH_QUOTA) {
        title = "The quota is met";
    }

    document.getElementById("work-kicker").textContent = "SHIFT COMPLETE";
    document.getElementById("work-title").textContent = title;
    document.getElementById("work-description").textContent =
        `Your household earned $${state.money}. You pushed costs upstream on ${state.supplierPressure} orders and made ${state.fairPayChecks} ${checks}. Suppliers absorbed pressure so the buyer could meet its deadline and price.`;
    document.getElementById("work-package").hidden = true;
    document.getElementById("work-choices").hidden = true;
    document.getElementById("work-next").hidden = false;
}

function setupShop() {
    renderShop();
}

function chooseShopOption(option) {
    if (state.shopChoice) {
        return;
    }

    const cost = SHOP_COSTS[option];
    if (cost == null) {
        return;
    }

    const result = document.getElementById("shop-result");
    if (state.money < cost) {
        result.textContent = "There isn't enough household cash for that purchase.";
        result.hidden = false;
        return;
    }

    state.money -= cost;
    state.shopChoice = option;
    if (option === "discount") {
        state.supplierPressure += 1;
    } else {
        state.localShopSupport += 1;
    }
    saveState();
    renderShop();
}

function renderShop() {
    document.getElementById("shop-cash").textContent = `Household cash: $${state.money}`;

    const choices = document.getElementById("shop-choices");
    const result = document.getElementById("shop-result");
    const impact = document.getElementById("shop-impact");
    const next = document.getElementById("shop-next");
    const discountButton = document.getElementById("buy-discounted");
    const localButton = document.getElementById("buy-local");

    discountButton.disabled = state.money < SHOP_COSTS.discount;
    localButton.disabled = state.money < SHOP_COSTS.local;

    if (!state.shopChoice) {
        choices.hidden = false;
        result.hidden = true;
        impact.hidden = true;
        next.hidden = true;
        return;
    }

    choices.hidden = true;
    result.hidden = false;
    impact.hidden = false;
    next.hidden = false;

    if (state.shopChoice === "discount") {
        result.textContent = "The online deal left $2 in your pocket. Its low price adds another cost upstream.";
    } else {
        result.textContent = "You spent $2 more here. The neighborhood shop kept the sale.";
    }

    document.getElementById("shop-remaining").textContent = `Cash at home: $${state.money}`;
    document.getElementById("shop-pressure").textContent = `Supplier pressure: ${state.supplierPressure}`;
    document.getElementById("shop-support").textContent = `Local shop purchases: ${state.localShopSupport}`;
}

function returnToMenu() {
    location.href = "index.html";
}

loadState();
if (document.getElementById("work-minigame")) {
    setupWork();
}
if (document.getElementById("shop-choices")) {
    setupShop();
}