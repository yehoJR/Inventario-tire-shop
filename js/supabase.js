(() => {
	"use strict";
	
	if (!window.supabase) {
		console.error("No se cargó la librería de Supabase.");
		return;
	}
	
	if (!window.APP_CONFIG) {
		console.error("No se encontró la configuración.");
		return;
	}
	
	const { SUPABASE_URL, SUPABASE_ANON_KEY } = window.APP_CONFIG;
	
	if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
		console.error("Faltan las credenciales de Supabase.");
		return;
	}
	
	window.supabaseClient = window.supabase.createClient(
		SUPABASE_URL,
		SUPABASE_ANON_KEY
	);
	
	console.log("Supabase conectado correctamente.");
})();