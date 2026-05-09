const body = document.body;
const themeToggle = document.querySelector("#themeToggle");
const menuToggle = document.querySelector("#menuToggle");
const newsletterForm = document.querySelector("#newsletterForm");
const formStatus = document.querySelector("#formStatus");
const demoButton = document.querySelector("#demoButton");
const voiceButton = document.querySelector("#voiceButton");
const voiceResponse = document.querySelector("#voiceResponse");
const authModal = document.querySelector("#authModal");
const authClose = document.querySelector("#authClose");
const authOpenButtons = document.querySelectorAll("[data-auth-open]");
const authTabs = document.querySelectorAll("[data-auth-tab]");
const authPanels = document.querySelectorAll("[data-auth-panel]");
const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");
const logoutButton = document.querySelector("#logoutButton");
const authStorageKey = "vertex-users";
const sessionStorageKey = "vertex-current-user";

function setTheme(theme) {
  const nextTheme = theme === "light" ? "light" : "dark";
  body.dataset.theme = nextTheme;
  localStorage.setItem("vertex-theme", nextTheme);
  themeToggle?.setAttribute(
    "aria-label",
    nextTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"
  );
}

function showToast(message) {
  const oldToast = document.querySelector(".toast");
  oldToast?.remove();

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  body.append(toast);

  window.setTimeout(() => toast.remove(), 3200);
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(authStorageKey)) || [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(authStorageKey, JSON.stringify(users));
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(sessionStorageKey));
  } catch {
    return null;
  }
}

function setCurrentUser(user) {
  localStorage.setItem(
    sessionStorageKey,
    JSON.stringify({
      email: user.email,
      name: user.name,
      signedInAt: new Date().toISOString()
    })
  );
  updateAuthButtons();
}

function logoutUser() {
  localStorage.removeItem(sessionStorageKey);
  updateAuthButtons();
  showToast("You have been logged out.");
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function updateAuthButtons() {
  const currentUser = getCurrentUser();

  authOpenButtons.forEach((button) => {
    if (currentUser) {
      button.textContent = `Hi, ${currentUser.name}`;
      return;
    }

    button.textContent = button.classList.contains("pill-button")
      ? "Get Started"
      : "Get Started Free";
  });

  if (logoutButton) {
    logoutButton.hidden = !currentUser;
  }
}

function setAuthStatus(id, message, isError = false) {
  const status = document.querySelector(id);
  if (!status) return;

  status.textContent = message;
  status.classList.toggle("error", isError);
}

function initNavigation() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      if (link.hasAttribute("data-auth-open")) return;

      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;

      const target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      body.classList.remove("menu-open");
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function initReveal() {
  const items = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((item) => observer.observe(item));
}

function openAuthModal(tab = "login") {
  switchAuthTab(tab);
  authModal?.classList.add("active");
  authModal?.setAttribute("aria-hidden", "false");
  body.classList.add("modal-open");
  body.classList.remove("menu-open");
  window.setTimeout(() => {
    authModal?.querySelector("input")?.focus();
  }, 80);
}

function closeAuthModal() {
  authModal?.classList.remove("active");
  authModal?.setAttribute("aria-hidden", "true");
  body.classList.remove("modal-open");
  setAuthStatus("#loginStatus", "");
  setAuthStatus("#registerStatus", "");
}

function switchAuthTab(tab) {
  authTabs.forEach((button) => {
    button.classList.toggle("active", button.dataset.authTab === tab);
  });

  authPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.authPanel === tab);
  });
}

function updateFloatingLabels() {
  document.querySelectorAll(".auth-form label, .password-field").forEach((item) => {
    const input = item.querySelector("input");
    item.classList.toggle("has-value", Boolean(input?.value));
  });
}

themeToggle?.addEventListener("click", () => {
  setTheme(body.dataset.theme === "dark" ? "light" : "dark");
});

menuToggle?.addEventListener("click", () => {
  body.classList.toggle("menu-open");
});

logoutButton?.addEventListener("click", logoutUser);

demoButton?.addEventListener("click", () => {
  document.querySelector("#voice")?.scrollIntoView({ behavior: "smooth" });
  showToast("Demo opened: voice verification preview is ready.");
});

voiceButton?.addEventListener("click", () => {
  voiceResponse.textContent =
    '"Voice check complete. This content scores 91/100 with strong source credibility, low bias risk, and current evidence."';
  showToast("Voice verification simulated successfully.");
});

authOpenButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    openAuthModal("login");
  });
});

authClose?.addEventListener("click", closeAuthModal);

authModal?.addEventListener("click", (event) => {
  if (event.target === authModal) {
    closeAuthModal();
  }
});

authTabs.forEach((button) => {
  button.addEventListener("click", () => {
    switchAuthTab(button.dataset.authTab);
    updateFloatingLabels();
  });
});

document.querySelectorAll(".password-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.querySelector(`#${button.dataset.passwordToggle}`);
    if (!input) return;

    const shouldShow = input.type === "password";
    input.type = shouldShow ? "text" : "password";
    button.setAttribute("aria-label", shouldShow ? "Hide password" : "Show password");
  });
});

document.querySelectorAll(".auth-form input").forEach((input) => {
  input.addEventListener("input", updateFloatingLabels);
  input.addEventListener("blur", updateFloatingLabels);
});

loginForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(loginForm);
  const email = normalizeEmail(formData.get("email"));
  const password = String(formData.get("password") || "");
  const user = getUsers().find((account) => account.email === email);

  if (!user || user.password !== password) {
    setAuthStatus("#loginStatus", "Invalid email or password.", true);
    return;
  }

  setCurrentUser(user);
  setAuthStatus("#loginStatus", `Login successful. Welcome back, ${user.name}.`);
  showToast(`Welcome back, ${user.name}.`);
  loginForm.reset();
  updateFloatingLabels();
  window.setTimeout(closeAuthModal, 800);
});

registerForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(registerForm);
  const name = String(formData.get("name") || "").trim();
  const email = normalizeEmail(formData.get("email"));
  const password = String(formData.get("password") || "");
  const users = getUsers();

  if (password.length < 6) {
    setAuthStatus("#registerStatus", "Password must be at least 6 characters.", true);
    return;
  }

  if (users.some((account) => account.email === email)) {
    setAuthStatus("#registerStatus", "An account already exists with this email.", true);
    return;
  }

  const user = { name, email, password };
  users.push(user);
  saveUsers(users);
  setCurrentUser(user);

  setAuthStatus("#registerStatus", "Account created. You are now logged in.");
  showToast("Your VerTex account is ready.");
  registerForm.reset();
  updateFloatingLabels();
  window.setTimeout(closeAuthModal, 900);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && authModal?.classList.contains("active")) {
    closeAuthModal();
  }
});

newsletterForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = new FormData(newsletterForm).get("email");

  formStatus.textContent = `Thanks. Product updates will be sent to ${email}.`;
  newsletterForm.reset();
});

setTheme(localStorage.getItem("vertex-theme") || "dark");
initNavigation();
initReveal();
updateFloatingLabels();
updateAuthButtons();
