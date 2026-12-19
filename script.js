const revenueInput = document.getElementById("revenue");
const averageOrderInput = document.getElementById("averageOrder");
const leadSlider = document.getElementById("leadSlider");
const prospectSlider = document.getElementById("prospectSlider");
const currencySelect = document.getElementById("currency");
const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");
const languageSelect = document.getElementById("language");
const plot = document.getElementById("plot");
const xAxis = document.getElementById("xAxis");

const translations = {
  English: {
    language: "Language",
    currency: "Currency",
    campaignStart: "Campaign Start",
    campaignEnd: "Campaign End",
    totalRevenue: "Total Revenue",
    averageOrder: "Avg. Order Value",
    months: "Months",
    prospects: "Prospects",
    leads: "Leads",
    customers: "Customers",
    leadResponseRate: "Lead Response Rate",
    prospectResponseRate: "Prospect Response Rate",
    month: "Month",
    people: "people",
    chartLabel: "Required monthly prospects, leads and customers chart",
    usd: "🇺🇸 US Dollar",
    eur: "🇪🇺 Euro",
    gbp: "🇬🇧 Pound"
  },
  Bulgarian: {
    language: "Език",
    currency: "Валута",
    campaignStart: "Начало на кампанията",
    campaignEnd: "Край на кампанията",
    totalRevenue: "Общи приходи",
    averageOrder: "Средна стойност на поръчката",
    months: "Месеци",
    prospects: "Потенциални клиенти",
    leads: "Лидове",
    customers: "Клиенти",
    leadResponseRate: "Процент отговор на лидове",
    prospectResponseRate: "Процент отговор на потенциални клиенти",
    month: "Месец",
    people: "души",
    chartLabel: "Диаграма на месечните потенциални клиенти, лидове и клиенти",
    usd: "🇺🇸 Американски долар",
    eur: "🇪🇺 Евро",
    gbp: "🇬🇧 Британска лира"
  }
};

function currentLanguage() {
  return languageSelect.value === "Bulgarian" ? "Bulgarian" : "English";
}

function formatNumber(value) {
  const locale = currentLanguage() === "Bulgarian" ? "bg-BG" : "en-US";
  return Math.ceil(value).toLocaleString(locale);
}

function applyLanguage() {
  const language = currentLanguage();
  const strings = translations[language];

  document.documentElement.lang = language === "Bulgarian" ? "bg" : "en";
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (strings[key]) element.textContent = strings[key];
  });
  document.querySelectorAll("[data-i18n-option]").forEach((option) => {
    const key = option.dataset.i18nOption;
    if (strings[key]) option.textContent = strings[key];
  });
  document.getElementById("chart").setAttribute("aria-label", strings.chartLabel);
  updateChart();
}

function setRangeFill(slider) {
  slider.style.setProperty("--position", `${slider.value}%`);
}

function updateChart() {
  const customers = Number(document.getElementById("customersValue").textContent.replace(/[^\d]/g, ""));
  const leads = Number(document.getElementById("leadsValue").textContent.replace(/[^\d]/g, ""));
  const prospects = Number(document.getElementById("prospectsValue").textContent.replace(/[^\d]/g, ""));

  const start = new Date(`${startDateInput.value}T00:00:00`);
  const end = new Date(`${endDateInput.value}T00:00:00`);
  let monthCount = 6;

  if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end >= start) {
    monthCount = Math.max(
      1,
      (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth() + 1
    );
  }

  monthCount = Math.min(12, monthCount);
  plot.innerHTML = "";

  const maxValue = Math.max(prospects, 1);
  const visibleRows = Math.min(6, monthCount);
  for (let i = 0; i < visibleRows; i += 1) {
    const row = document.createElement("div");
    row.className = "month-row";

    const monthRatio = visibleRows === 1 ? 1 : (i + 1) / visibleRows;
    const customerWidth = Math.max(1, (customers * monthRatio) / maxValue * 100);
    const leadWidth = Math.max(customerWidth, (leads * monthRatio) / maxValue * 100);
    const prospectWidth = Math.max(leadWidth, 100 * monthRatio);

    row.insertAdjacentHTML(
      "beforeend",
      `<div class="bar bar-customer" style="width:${customerWidth}%"></div>
       <div class="bar bar-lead" style="width:${leadWidth}%"></div>
       <div class="bar bar-prospect" style="width:${prospectWidth}%"></div>`
    );

    if (i === 2) {
      const tooltip = document.createElement("div");
      tooltip.className = "month-tooltip";
      tooltip.innerHTML =
        `<strong>${translations[currentLanguage()].month} ${i + 1}</strong>` +
        `${translations[currentLanguage()].prospects}: ${formatNumber(prospects * monthRatio)}<br>` +
        `${translations[currentLanguage()].leads}: ${formatNumber(leads * monthRatio)}<br>` +
        `${translations[currentLanguage()].customers}: ${formatNumber(customers * monthRatio)}`;
      row.appendChild(tooltip);
    }
    plot.appendChild(row);
  }

  xAxis.innerHTML = "";
  const labelCount = Math.max(2, Math.min(7, monthCount + 1));
  for (let i = 0; i < labelCount; i += 1) {
    const label = document.createElement("span");
    const people = translations[currentLanguage()].people;
    label.textContent = i === 0 ? `0 ${people}` : i === labelCount - 1
      ? `${formatNumber(maxValue)} ${people}`
      : `${formatNumber(maxValue * i / (labelCount - 1))} ${people}`;
    xAxis.appendChild(label);
  }
}

function calculate() {
  const revenue = Math.max(0, Number(revenueInput.value) || 0);
  const averageOrder = Math.max(1, Number(averageOrderInput.value) || 1);
  const leadRate = Math.max(1, Number(leadSlider.value) || 1);
  const prospectRate = Math.max(1, Number(prospectSlider.value) || 1);

  const customers = revenue / averageOrder;
  const leads = customers * 100 / leadRate;
  const prospects = leads * 100 / prospectRate;

  document.getElementById("customersValue").textContent = formatNumber(customers);
  document.getElementById("leadsValue").textContent = formatNumber(leads);
  document.getElementById("prospectsValue").textContent = formatNumber(prospects);

  document.getElementById("leadSliderValue").textContent = `${leadRate.toFixed(2)}%`;
  document.getElementById("prospectSliderValue").textContent = `${prospectRate.toFixed(2)}%`;
  document.getElementById("leadRate").textContent = `${leadRate}%`;
  document.getElementById("prospectRate").textContent = "100%";

  const customerTrack = document.getElementById("customerTrack");
  const leadTrack = document.getElementById("leadTrack");
  customerTrack.style.width = `${Math.min(100, customers / Math.max(prospects, 1) * 100)}%`;
  leadTrack.style.width = `${Math.min(100, leads / Math.max(prospects, 1) * 100)}%`;

  setRangeFill(leadSlider);
  setRangeFill(prospectSlider);
  updateChart();
}

currencySelect.addEventListener("change", () => {
  document.querySelectorAll(".currency-prefix").forEach((prefix) => {
    prefix.textContent = currencySelect.value;
  });
});

[revenueInput, averageOrderInput, leadSlider, prospectSlider, startDateInput, endDateInput]
  .forEach((element) => element.addEventListener("input", calculate));

languageSelect.addEventListener("change", applyLanguage);

applyLanguage();
calculate();
