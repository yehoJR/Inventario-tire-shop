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
  
  whatsappButton.href =
  	`https://wa.me/${whatsapp}?text=${encodeURIComponent(
      "Hello! I would like to ask about tire availability."
    )}`;
  
  whatsappButton.target = "_blank";
  whatsappButton.rel = "noopener noreferrer";
	
	let tires = [];
	
	function renderTires() {
		const search = searchInput.value.trim().toLowerCase();
		const condition = conditionFilter.value;
		
		const filtered = tires.filter(tire => {
			const text = [
				tire.name,
				tire.tire_brand,
				tire.tire_size,
				tire.category
			].filter(Boolean).join(" ").toLowerCase();
			
			const matchesSearch = text.includes(search);
			
			const matchesCondition =
				condition === "all" ||
				tire.tire_condition === condition;
			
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
		
		filtered.forEach(tire => {
			const card = document.createElement("article");
			card.className = "tire-card";
			
			const conditionLabel =
				tire.tire_condition === "new" ? "NEW" : "USED";
			
			const title = document.createElement("h3");
			title.textContent = tire.tire_size || tire.name || "Tire";
			
			const brand = document.createElement("p");
			brand.textContent = tire.tire_brand || "Brand not specified";
			
			const conditionText = document.createElement("span");
			conditionText.className = "tire-condition";
			conditionText.textContent = conditionLabel;
			
			const stock = document.createElement("p");
			stock.className = "tire-stock";
			stock.textContent = `Available: ${tire.stock}`;
			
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
		
		const { data, error } = await window.supabaseClient
			.rpc("get_public_tires");
		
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