document.addEventListener("DOMContentLoaded", async () => {
    const connectionStatus = document.getElementById("connectionStatus");
    const logoutButton = document.getElementById("logoutButton");
    const menuButton = document.getElementById("menuButton");
    const sidebar = document.querySelector(".sidebar");

    // Gestion du menu mobile
    if (menuButton && sidebar) {
        menuButton.addEventListener("click", () => {
            sidebar.classList.toggle("active");
        });
    }

    // Vérification de la connexion Internet
    function updateConnectionStatus() {
        if (connectionStatus) {
            connectionStatus.textContent = navigator.onLine
                ? "Connecté à Internet"
                : "Hors connexion";
        }
    }

    updateConnectionStatus();

    window.addEventListener("online", updateConnectionStatus);
    window.addEventListener("offline", updateConnectionStatus);

    // Vérification de Supabase
    if (!window.supabaseClient) {
        alert("Connexion à Supabase indisponible.");
        window.location.href = "login.html";
        return;
    }

    // Vérification de la session
    const { data: sessionData, error: sessionError } =
        await window.supabaseClient.auth.getSession();

    if (sessionError || !sessionData.session) {
        window.location.href = "login.html";
        return;
    }

    const user = sessionData.session.user;

    // Vérification du rôle administrateur
    const { data: profil, error: profilError } =
        await window.supabaseClient
            .from("profils")
            .select("role")
            .eq("id", user.id)
            .maybeSingle();

    if (profilError || !profil || profil.role !== "admin") {
        alert("Accès réservé à l'administrateur.");
        await window.supabaseClient.auth.signOut();
        window.location.href = "login.html";
        return;
    }

    // Initialisation des statistiques
    const statistiques = [
        "totalAdministrateurs",
        "administrateursActifs",
        "administrateursSuspendus",
        "activitesRecentes"
    ];

    statistiques.forEach(id => {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = "0";
        }
    });

    // Préparation du formulaire administrateur
    const adminForm = document.getElementById("adminForm");

    if (adminForm) {
        adminForm.addEventListener("submit", event => {
            event.preventDefault();

            alert(
                "La gestion des comptes administrateurs sera activée " +
                "après la configuration sécurisée de Supabase."
            );
        });
    }

    // Déconnexion
    if (logoutButton) {
        logoutButton.addEventListener("click", async () => {
            const confirmation = confirm(
                "Voulez-vous vraiment vous déconnecter ?"
            );

            if (!confirmation) return;

            await window.supabaseClient.auth.signOut();
            window.location.href = "login.html";
        });
    }

    console.log("Module Administration initialisé.");
});