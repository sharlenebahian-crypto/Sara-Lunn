const projectUrl = "https://yxtlcfcdvpuveivltgrf.supabase.co";
const publicKey = "sb_publishable_30oiS8XpTOSgWAMF6z5ydg_mccDn8g3";

const emailForm = document.querySelector("#emailForm");
const emailInput = document.querySelector("#accountEmail");
const passwordInput = document.querySelector("#accountPassword");
const emailSubmit = document.querySelector("#emailSubmit");
const switchMode = document.querySelector("#switchMode");
const signOut = document.querySelector("#signOut");
const statusLine = document.querySelector("#authStatus");
const providerButtons = document.querySelectorAll("[data-provider]");

let client;
let creatingAccount = false;
let busy = false;

// Return to this page after email confirmation or social login.
const returnUrl = window.location.origin + window.location.pathname;

function setBusy(value) {
    busy = value;
    emailSubmit.disabled = value || !client;
    switchMode.disabled = value;
    signOut.disabled = value;

    providerButtons.forEach(button => {
        button.disabled = value || !client;
    });
}

function showSession(session) {
    const signedIn = Boolean(session);

    emailForm.hidden = signedIn;
    document.querySelector("#socialOptions").hidden = signedIn;
    document.querySelector("#memberPanel").hidden = !signedIn;
    document.querySelector("#memberEmail").textContent =
        session?.user?.email || "";

    document.querySelector("#accountTitle").textContent = signedIn
        ? "Your account"
        : creatingAccount ? "Create an account" : "Studio login";

    if (signedIn) emailForm.reset();
}

switchMode.addEventListener("click", () => {
    creatingAccount = !creatingAccount;
    passwordInput.value = "";
    passwordInput.autocomplete = creatingAccount
        ? "new-password"
        : "current-password";

    emailSubmit.textContent = creatingAccount ? "Create account" : "Log in";
    switchMode.textContent = creatingAccount
        ? "Already registered? Log in"
        : "New here? Create an account";

    showSession(null);
    if (client) statusLine.textContent = "";
    emailInput.focus();
});

emailForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!client || busy) return;

    setBusy(true);
    statusLine.textContent = creatingAccount
        ? "Creating your account…"
        : "Logging in…";

    const credentials = {
        email: emailInput.value.trim(),
        password: passwordInput.value
    };

    try {
        let result;

        if (creatingAccount) {
            result = await client.auth.signUp({
                ...credentials,
                options: { emailRedirectTo: returnUrl }
            });
        } else {
            result = await client.auth.signInWithPassword(credentials);
        }

        if (result.error) throw result.error;

        passwordInput.value = "";
        statusLine.textContent = result.data.session
            ? "You’re signed in."
            : "Check your inbox for a confirmation link. If you already have an account, use Log in.";
    } catch (error) {
        statusLine.textContent = error.message || "Couldn’t connect. Please try again.";
    } finally {
        setBusy(false);
    }
});

providerButtons.forEach(button => {
    button.addEventListener("click", async () => {
        if (!client || busy) return;

        setBusy(true);
        statusLine.textContent = "Opening the sign-in page…";

        try {
            const { error } = await client.auth.signInWithOAuth({
                provider: button.dataset.provider,
                options: { redirectTo: returnUrl }
            });
            if (error) throw error;
        } catch (error) {
            statusLine.textContent = error.message || "Couldn’t open sign-in.";
            setBusy(false);
        }
    });
});

signOut.addEventListener("click", async () => {
    if (!client || busy) return;
    setBusy(true);

    try {
        const { error } = await client.auth.signOut({ scope: "local" });
        if (error) throw error;
        window.location.replace("login.html");
    } catch (error) {
        statusLine.textContent = error.message || "Couldn’t log out.";
    } finally {
        setBusy(false);
    }
});

if (location.protocol === "file:") {
    statusLine.textContent = "Open this page using Live Server to connect sign-in.";
} else if (projectUrl.startsWith("YOUR_") || publicKey.startsWith("YOUR_")) {
    statusLine.textContent = "Studio login is waiting for its Supabase connection.";
} else {
    try {
        client = window.supabase.createClient(projectUrl, publicKey);
        client.auth.onAuthStateChange((_event, session) => showSession(session));
        setBusy(false);
    } catch {
        statusLine.textContent = "Couldn’t start login. Check the project URL and connection.";
    }
}

// Re-enable the buttons if someone presses Back on a provider's page.
window.addEventListener("pageshow", event => {
    if (event.persisted) {
        setBusy(false);
        statusLine.textContent = "";
    }
});