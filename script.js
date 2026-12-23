const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * Formats a raw price string (e.g. "3100", "£3,100.5") as "£3,100.00".
 * Preserves a leading £, $, or € symbol if provided; defaults to £.
 */
function formatPrice(rawValue) {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return null;
  }

  const match = trimmed.match(/^([£$€])?\s*([\d,]+(?:\.\d+)?)$/);
  if (!match) {
    return null;
  }

  const currency = match[1] || "£";
  const amount = Number(match[2].replace(/,/g, ""));
  if (!Number.isFinite(amount) || amount < 0) {
    return null;
  }

  const formattedNumber = amount.toLocaleString("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${currency}${formattedNumber}`;
}

/**
 * Formats an ISO date string ("YYYY-MM-DD") into "DD Mon, YYYY".
 */
function formatDisplayDate(isoDate) {
  const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return null;
  }

  const year = match[1];
  const monthIndex = Number(match[2]) - 1;
  const day = match[3];
  if (monthIndex < 0 || monthIndex >= MONTHS.length) {
    return null;
  }

  return `${day} ${MONTHS[monthIndex]}, ${year}`;
}

/**
 * Converts a displayed date ("03 Dec, 2026") to ISO format ("2026-12-03")
 * so the native date picker can be pre-filled.
 */
function parseDisplayDateToIso(displayDate) {
  const match = displayDate.trim().match(/^(\d{1,2})\s+([A-Za-z]{3}),\s*(\d{4})$/);
  if (!match) {
    return "";
  }

  const day = match[1].padStart(2, "0");
  const monthIndex = MONTHS.findIndex(
    (m) => m.toLowerCase() === match[2].toLowerCase()
  );
  if (monthIndex === -1) {
    return "";
  }

  const month = String(monthIndex + 1).padStart(2, "0");
  return `${match[3]}-${month}-${day}`;
}

function updatePayoutData(formattedPrice, formattedDate) {
  const headlinePriceEl = document.getElementById("headline-price");
  const totalPayoutEl = document.getElementById("total-payout");
  const payoutDateEl = document.getElementById("payout-date");

  if (headlinePriceEl) {
    headlinePriceEl.textContent = formattedPrice;
  }
  if (totalPayoutEl) {
    totalPayoutEl.textContent = formattedPrice;
  }
  if (payoutDateEl) {
    payoutDateEl.textContent = formattedDate;
  }
}

function changeData() {
  const dialog = document.getElementById("change-data-dialog");
  const priceInput = document.getElementById("price-input");
  const dateInput = document.getElementById("date-input");
  const errorEl = document.getElementById("dialog-error");
  const totalPayoutEl = document.getElementById("total-payout");
  const payoutDateEl = document.getElementById("payout-date");

  if (!dialog || !priceInput || !dateInput) {
    return;
  }

  if (totalPayoutEl) {
    priceInput.value = totalPayoutEl.textContent.trim();
  }
  if (payoutDateEl) {
    const iso = parseDisplayDateToIso(payoutDateEl.textContent);
    if (iso) {
      dateInput.value = iso;
    }
  }
  if (errorEl) {
    errorEl.hidden = true;
    errorEl.textContent = "";
  }

  dialog.showModal();
  priceInput.focus();
  priceInput.select();
}

document.addEventListener("DOMContentLoaded", () => {
  const dialog = document.getElementById("change-data-dialog");
  const form = document.getElementById("change-data-form");
  const cancelBtn = document.getElementById("cancel-dialog-btn");
  const priceInput = document.getElementById("price-input");
  const dateInput = document.getElementById("date-input");
  const errorEl = document.getElementById("dialog-error");

  if (!dialog || !form || !priceInput || !dateInput) {
    return;
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      dialog.close();
    });
  }

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formattedPrice = formatPrice(priceInput.value);
    if (!formattedPrice) {
      if (errorEl) {
        errorEl.textContent = "Please enter a valid price (e.g. 3100.00 or £3,100.00).";
        errorEl.hidden = false;
      }
      priceInput.focus();
      return;
    }

    const formattedDate = formatDisplayDate(dateInput.value);
    if (!formattedDate) {
      if (errorEl) {
        errorEl.textContent = "Please select a valid date.";
        errorEl.hidden = false;
      }
      dateInput.focus();
      return;
    }

    updatePayoutData(formattedPrice, formattedDate);
    dialog.close();
  });
});
