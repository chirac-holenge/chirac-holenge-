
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

    // Préparation des statistiques
    document.getElementById("totalNotifications").textContent = "0";
    document.getElementById("unreadNotifications").textContent = "0";
    document.getElementById("sentNotifications").textContent = "0";
    document.getElementById("importantNotifications").textContent = "0";

    // Préparation du formulaire
    const notificationForm =
        document.getElementById("notificationForm");

    if (notificationForm) {
        notificationForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const title =
                document.getElementById("notificationTitle").value.trim();

            const message =
                document.getElementById("notificationMessage").value.trim();

            if (!title || !message) {
                alert("Veuillez remplir le titre et le message.");
                return;
            }

            alert(
                "Notification préparée. " +
                "L'envoi sera activé après la configuration " +
                "des tables et des autorisations Supabase."
            );

            notificationForm.reset();
        });
    }

    console.log("Module Notifications prêt.");
});
