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
    localShopClosed: false,
    shopChoice: null,
    shiftComplete: false
};

const WORK_ORDERS = [
    {
        item: "Cotton shirts",
        supplier: "Garment factory workers",
        detail: "The brand wants cheap shirts by morning. Last week's quota is still chalked on the factory wall.",
        rushLabel: "Rush it - the factory absorbs the delay",
        checkLabel: "Check overtime pay - risk the quota",
        rushFeedback: "The order ships. Another shift is added. The foreman leaves the next quota on the wall.",
        checkFeedback: "You ask the contractor to pay for the extra hours. The order falls behind. A worker leaves a marked-up wage slip."
    },
    {
        item: "Phone chargers",
        supplier: "Component and assembly suppliers",
        detail: "The buyer sets the price. The supplier's last two bids are crossed out.",
        rushLabel: "Ship at the low bid - pass the cut upstream",
        checkLabel: "Review supplier terms - hold the order",
        rushFeedback: "Approved at the buyer's price. The supplier sends back a lower bid before the ink dries.",
        checkFeedback: "You hold the order. The buyer's message is brief: another supplier will take it."
    },
    {
        item: "Coffee",
        supplier: "Small coffee growers",
        detail: "The buyer sets the price. The grower's ledger shows the same rate as last season.",
        rushLabel: "Take the buyer's price - growers take the risk",
        checkLabel: "Ask for a better farm price - miss the deadline",
        rushFeedback: "The buyer gets its low-cost coffee. The growers' ledger stays open, unpaid.",
        checkFeedback: "You ask for a better price at the farm. The shipment waits. The quota doesn't."
    }
];

const RUSH_QUOTA = 2;
const QUOTA_BONUS = 2;
const SHOP_COSTS = { discount: 1, company: 3 };

const ENDINGS = {
    ceo: {
        note: "YEAR TWENTY",
        title: "The executive suite",
        text: "The family photograph on your desk is from the last harvest you came home for. The field below the office is now Company land.",
        backdrop: "skyrscraper.jpg",
        backdropAlt: "An office overlooking city skyscrapers"
    },
    grey: {
        note: "AFTER DECADES",
        title: "The uniform",
        text: "The suit hangs ready for tomorrow. The road home is quiet. The factory lights are still on.",
        backdrop: "openCloset.jpg",
        backdropAlt: ""
    },
    quota: {
        note: "AFTER THE SHIFT",
        title: "No harvest",
        text: "The fence cuts through the rows where your family once worked.",
        backdrop: "destroyedField.avif",
        backdropAlt: "A destroyed field after the harvest"
    },
    family: {
        note: "BACK HOME",
        title: "The field",
        text: "You turn down the job. For today, the field is still yours.",
        backdrop: "outsideBackground.png",
        backdropAlt: ""
    }
};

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
    state.companyStorePurchases = 0;
    state.localShopClosed = false;
    state.shopChoice = null;
    state.shiftComplete = false;
    saveState();
}

function declineJob() {
    goToEnding("family");
}

function showOvertimePrompt() {
    location.href = "ot.html";
}

function showShop() {
    location.href = "shop.html";
}

function goToEnding(ending) {
    location.href = `ending.html?ending=${ending}`;
}

function setupWork() {
    if (!state.workStarted) {
        beginShift();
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
        }
    }

    saveState();
    renderWork();
}

function renderWork() {
    renderMetrics();
    document.getElementById("work-description").hidden = false;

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
    let title = "The quota was missed";
    if (state.rushOrders >= RUSH_QUOTA) {
        title = "The quota is met";
    }

    document.getElementById("work-kicker").textContent = "SHIFT COMPLETE";
    document.getElementById("work-title").textContent = title;
    document.getElementById("work-description").hidden = true;
    document.getElementById("work-field-impact").hidden = false;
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
    } else if (option === "company") {
        state.companyStorePurchases += 1;
        state.localShopClosed = true;
    }
    saveState();
    renderShop();
}

function renderShop() {
    document.getElementById("shop-cash").textContent = `Household cash: $${state.money}`;
    const shopScene = document.getElementById("shop-scene");
    const backdrop = document.getElementById("shop-backdrop");
    if (state.workStarted) {
        backdrop.src = "../img/destroyedField.avif";
        backdrop.alt = "The family field after the factory shift";
    }

    const choices = document.getElementById("shop-choices");
    const result = document.getElementById("shop-result");
    const impact = document.getElementById("shop-impact");
    const next = document.getElementById("shop-next");
    const discountButton = document.getElementById("buy-discounted");
    const companyButton = document.getElementById("buy-company");
    const oldShop = document.getElementById("old-shop-building");
    const companyShop = document.getElementById("company-shop-building");

    if (oldShop) {
        oldShop.hidden = state.localShopClosed;
    }
    if (companyShop && shopScene) {
        companyShop.classList.toggle("company-shop-focus", state.localShopClosed);
        shopScene.classList.toggle("company-shop-selected", state.localShopClosed);
    }

    discountButton.disabled = state.money < SHOP_COSTS.discount;
    companyButton.disabled = state.money < SHOP_COSTS.company;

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
        result.textContent = "The online deal saves $2. Its low price shifts the cost upstream.";
    } else {
        result.textContent = "The Company keeps the sale.";
    }

    document.getElementById("shop-remaining").textContent = `Cash at home: $${state.money}`;
    document.getElementById("shop-pressure").textContent = `Supplier pressure: ${state.supplierPressure}`;
    document.getElementById("shop-company-purchases").textContent = `Company shop purchases: ${state.companyStorePurchases}`;
}

function setupEnding() {
    const scene = document.getElementById("ending-scene");
    if (!scene) {
        return;
    }

    const ending = new URLSearchParams(window.location.search).get("ending");
    const endingType = ENDINGS[ending] ? ending : "family";
    const selected = ENDINGS[endingType];

    scene.dataset.ending = endingType;

    const backdrop = document.getElementById("ending-backdrop");
    const family = document.getElementById("ending-family");
    const suit = document.getElementById("ending-suit");
    const alone = document.getElementById("ending-alone");
    const impact = document.getElementById("ending-impact");
    const companyShop = document.getElementById("ending-company-shop");
    const boughtCompanyShop = state.shopChoice === "company";

    companyShop.hidden = true;
    backdrop.hidden = false;
    backdrop.src = `../img/${selected.backdrop}`;
    backdrop.alt = selected.backdropAlt;

    if (endingType === "family") {
        family.src = "../img/family.webp";
        family.hidden = false;
    }

    if (endingType === "ceo" || endingType === "grey") {
        impact.src = "../img/destroyedField.avif";
        impact.hidden = false;
        companyShop.src = "../img/companyShop.png";
        companyShop.hidden = !boughtCompanyShop;
    }

    if (endingType === "grey") {
        suit.src = "../img/suit.png";
        suit.hidden = false;
    }

    if (endingType === "quota") {
        alone.src = "../img/alone.webp";
        alone.hidden = false;
    }

    document.getElementById("ending-note").textContent = selected.note;
    document.getElementById("ending-title").textContent = selected.title;
    const endingText = document.getElementById("ending-text");
    endingText.textContent = selected.text;
    endingText.hidden = !selected.text;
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
setupEnding();

const actions = {
    "start-game": startGame,
    "exit-game": exitGame,
    "door": showDoorScene,
    "job-choices": showJobChoices,
    "accept-job": acceptJob,
    "decline-job": declineJob,
    "shop": showShop,
    "overtime": showOvertimePrompt,
    "ceo-ending": () => goToEnding("ceo"),
    "grey-ending": () => goToEnding("grey"),
    "return-menu": returnToMenu,
    "shipment": (button) => chooseShipmentRoute(button.dataset.route),
    "shop-option": (button) => chooseShopOption(button.dataset.option)
};

document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) {
        return;
    }

    actions[button.dataset.action]?.(button);
});