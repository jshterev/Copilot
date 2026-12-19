const revenueInput = document.getElementById("revenue");
const averageOrderInput = document.getElementById("averageOrder");
const leadSlider = document.getElementById("leadSlider");
const prospectSlider = document.getElementById("prospectSlider");
const currencySelect = document.getElementById("currency");
const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");
const plot = document.getElementById("plot");
const xAxis = document.getElementById("xAxis");

function formatNumber(value) {
  return Math.ceil(value).toLocaleString("en-US");
}

function setRangeFill(slider) {
  slider.style.setProperty("--position", `${slider.value}%`);
}

function updateChart() {
  const customers = Number(document.getElementById("customersValue").textContent.replace(/,/g, ""));
  const leads = Number(document.getElementById("leadsValue").textContent.replace(/,/g, ""));
  const prospects = Number(document.getElementById("prospectsValue").textContent.replace(/,/g, ""));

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
        `<strong>Month ${i + 1}</strong>` +
        `Prospects: ${formatNumber(prospects * monthRatio)}<br>` +
        `Leads: ${formatNumber(leads * monthRatio)}<br>` +
        `Customers: ${formatNumber(customers * monthRatio)}`;
      row.appendChild(tooltip);
    }
    plot.appendChild(row);
  }

  xAxis.innerHTML = "";
  const labelCount = Math.max(2, Math.min(7, monthCount + 1));
  for (let i = 0; i < labelCount; i += 1) {
    const label = document.createElement("span");
    label.textContent = i === 0 ? "0 people" : i === labelCount - 1
      ? `${formatNumber(maxValue)} people`
      : `${formatNumber(maxValue * i / (labelCount - 1))} people`;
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

calculate();
