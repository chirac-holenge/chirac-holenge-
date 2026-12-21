
document.addEventListener("DOMContentLoaded", async () => {

    const menuButton = document.getElementById("menuButton");
    const sidebar = document.getElementById("sidebar");
    const logoutButton = document.getElementById("logoutButton");
    const connectionStatus = document.getElementById("connectionStatus");

    // Menu mobile
    if (menuButton && sidebar) {
        menuButton.addEventListener("click", () => {
            sidebar.classList.toggle("active");
        });
    }

    // État de connexion
    function updateConnectionStatus() {
        if (connectionStatus) {
            connectionStatus.textContent = navigator.onLine
                ? "En ligne"
                : "Hors ligne";
        }
    }

    updateConnectionStatus();

    window.addEventListener("online", updateConnectionStatus);
    window.addEventListener("offline", updateConnectionStatus);

    // Vérification de Supabase
    if (typeof supabaseClient === "undefined") {
        alert("La connexion à Supabase n'est pas disponible.");
        return;
    }

    // Vérification de la session
    const { data: sessionData, error: sessionError } =
        await supabaseClient.auth.getSession();

    if (sessionError || !sessionData.session) {
        window.location.href = "login.html";
        return;
    }

    const user = sessionData.session.user;

    // Vérification du rôle administrateur
    const { data: profil, error: profilError } =
        await supabaseClient
            .from("profils")
            .select("role")
            .eq("id", user.id)
            .single();

    if (profilError || !profil || profil.role !== "admin") {
        alert("Accès réservé à l'administration.");
        await supabaseClient.auth.signOut();
        window.location.href = "login.html";
        return;
    }

    // Déconnexion
    if (logoutButton) {
        logoutButton.addEventListener("click", async () => {
            const confirmation = confirm(
                "Voulez-vous vraiment vous déconnecter ?"
            );

            if (!confirmation) return;

            await supabaseClient.auth.signOut();
            window.location.href = "login.html";
        });
    }

    // Initialisation des statistiques
    document.getElementById("totalPartners").textContent = "0";
    document.getElementById("activePartners").textContent = "0";
    document.getElementById("totalSuppliers").textContent = "0";
    document.getElementById("activeAgreements").textContent = "0";

    // Préparation du formulaire partenaire
    const partnerForm = document.getElementById("partnerForm");

    if (partnerForm) {
        partnerForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const name =
                document.getElementById("partnerName").value.trim();

            const contact =
                document.getElementById("partnerContact").value.trim();

            const phone =
                document.getElementById("partnerPhone").value.trim();

            if (!name || !contact || !phone) {
                alert(
                    "Veuillez renseigner le nom du partenaire, " +
                    "le contact et le téléphone."
                );
                return;
            }

            alert(
                "Fiche partenaire préparée avec succès. " +
                "L'enregistrement réel sera activé après " +
                "la configuration de Supabase."
            );

            partnerForm.reset();
        });
    }

    console.log("Module Partenaires prêt.");
});
