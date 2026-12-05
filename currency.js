(function () {
  "use strict";
  var root = document.documentElement;

  function applyCurrency(countryCode) {
    var currency = countryCode === "IN" ? "inr" : "usd";
    var attribute = "data-currency-" + currency;
    document.querySelectorAll("[data-currency-inr][data-currency-usd]").forEach(function (element) {
      var value = element.getAttribute(attribute);
      if (value !== null) element.textContent = value;
    });
    root.setAttribute("data-currency", currency);
    root.classList.remove("currency-pending");
  }

  function timezoneFallback() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone === "Asia/Kolkata" ? "IN" : "US";
    } catch (error) {
      return "US";
    }
  }

  async function detectCountry() {
    var controller = new AbortController();
    var timeout = window.setTimeout(function () { controller.abort(); }, 3000);
    var countryCode = "";
    try {
      var response = await fetch("https://api.country.is/", {
        method: "GET", mode: "cors", cache: "no-store", signal: controller.signal
      });
      if (response.ok) {
        var result = await response.json();
        countryCode = String(result.country || "").toUpperCase();
      }
    } catch (error) {
      // Fall back to the browser timezone if the IP lookup is unavailable.
    } finally {
      window.clearTimeout(timeout);
    }
    applyCurrency(countryCode || timezoneFallback());
  }
  detectCountry();
})();
