// Loaded on every page: API base URL, background particles, login and signup forms.
// To test from another device, replace localhost with the backend computer's address.
const API_BASE = "http://localhost:3000";
const MIN_AGE = 17;

// Messages shown to the user, picked by HTTP status. Backend text is never displayed.
const LOGIN_ERRORS = {
  400: "Please enter your email and password.",
  401: "Invalid email or password."
};
const REGISTER_ERRORS = {
  400: "Some required fields are missing or invalid. Please check them and try again.",
  401: "The club key is not valid. Please go back to the previous page and check it.",
  409: "This email is already registered. Try logging in instead."
};

function errorText(status, messages) {
  if (status === 0) return "Unable to connect to the server. Please try again.";
  if (status >= 500) return "Something went wrong on our side. Please try again later.";
  return messages[status] || "Something went wrong. Please try again.";
}

async function postJson(path, body) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, status: 0, data: null };
  }
  let data = null;
  try { data = await res.json(); } catch {}
  return { ok: res.ok, status: res.status, data };
}

// Floating butterflies and sparkles in the background
function initWhimsicalBackground() {
  const layer = document.createElement("div");
  layer.className = "magic-layer";
  document.body.prepend(layer);

  const butterflySVG = `
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 10.5c-1.8-3.8-6.5-6.2-9-3.8-2.2 2.1-.6 6.2 2.6 7.3-2.4 1.4-3 4.6-1 6.2 2.2 1.7 5.7-.4 7.4-4.2 1.7 3.8 5.2 5.9 7.4 4.2 2-1.6 1.4-4.8-1-6.2 3.2-1.1 4.8-5.2 2.6-7.3-2.5-2.4-7.2 0-9 3.8z"/>
    </svg>
  `;

  for (let i = 0; i < 25; i++) {
    const el = document.createElement("div");
    const isButterfly = i % 4 === 0;
    el.className = `magic-particle ${isButterfly ? "magic-butterfly" : "magic-sparkle"}`;

    if (isButterfly) {
      el.innerHTML = butterflySVG;
      el.style.color = i % 8 === 0 ? "#f6c2ce" : "#9db4ff";
    }

    el.style.left = `${Math.random() * 100}%`;
    el.style.animationDuration = `${8 + Math.random() * 10}s`;
    el.style.animationDelay = `${-Math.random() * 14}s`;
    layer.appendChild(el);
  }
}

function showMessage(container, text, type = "error") {
  let msgEl = container.querySelector(".form-message");
  if (!msgEl) {
    msgEl = document.createElement("p");
    msgEl.setAttribute("role", "alert");
    container.prepend(msgEl);
  }
  msgEl.textContent = text;
  msgEl.className = `form-message ${type}`;
  if (msgEl.scrollIntoView) msgEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Checks that the date really exists and returns the age in full years
function calculateValidAge(day, month, year) {
  const d = parseInt(day, 10);
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);

  if (isNaN(d) || isNaN(m) || isNaN(y)) return null;

  const dob = new Date(y, m - 1, d);
  if (dob.getFullYear() !== y || dob.getMonth() !== m - 1 || dob.getDate() !== d) {
    return null;
  }

  const today = new Date();
  let age = today.getFullYear() - y;
  const hadBirthday =
    today.getMonth() > m - 1 ||
    (today.getMonth() === m - 1 && today.getDate() >= d);

  return hadBirthday ? age : age - 1;
}

document.addEventListener("DOMContentLoaded", () => {
  initWhimsicalBackground();

  // The latest allowed birth year follows the current year (it was hard-coded to 2009 and would go stale)
  const yearInput = document.getElementById("birth-year");
  if (yearInput) yearInput.max = String(new Date().getFullYear() - MIN_AGE);

  // ===== Login (login.html) =====
  const loginForm = document.querySelector(".login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = loginForm.querySelector('input[name="email"]').value.trim();
      const password = loginForm.querySelector('input[name="password"]').value;
      const submitBtn = loginForm.querySelector('button[type="submit"]');

      submitBtn.disabled = true;
      submitBtn.textContent = "Please wait...";

      const { ok, status, data } = await postJson("/api/auth/login", { email, password });

      if (!ok || !data || !data.token) {
        showMessage(loginForm, errorText(status, LOGIN_ERRORS));
        submitBtn.disabled = false;
        submitBtn.textContent = "continue";
        return;
      }

      try {
        localStorage.setItem("token", data.token);
      } catch {
        showMessage(loginForm, "Your browser blocked saving your login. Please allow site storage and try again.");
        submitBtn.disabled = false;
        submitBtn.textContent = "continue";
        return;
      }
      window.location.href = "home.html";
    });
  }

  // ===== Signup step 1 (signup.html) =====
  // The API takes everything in one request, so step 1 only keeps the values for step 2.
  const signupForm = document.querySelector(".signup-form");
  if (signupForm) {
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();

      try {
        sessionStorage.setItem("signup_email", signupForm.querySelector('input[name="email"]').value.trim());
        sessionStorage.setItem("signup_password", signupForm.querySelector('input[name="password"]').value);
        sessionStorage.setItem("signup_club_key", signupForm.querySelector('input[name="club_access_key"]').value.trim());
      } catch {
        showMessage(signupForm, "Your browser blocked saving the form. Please allow site storage and try again.");
        return;
      }

      window.location.href = "signup-details.html";
    });
  }

  // ===== Signup step 2 (signup-details.html) =====
  const detailsForm = document.getElementById("details-form");
  if (detailsForm) {
    detailsForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = sessionStorage.getItem("signup_email");
      const password = sessionStorage.getItem("signup_password");
      const club_access_key = sessionStorage.getItem("signup_club_key");

      if (!email || !password || !club_access_key) {
        showMessage(detailsForm, "Missing signup info. Please start from the Sign Up page.");
        return;
      }

      const age = calculateValidAge(
        document.getElementById("birth-day").value,
        document.getElementById("birth-month").value,
        document.getElementById("birth-year").value
      );

      if (age === null) {
        showMessage(detailsForm, "Please enter a valid calendar date of birth.");
        return;
      }
      if (age < MIN_AGE) {
        showMessage(detailsForm, `You must be at least ${MIN_AGE} years old to join.`);
        return;
      }

      const selectedInterest = detailsForm.querySelector('input[name="interest"]:checked');
      if (!selectedInterest) {
        showMessage(detailsForm, "Please select your tech interest.");
        return;
      }

      const submitBtn = detailsForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = "Please wait...";

      const { ok, status } = await postJson("/api/auth/register", {
        club_access_key,
        email,
        password,
        first_name: detailsForm.querySelector('input[name="first_name"]').value.trim(),
        last_name: detailsForm.querySelector('input[name="last_name"]').value.trim(),
        age,
        phone: detailsForm.querySelector('input[name="phone"]').value.trim(),
        major: detailsForm.querySelector('input[name="major"]').value.trim(),
        interest: selectedInterest.value,
      });

      if (!ok) {
        showMessage(detailsForm, errorText(status, REGISTER_ERRORS));
        submitBtn.disabled = false;
        submitBtn.textContent = "continue";
        return;
      }

      // Registration does not log the user in: clear the temporary data and go to login.
      sessionStorage.removeItem("signup_email");
      sessionStorage.removeItem("signup_password");
      sessionStorage.removeItem("signup_club_key");

      showMessage(detailsForm, "Account created! Redirecting to login...", "success");
      setTimeout(() => { window.location.href = "login.html"; }, 1200);
    });
  }
});
