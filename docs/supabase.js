
 // NOVATECH GROUP - Connexion Supabase

const SUPABASE_URL = "https://slmisbfahdlhyteswphv.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_OB7G-sVXTD_is5nKpoQaiQ_epy3ps55";

// Initialisation du client Supabase
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);
