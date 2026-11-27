/* ============================================================
   Secure Bank Ltd. - Client-side banking utilities
   ITUS102 Practical 3: variables, operators, conditionals,
   loops and functions in JavaScript (ES6)
   ============================================================ */

"use strict";

/* ---------- Constants (const: value never reassigned) ---------- */
const MAX_EMI_RATIO = 0.5;      // EMIs may use at most 50% of income
const MIN_AGE = 21;
const MAX_AGE = 60;
const BASE_LOAN_RATE = 9.5;     // annual % used for the eligibility estimate
const BASE_LOAN_YEARS = 20;

/* ---------- Helper functions ---------- */

// Format a number as Indian rupees, e.g. 125000 -> "₹1,25,000.00"
function formatINR(amount) {
  return "₹" + amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// Read a numeric value from an input; returns NaN if empty/invalid
function readNumber(id) {
  const raw = document.getElementById(id).value.trim();
  return raw === "" ? NaN : Number(raw);
}

// Show a message in a result container (type: "ok" or "error")
function showMessage(id, html, type) {
  const box = document.getElementById(id);
  const cssClass = type === "error" ? "box error" : "box";   // conditional (ternary) operator
  box.innerHTML = `<div class="${cssClass}">${html}</div>`;
}

// Build an HTML table from headings and rows
function buildTable(headings, rows) {
  let html = "<table><thead><tr>";
  for (let i = 0; i < headings.length; i++) {
    html += `<th>${headings[i]}</th>`;
  }
  html += "</tr></thead><tbody>";
  for (const row of rows) {
    html += "<tr>";
    for (const cell of row) {
      html += `<td>${cell}</td>`;
    }
    html += "</tr>";
  }
  return html + "</tbody></table>";
}

/* ============================================================
   1. EMI calculation (reusable function with parameters + return)
   EMI = P * r * (1+r)^n / ((1+r)^n - 1)
   ============================================================ */
function calculateEMI(principal, annualRate, years) {
  const months = years * 12;                    // arithmetic operator
  const monthlyRate = annualRate / 12 / 100;

  if (monthlyRate === 0) {                      // zero-interest edge case
    return principal / months;
  }
  const growth = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * growth) / (growth - 1);
}

// Reverse of EMI: largest loan a given EMI can support
function maxLoanForEMI(emi, annualRate, years) {
  const months = years * 12;
  const monthlyRate = annualRate / 12 / 100;
  const growth = Math.pow(1 + monthlyRate, months);
  return (emi * (growth - 1)) / (monthlyRate * growth);
}

/* ============================================================
   2. Loan eligibility (if, else if, else, nested if, logical ops)
   ============================================================ */
function checkEligibility(income, existingEmi, age, creditScore) {
  const result = { eligible: false, message: "", maxEmi: 0, maxLoan: 0 };

  // Outer if: age window (relational + logical operators)
  if (age >= MIN_AGE && age <= MAX_AGE) {

    // Nested if: credit score bands
    if (creditScore >= 750) {
      result.rateAdjust = 0;
      result.band = "Excellent";
    } else if (creditScore >= 650) {
      result.rateAdjust = 1;                    // +1% for fair credit
      result.band = "Fair";
    } else {
      result.message = `Credit score ${creditScore} is below the minimum of 650.`;
      return result;
    }

    // Affordability check
    const maxEmi = income * MAX_EMI_RATIO - existingEmi;
    if (maxEmi <= 0) {
      result.message = "Existing EMIs already use more than 50% of your income.";
      return result;
    }

    result.eligible = true;
    result.maxEmi = maxEmi;
    result.maxLoan = maxLoanForEMI(maxEmi, BASE_LOAN_RATE + result.rateAdjust, BASE_LOAN_YEARS);
    result.message = `Credit band: ${result.band}.`;
  } else {
    result.message = `Applicants must be between ${MIN_AGE} and ${MAX_AGE} years old.`;
  }

  return result;
}

/* ============================================================
   3. Interest calculations
   ============================================================ */
function simpleInterest(principal, rate, years) {
  return (principal * rate * years) / 100;
}

/* ============================================================
   4. Account types (switch statement)
   ============================================================ */
function getAccountDetails(type) {
  let rate;
  let minBalance;
  let note;

  switch (type) {
    case "savings":
      rate = 3.5;
      minBalance = 5000;
      note = "Free debit card and online banking.";
      break;
    case "current":
      rate = 0;
      minBalance = 25000;
      note = "Unlimited transactions, no interest.";
      break;
    case "fixed":
      rate = 7.0;
      minBalance = 10000;
      note = "Funds locked for the chosen term.";
      break;
    case "recurring":
      rate = 6.5;
      minBalance = 1000;
      note = "Monthly instalments with fixed returns.";
      break;
    default:
      rate = 0;
      minBalance = 0;
      note = "Unknown account type.";
  }

  return { rate, minBalance, note };
}

/* ============================================================
   Event handlers (one per feature)
   ============================================================ */

// ----- Loan eligibility -----
function handleEligibility() {
  const income = readNumber("elIncome");
  const existingEmi = readNumber("elExistingEmi");
  const age = readNumber("elAge");
  const score = readNumber("elScore");

  if ([income, existingEmi, age, score].some(Number.isNaN)) {
    showMessage("resEligibility", "Please fill in all four fields with valid numbers.", "error");
    return;
  }
  if (income <= 0 || existingEmi < 0 || age <= 0 || score < 300 || score > 900) {
    showMessage("resEligibility", "Check your values: income and age must be positive, and credit score must be 300-900.", "error");
    return;
  }

  const r = checkEligibility(income, existingEmi, age, score);

  if (r.eligible) {
    showMessage("resEligibility",
      `<p><strong>You are eligible.</strong> ${r.message}</p>
       <p>Maximum affordable EMI: <strong>${formatINR(r.maxEmi)}</strong></p>
       <p>Estimated loan up to: <strong>${formatINR(r.maxLoan)}</strong> over ${BASE_LOAN_YEARS} years.</p>`,
      "ok");
  } else {
    showMessage("resEligibility", `<p><strong>Not eligible.</strong> ${r.message}</p>`, "error");
  }
}

// ----- EMI calculator + year-wise table (for loop) -----
function handleEmi() {
  const principal = readNumber("emiPrincipal");
  const rate = readNumber("emiRate");
  const years = readNumber("emiYears");

  if ([principal, rate, years].some(Number.isNaN) || principal <= 0 || rate < 0 || years < 1) {
    showMessage("resEmi", "Enter a loan amount above 0, a rate of 0 or more, and a tenure of at least 1 year.", "error");
    document.getElementById("tblEmi").innerHTML = "";
    return;
  }

  const emi = calculateEMI(principal, rate, years);
  const totalPayment = emi * years * 12;
  const totalInterest = totalPayment - principal;

  showMessage("resEmi",
    `<p>Monthly EMI: <strong>${formatINR(emi)}</strong></p>
     <p>Total interest: ${formatINR(totalInterest)}</p>
     <p>Total payment: ${formatINR(totalPayment)}</p>`,
    "ok");

  // Year-wise breakdown using nested for loops
  const monthlyRate = rate / 12 / 100;
  let balance = principal;
  const rows = [];

  for (let year = 1; year <= years; year++) {
    let interestPaid = 0;
    let principalPaid = 0;

    for (let month = 1; month <= 12; month++) {
      const interest = balance * monthlyRate;
      const principalPart = emi - interest;
      interestPaid += interest;               // assignment operator
      principalPaid += principalPart;
      balance -= principalPart;
    }
    rows.push([
      `Year ${year}`,
      formatINR(principalPaid),
      formatINR(interestPaid),
      formatINR(Math.max(balance, 0))         // avoid -0.00 from rounding
    ]);
  }

  document.getElementById("tblEmi").innerHTML =
    buildTable(["Year", "Principal paid", "Interest paid", "Balance"], rows);
}

// ----- Simple vs compound interest (while loop) -----
function handleInterest() {
  const principal = readNumber("intPrincipal");
  const rate = readNumber("intRate");
  const years = readNumber("intYears");

  if ([principal, rate, years].some(Number.isNaN) || principal <= 0 || rate < 0 || years < 1) {
    showMessage("resInterest", "Enter a principal above 0, a rate of 0 or more, and at least 1 year.", "error");
    document.getElementById("tblInterest").innerHTML = "";
    return;
  }

  const si = simpleInterest(principal, rate, years);

  // Compound interest, computed year by year with a while loop
  let amount = principal;
  let year = 1;
  const rows = [];

  while (year <= years) {
    const interestThisYear = amount * rate / 100;
    amount += interestThisYear;
    rows.push([`Year ${year}`, formatINR(interestThisYear), formatINR(amount)]);
    year++;
  }

  const ci = amount - principal;

  showMessage("resInterest",
    `<p>Simple interest: <strong>${formatINR(si)}</strong> (maturity ${formatINR(principal + si)})</p>
     <p>Compound interest (yearly): <strong>${formatINR(ci)}</strong> (maturity ${formatINR(amount)})</p>
     <p>Extra earned by compounding: ${formatINR(ci - si)}</p>`,
    "ok");

  document.getElementById("tblInterest").innerHTML =
    buildTable(["Year", "Interest earned", "Closing balance"], rows);
}

// ----- Account utility (switch + do-while + ternary) -----
function handleAccount() {
  const type = document.getElementById("accType").value;
  const deposit = readNumber("accDeposit");

  if (Number.isNaN(deposit) || deposit < 0) {
    showMessage("resAccount", "Enter a valid opening deposit (0 or more).", "error");
    return;
  }

  const details = getAccountDetails(type);
  const meetsMin = deposit >= details.minBalance;
  const status = meetsMin ? "Meets the minimum balance." : "Below the minimum balance.";

  let doubleText = "This account does not earn interest.";

  if (details.rate > 0 && deposit > 0) {
    // do-while: always runs at least once, repeats until the balance doubles
    let balance = deposit;
    let yearsToDouble = 0;
    do {
      balance += balance * details.rate / 100;
      yearsToDouble++;
    } while (balance < deposit * 2);

    doubleText = `At ${details.rate}% a year, your deposit doubles in about <strong>${yearsToDouble} years</strong>.`;
  }

  showMessage("resAccount",
    `<p>${details.note}</p>
     <p>Interest rate: <strong>${details.rate}%</strong> | Minimum balance: <strong>${formatINR(details.minBalance)}</strong></p>
     <p>${status}</p>
     <p>${doubleText}</p>`,
    meetsMin ? "ok" : "error");
}

// ----- var / let / const scope demo -----
function handleScope() {
  const lines = [];

  // var: function-scoped, so it leaks out of the block
  if (true) {
    var varInBlock = "I am var";
    let letInBlock = "I am let";
    const constInBlock = "I am const";
    lines.push(`Inside block  -> ${varInBlock}, ${letInBlock}, ${constInBlock}`);
  }

  lines.push(`Outside block -> var: ${varInBlock}`);
  lines.push(`Outside block -> let: ${typeof letInBlock === "undefined" ? "not accessible (block-scoped)" : letInBlock}`);
  lines.push(`Outside block -> const: ${typeof constInBlock === "undefined" ? "not accessible (block-scoped)" : constInBlock}`);

  // var in a loop vs let in a loop
  for (var i = 0; i < 3; i++) { /* var i survives the loop */ }
  lines.push(`After loop    -> var i = ${i}`);

  // const prevents reassignment but not mutation of objects
  const account = { holder: "Asha", balance: 1000 };
  account.balance += 500;                     // allowed: mutating the object
  lines.push(`const object  -> balance changed to ${account.balance}`);

  try {
    account = {};                             // not allowed: reassigning a const
  } catch (error) {
    lines.push(`Reassign const -> ${error.name}: ${error.message}`);
  }

  document.getElementById("resScope").textContent = lines.join("\n");
}

/* ============================================================
   Wire up buttons once the page has loaded
   ============================================================ */
document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("btnEligibility").addEventListener("click", handleEligibility);
  document.getElementById("btnEmi").addEventListener("click", handleEmi);
  document.getElementById("btnInterest").addEventListener("click", handleInterest);
  document.getElementById("btnAccount").addEventListener("click", handleAccount);
  document.getElementById("btnScope").addEventListener("click", handleScope);
});
