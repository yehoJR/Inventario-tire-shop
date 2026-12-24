(() => {
  "use strict";

  const results = document.getElementById("tireResults");
  const searchInput = document.getElementById("searchTire");
  const conditionFilter = document.getElementById("conditionFilter");

  // CONTACT BUTTONS

  const callButton = document.getElementById("callButton");
  const whatsappButton = document.getElementById("whatsappButton");

  const phone = window.APP_CONFIG.PHONE_NUMBER;
  const whatsapp = window.APP_CONFIG.WHATSAPP_NUMBER;

  callButton.href = `tel:+${phone}`;

  whatsappButton.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(
    "Hello! I would like to ask about tire availability.",
  )}`;

  whatsappButton.target = "_blank";
  whatsappButton.rel = "noopener noreferrer";

  let tires = [];

  function renderTires() {
    const search = searchInput.value.trim().toLowerCase();
    const condition = conditionFilter.value;

    const filtered = tires.filter((tire) => {
      const text = [tire.name, tire.tire_brand, tire.tire_size, tire.category]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = text.includes(search);

      const matchesCondition =
        condition === "all" || tire.tire_condition === condition;

      return matchesSearch && matchesCondition;
    });

    results.replaceChildren();

    if (filtered.length === 0) {
      const message = document.createElement("p");
      message.className = "loading";
      message.textContent = "No tires available.";
      results.appendChild(message);
      return;
    }

    filtered.forEach((tire) => {
      const card = document.createElement("article");
      card.className = "tire-card";

      const conditionLabel = tire.tire_condition === "new" ? "NEW" : "USED";

      const title = document.createElement("h3");
      title.textContent = tire.tire_size || tire.name || "Tire";

      const brand = document.createElement("p");
      brand.textContent = tire.tire_brand || "Brand not specified";

      const conditionText = document.createElement("span");
      conditionText.className = "tire-condition";
      conditionText.textContent = conditionLabel;

      const stock = document.createElement("p");
      stock.className = "tire-stock";
      stock.textContent = `Disponible: ${tire.stock}`;

      card.append(title, brand, conditionText, stock);
      results.appendChild(card);
    });
  }

  async function loadTires() {
    results.textContent = "Loading inventory...";

    if (!window.supabaseClient) {
      results.textContent = "Could not connect to inventory.";
      return;
    }

    const { data, error } = await window.supabaseClient.rpc("get_public_tires");

    if (error) {
      console.error("Inventory error:", error);
      results.textContent = "Unable to load tires. Please try again later.";
      return;
    }

    tires = data || [];
    renderTires();
  }

  searchInput.addEventListener("input", renderTires);
  conditionFilter.addEventListener("change", renderTires);

  loadTires();
})();

// =====================================
// CALCULADORA DE MEDIDAS DE LLANTAS
// =====================================

(() => {
  const modal = document.getElementById("tireCalculatorModal");
  const openButton = document.getElementById("openTireCalculator");
  const closeButton = document.getElementById("closeTireCalculator");
  const calculateButton = document.getElementById("calculateTires");
  const results = document.getElementById("calculatorResults");

  if (!modal || !openButton || !closeButton || !calculateButton || !results) {
    return;
  }

  // Abrir ventana
  openButton.addEventListener("click", () => {
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
  });

  // Cerrar ventana
  function closeCalculator() {
    modal.classList.remove("active");
    document.body.style.overflow = "";
  }

  closeButton.addEventListener("click", closeCalculator);

  // Cerrar al presionar fuera de la ventana
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeCalculator();
    }
  });

  // Cerrar con ESC
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("active")) {
      closeCalculator();
    }
  });

  // Convertir milímetros a pulgadas
  const toInches = (mm) => mm / 25.4;

  const format = (number, decimals = 2) => number.toFixed(decimals);

  // Calcular medidas
  function getTireSize(width, profile, rim) {
    const sidewall = (width * profile) / 100;
    const diameter = sidewall * 2 + rim * 25.4;

    return {
      width,
      sidewall,
      rim,
      diameter,
      diameterInches: toInches(diameter),
    };
  }

  calculateButton.addEventListener("click", () => {
    const width1 = Number(document.getElementById("width1").value);
    const profile1 = Number(document.getElementById("profile1").value);
    const rim1 = Number(document.getElementById("rim1").value);

    const width2 = Number(document.getElementById("width2").value);
    const profile2 = Number(document.getElementById("profile2").value);
    const rim2 = Number(document.getElementById("rim2").value);

    const values = [width1, profile1, rim1, width2, profile2, rim2];

    if (values.some((value) => !Number.isFinite(value) || value <= 0)) {
      results.innerHTML =
        "<p>Por favor, ingresa medidas válidas en todos los campos.</p>";
      return;
    }

    if (
      width1 > 500 ||
      width2 > 500 ||
      profile1 > 100 ||
      profile2 > 100 ||
      rim1 > 30 ||
      rim2 > 30
    ) {
      results.innerHTML =
        "<p>Verifica las medidas ingresadas. Algún valor parece incorrecto.</p>";
      return;
    }

    const original = getTireSize(width1, profile1, rim1);
    const newer = getTireSize(width2, profile2, rim2);

    const widthDiff = newer.width - original.width;
    const sidewallDiff = newer.sidewall - original.sidewall;
    const diameterDiff = newer.diameter - original.diameter;

    const percentDiff = (diameterDiff / original.diameter) * 100;

    // Velocidad real cuando el velocímetro marca 60 mph
    const actualSpeed = 60 * (newer.diameter / original.diameter);

    const sign = (value) => (value > 0 ? "+" : "");

    results.innerHTML = `
      <h3>Resultados de la comparación</h3>

      <div class="result-comparison">
        <h4>Medida original: ${width1}/${profile1}R${rim1}</h4>
        <p>Ancho: ${format(original.width)} mm / ${format(toInches(original.width))} in</p>
        <p>Costado: ${format(original.sidewall)} mm / ${format(toInches(original.sidewall))} in</p>
        <p>Diámetro total: ${format(original.diameter)} mm / ${format(original.diameterInches)} in</p>

        <hr>

        <h4>Medida nueva: ${width2}/${profile2}R${rim2}</h4>
        <p>Ancho: ${format(newer.width)} mm / ${format(toInches(newer.width))} in</p>
        <p>Costado: ${format(newer.sidewall)} mm / ${format(toInches(newer.sidewall))} in</p>
        <p>Diámetro total: ${format(newer.diameter)} mm / ${format(newer.diameterInches)} in</p>

        <hr>

        <h4>Diferencias</h4>
        <p>Ancho: ${sign(widthDiff)}${format(widthDiff)} mm / ${sign(toInches(widthDiff))}${format(toInches(widthDiff))} in</p>
        <p>Costado: ${sign(sidewallDiff)}${format(sidewallDiff)} mm / ${sign(toInches(sidewallDiff))}${format(toInches(sidewallDiff))} in</p>
        <p>Diámetro total: ${sign(diameterDiff)}${format(diameterDiff)} mm / ${sign(toInches(diameterDiff))}${format(toInches(diameterDiff))} in</p>
        <p>Diferencia porcentual: ${sign(percentDiff)}${format(percentDiff)}%</p>

        <hr>

        <h4>Velocímetro</h4>
        <p>Si marca 60 mph con la llanta original, con la nueva viajarías aproximadamente a ${format(actualSpeed)} mph.</p>
      </div>
    `;
  });
})();
