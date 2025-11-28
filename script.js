const yearEl = document.getElementById("year");
const themeToggle = document.getElementById("themeToggle");
const tonightList = document.getElementById("tonightList");
const eventsList = document.getElementById("eventsList");
const joinBtn = document.getElementById("joinBtn");
const apiStatus = document.getElementById("apiStatus");
const membersOnline = document.getElementById("membersOnline");
const queuedMatches = document.getElementById("queuedMatches");
const clipsUploaded = document.getElementById("clipsUploaded");
const newsList = document.getElementById("newsList");
const refreshNews = document.getElementById("refreshNews");
const signupForm = document.getElementById("signupForm");
const formMessage = document.getElementById("formMessage");
const savedProfile = document.getElementById("savedProfile");
const savedName = document.getElementById("savedName");
const clearProfileBtn = document.getElementById("clearProfile");
const cookieBanner = document.getElementById("cookieBanner");
const acceptCookies = document.getElementById("acceptCookies");
const declineCookies = document.getElementById("declineCookies");
const toast = document.getElementById("toast");

yearEl.textContent = new Date().getFullYear();

const tonightHighlights = [
    "21:00 – Valorant ranked 5-stack (Gold–Plat)",
    "22:30 – Fortnite creative customs",
    "00:00 – Minecraft building chill stream",
];

const defaultEvents = [
    { name: "Monthly NeoCup Tournament", date: "Dec 5" },
    { name: "Community Build Night (Minecraft)", date: "Dec 10" },
    { name: "Streamer Spotlight Showcase", date: "Dec 18" },
];

const renderList = (target, items, formatter) => {
    target.innerHTML = "";
    items.forEach((item) => {
        const li = document.createElement("li");
        li.innerHTML = formatter(item);
        target.appendChild(li);
    });
};

renderList(
    tonightList,
    tonightHighlights,
    (item) => `<span>${item}</span>`
);

renderList(
    eventsList,
    defaultEvents,
    (event) => `<strong>${event.date}</strong> – ${event.name}`
);

const showToast = (message, tone = "success") => {
    toast.textContent = message;
    toast.style.background =
        tone === "error" ? "rgba(248, 113, 113, 0.95)" : "rgba(34, 197, 94, 0.95)";
    toast.classList.add("visible");
    setTimeout(() => toast.classList.remove("visible"), 3200);
};

const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(";").shift();
    return null;
};

const setCookie = (name, value, days = 365) => {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${value}; expires=${expires}; path=/`;
};

const hasConsent = () => getCookie("neoarcadeConsent") === "accepted";

const persistTheme = (mode) => {
    localStorage.setItem("neoarcadeTheme", mode);
    if (hasConsent()) {
        setCookie("neoarcadeTheme", mode);
    }
};

const applyTheme = (mode) => {
    document.body.classList.toggle("light", mode === "light");
    themeToggle.textContent = mode === "light" ? "Light" : "Dark";
};

const loadTheme = () => {
    const stored =
        getCookie("neoarcadeTheme") || localStorage.getItem("neoarcadeTheme");
    if (stored) {
        applyTheme(stored);
    }
};

themeToggle.addEventListener("click", () => {
    const nextMode = document.body.classList.contains("light") ? "dark" : "light";
    applyTheme(nextMode);
    persistTheme(nextMode);
});

loadTheme();

const handleCookieConsent = (decision) => {
    setCookie("neoarcadeConsent", decision, 365);
    cookieBanner.classList.add("hidden");
    if (decision === "accepted") {
        const currentTheme = document.body.classList.contains("light")
            ? "light"
            : "dark";
        persistTheme(currentTheme);
        showToast("Cookies enabled. Preferences saved.");
    } else {
        showToast("Cookies declined. Preferences limited.", "error");
    }
};

if (!getCookie("neoarcadeConsent")) {
    cookieBanner.classList.remove("hidden");
}

acceptCookies.addEventListener("click", () => handleCookieConsent("accepted"));
declineCookies.addEventListener("click", () => handleCookieConsent("declined"));

joinBtn.addEventListener("click", () => {
    showToast("Discord invite would open in production.");
});

const fetchCommunityPulse = async () => {
    apiStatus.textContent = "Syncing data…";
    try {
        const response = await fetch(
            "https://api.instantwebtools.net/v1/passenger?page=0&size=5"
        );
        if (!response.ok) throw new Error("Network issue");
        const payload = await response.json();
        const total = payload.totalPassengers || 1950;
        membersOnline.textContent = ((total % 900) + 350).toLocaleString();
        queuedMatches.textContent = (payload.totalPages * 3 + 18).toString();
        clipsUploaded.textContent = (payload.data.length * 12 + 48).toString();
        apiStatus.textContent = "Live data synced";
    } catch (error) {
        apiStatus.textContent = "Offline mode · using cached intel";
        membersOnline.textContent = "1,240";
        queuedMatches.textContent = "58";
        clipsUploaded.textContent = "132";
    }
};

const renderNewsCards = (items) => {
    newsList.innerHTML = "";
    items.forEach((item) => {
        const card = document.createElement("article");
        card.className = "news-card";
        const published = new Intl.DateTimeFormat("en", {
            month: "short",
            day: "numeric",
        }).format(new Date());
        card.innerHTML = `
            <h3>${item.title}</h3>
            <time>${published}</time>
            <p>${item.body}</p>
        `;
        newsList.appendChild(card);
    });
};

const fetchNewsFeed = async () => {
    newsList.innerHTML = `<p class="muted">Fetching intel…</p>`;
    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/posts?_limit=3"
        );
        if (!response.ok) throw new Error("Intel feed unavailable");
        const data = await response.json();
        renderNewsCards(data);
    } catch (error) {
        newsList.innerHTML = `<p class="muted">Unable to reach intel feed. Try again later.</p>`;
    }
};

refreshNews.addEventListener("click", fetchNewsFeed);

const profileStoreKey = "neoarcadeProfile";

const saveProfileLocally = (profile) => {
    localStorage.setItem(profileStoreKey, JSON.stringify(profile));
    if (hasConsent()) {
        setCookie("neoarcadeUser", encodeURIComponent(profile.gamerTag), 365);
    }
};

const loadProfile = () => {
    const saved = localStorage.getItem(profileStoreKey);
    if (!saved) return;
    const profile = JSON.parse(saved);
    savedProfile.classList.remove("hidden");
    savedName.textContent = profile.gamerTag;
};

clearProfileBtn.addEventListener("click", () => {
    localStorage.removeItem(profileStoreKey);
    setCookie("neoarcadeUser", "", -1);
    savedProfile.classList.add("hidden");
    showToast("Profile cleared. You can register again.");
});

signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const gamerTag = document.getElementById("gamerTag").value.trim();
    const favoriteGame = document.getElementById("favoriteGame").value.trim();
    const email = document.getElementById("email").value.trim();

    if (!gamerTag) {
        formMessage.textContent = "Please enter your gamer tag.";
        formMessage.style.color = "#f97373";
        return;
    }

    const payload = {
        gamerTag,
        favoriteGame,
        email,
        timestamp: new Date().toISOString(),
    };

    formMessage.textContent = "Syncing with command center…";
    formMessage.style.color = "inherit";

    try {
        const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error("Unable to reach signup API");
        }

        saveProfileLocally(payload);
        loadProfile();
        signupForm.reset();
        formMessage.textContent = `Welcome to NeoArcade, ${gamerTag}! Check your email soon.`;
        formMessage.style.color = "#4ade80";
        showToast("Profile synced with the hub.");
    } catch (error) {
        formMessage.textContent = "Could not save your profile. Try again shortly.";
        formMessage.style.color = "#f97373";
        showToast("Signup API unreachable.", "error");
    }
});

fetchCommunityPulse();
fetchNewsFeed();
loadProfile();

