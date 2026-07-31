/* ==========================================================
   MoneyClicker — the click loop and the Investor upgrade.

   Reads top to bottom in five parts:
     1. Settings  — every number you'd want to tune, in one place
     2. Elements  — the pieces of the page we talk to
     3. State     — what the game is keeping track of
     4. Functions — what the game can do
     5. Wiring    — connecting the buttons and the timer to functions
   ========================================================== */


/* ── 1. Settings ────────────────────────────────────────
   Change the feel of the game by editing these five lines. Nothing below
   here contains a hard-coded game number, so you never have to go hunting.

   ALL_CAPS is a convention meaning "a setting, fixed while the game runs." */

const MONEY_PER_CLICK      = 1;     // dollars one click of Earn Money gives you
const INVESTOR_BASE_COST   = 15;    // price of your very first investor
const INVESTOR_COST_GROWTH = 1.15;  // each purchase multiplies the next price by this
const INVESTOR_INCOME      = 1;     // dollars per second EACH investor earns you
const TICK_MS              = 1000;  // how often investors pay out, in milliseconds


/* ── 2. Elements ────────────────────────────────────────
   const, because these variables never point at a *different*
   element. The page has one counter and one Buy button, forever. */

const moneyDisplay = document.getElementById("money");
const rateDisplay  = document.getElementById("rate");
const earnButton   = document.getElementById("earn-button");
const buyButton    = document.getElementById("buy-investor");
const countDisplay = document.getElementById("investor-count");


/* ── 3. State ───────────────────────────────────────────
   let, because these genuinely change. That's the whole const/let
   rule: does the variable get reassigned? */

let money = 0;
let investorCount = 0;


/* ── 4. Functions ───────────────────────────────────────── */

/* -- The three calculators -----------------------------------------------
   None of these store anything. They work the answer out from investorCount
   every time they're called, which means the price and the income can never
   drift out of sync with how many investors you actually own. A saved
   `currentCost` variable would be one missed update away from being wrong. */

// What the NEXT investor costs. ** is "to the power of", so owning 3 investors
// gives 15 * 1.15 * 1.15 * 1.15. Math.floor chops the fraction off so prices
// stay whole dollars.
function getInvestorCost() {
  return Math.floor(INVESTOR_BASE_COST * INVESTOR_COST_GROWTH ** investorCount);
}

// Total dollars per second from every investor combined.
function getIncomePerSecond() {
  return investorCount * INVESTOR_INCOME;
}

// Can the player buy another one right now? Used in two places, so it gets
// a name instead of being written out twice.
function canAfford() {
  return money >= getInvestorCost();
}

/* -- Showing the state ---------------------------------------------------- */

// The only place that refreshes the changing text. Anything that changes money
// or investorCount calls this instead of repeating these lines.
//
// toLocaleString() puts commas in big numbers: 16384 shows as "16,384".
function updateDisplay() {
  moneyDisplay.textContent = "$" + money.toLocaleString();
  rateDisplay.textContent = "+" + getIncomePerSecond().toLocaleString() + " / second";
  countDisplay.textContent = investorCount;
  buyButton.textContent = "Buy — $" + getInvestorCost().toLocaleString();

  // The real "gray it out": the disabled property, not just a CSS class. This
  // grays the button (via .buy:disabled in the stylesheet), takes it out of the
  // Tab order, blocks the click event, AND makes a screen reader announce it as
  // unavailable. A class on its own would only get you the gray.
  buyButton.disabled = !canAfford();
}

/* -- The three actions ---------------------------------------------------- */

// One click of Earn Money: earn, then show the result.
function handleClick() {
  money = money + MONEY_PER_CLICK;
  updateDisplay();
}

// Buy one investor.
function buyInvestor() {
  // The button is already disabled when you can't afford it, so this looks
  // redundant — it isn't. `disabled` is a UI state, not a rule. This function
  // has to be correct on its own, for whatever calls it later.
  if (!canAfford()) return;

  // ORDER MATTERS. Charge first, THEN increase the count. getInvestorCost()
  // reads investorCount, so incrementing first would charge the player the
  // *next* investor's higher price for this one.
  money = money - getInvestorCost();
  investorCount = investorCount + 1;

  updateDisplay();
}

// Runs once every TICK_MS. With no investors this adds 0, which is harmless and
// simpler than starting and stopping the timer as the count changes.
function tick() {
  money = money + getIncomePerSecond();
  updateDisplay();
}


/* ── 5. Wiring ──────────────────────────────────────────── */

// handleClick, not handleClick(). No parentheses: we're handing the function
// itself to the button so it can be called later. With parentheses it would run
// once right now and register its return value (undefined) as the listener —
// the button would then do nothing at all.
earnButton.addEventListener("click", handleClick);
buyButton.addEventListener("click", buyInvestor);

// setInterval keeps calling tick forever, once every TICK_MS milliseconds.
setInterval(tick, TICK_MS);

// Run the display once at startup, so the first screen tells the truth: the real
// price on the button, and the button correctly disabled at $0.
updateDisplay();
