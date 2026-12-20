
// ==========================================
// NOVATECH GROUP
// Configuration de connexion à Supabase
// ==========================================

const SUPABASE_URL = "https://slmisbfahdlhyteswphv.supabase.co";

// Clé publique de Supabase (Publishable key)
const SUPABASE_ANON_KEY ="const SUPABASE_ANON_KEY = "sb_publishable_OB7G-sVXTD_is5nKpoQaiQ_epy3ps55"; 

// Initialisation du client Supabase
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);
