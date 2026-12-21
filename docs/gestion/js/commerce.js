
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
    document.getElementById("totalProducts").textContent = "0";
    document.getElementById("totalSales").textContent = "0";
    document.getElementById("pendingOrders").textContent = "0";
    document.getElementById("totalCustomers").textContent = "0";

    // Préparation du formulaire produit
    const prepareProductButton =
        document.getElementById("prepareProductButton");

    if (prepareProductButton) {
        prepareProductButton.addEventListener("click", () => {

            const name =
                document.getElementById("productName").value.trim();

            const category =
                document.getElementById("productCategory").value.trim();

            const price =
                document.getElementById("productPrice").value;

            const stock =
                document.getElementById("productStock").value;

            if (!name || !category || price === "" || stock === "") {
                alert("Veuillez remplir tous les champs du produit.");
                return;
            }

            if (Number(price) < 0 || Number(stock) < 0) {
                alert("Le prix et le stock ne peuvent pas être négatifs.");
                return;
            }

            alert(
                "Produit préparé avec succès. " +
                "Son enregistrement réel sera activé après " +
                "la configuration de Supabase."
            );

            document.getElementById("productName").value = "";
            document.getElementById("productCategory").value = "";
            document.getElementById("productPrice").value = "";
            document.getElementById("productStock").value = "";
        });
    }

    console.log("Module Commerce prêt.");
});
