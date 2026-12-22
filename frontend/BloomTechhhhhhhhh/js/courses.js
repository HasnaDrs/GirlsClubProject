// Courses page logic. Loaded after js/main.js (which defines API_BASE).
// Courses are "resources" in the API: GET/POST /api/resources, PUT/DELETE /api/resources/:id
(() => {
  const base = (typeof API_BASE !== "undefined" ? API_BASE : "http://localhost:3000").replace(/\/+$/, "");
  const listEl = document.getElementById("resources-list");
  if (!listEl) return;

  const modal = document.getElementById("course-modal");
  const modalTitle = document.getElementById("course-modal-title");
  const openBtn = document.getElementById("open-course-modal");
  const closeBtn = document.getElementById("close-course-modal");
  const form = document.getElementById("resource-form");
  const submitBtn = form.querySelector('button[type="submit"]');
  const field = (name) => form.elements[name];

  let currentUser = null;
  let editingId = null;
  let lastFocus = null;

  // Messages shown to the user, picked by HTTP status. Backend text is never displayed.
  const ERRORS = {
    0: "Can't reach the server. Please try again.",
    400: "Some details are missing or invalid. Please check them and try again.",
    403: "You can only change courses that you added.",
    404: "We couldn't find that course. Try refreshing the page."
  };
  function errorText(status, fallback) {
    if (status >= 500) return "Something went wrong on our side. Please try again later.";
    return ERRORS[status] || fallback || "Something went wrong. Please try again.";
  }

  // Only http(s) links are ever used as a link target (blocks javascript: and similar)
  function safeUrl(value) {
    try {
      const u = new URL(String(value).trim());
      return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
    } catch {
      return null;
    }
  }

  // Create toast element dynamically
  const toastEl = document.createElement("div");
  toastEl.className = "course-toast";
  toastEl.setAttribute("role", "status");
  toastEl.setAttribute("aria-live", "polite");
  document.body.appendChild(toastEl);

  function showToast(message, isError = false) {
    toastEl.textContent = message;
    toastEl.className = isError ? "course-toast show err" : "course-toast show";
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastEl.className = "course-toast";
    }, 2800);
  }

  function showFormError(message) {
    let msgEl = form.querySelector(".form-message");
    if (!msgEl) {
      msgEl = document.createElement("p");
      msgEl.setAttribute("role", "alert");
      form.insertBefore(msgEl, submitBtn); // right above the submit button
    }
    if (!message) {
      msgEl.className = "form-message";
      msgEl.textContent = "";
      return;
    }
    msgEl.textContent = message;
    msgEl.className = "form-message error";
  }

  function handleUnauthorized() {
    localStorage.removeItem("token");
    showToast("Your session expired. Please log in again.", true);
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1200);
  }

  // 401 is always a missing/bad token. 403 is a bad token on GET/POST, but on PUT/DELETE it can also
  // mean "not your resource", so there the backend message is only used to spot a token problem.
  function isAuthError(err) {
    if (err.status === 401) return true;
    if (err.status !== 403) return false;
    if (err.method !== "PUT" && err.method !== "DELETE") return true;
    return /token|expire/i.test(err.backendMessage || "");
  }

  async function api(path, { method = "GET", body = null, auth = false } = {}) {
    const headers = {};
    if (body) headers["Content-Type"] = "application/json";
    if (auth) {
      const token = localStorage.getItem("token");
      if (token) headers.Authorization = `Bearer ${token}`;
    }

    let res;
    try {
      res = await fetch(`${base}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch {
      const err = new Error("network");
      err.status = 0;
      err.method = method;
      throw err;
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const err = new Error("request failed");
      err.status = res.status;
      err.method = method;
      err.backendMessage = data && data.message; // only used to spot a bad token, never displayed
      throw err;
    }
    return data;
  }

  async function loadCurrentUser() {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      currentUser = await api("/api/users/me", { auth: true });
    } catch (err) {
      if (isAuthError(err)) {
        localStorage.removeItem("token");
        currentUser = null;
      }
    }
  }

  function openModal(item = null) {
    if (!localStorage.getItem("token")) {
      showToast("Please log in first to share or edit courses.", true);
      setTimeout(() => {
        window.location.href = "login.html";
      }, 900);
      return;
    }

    lastFocus = document.activeElement;
    showFormError("");
    editingId = item ? item.id : null;
    modalTitle.textContent = item ? "Edit course" : "Add a course";
    submitBtn.textContent = item ? "save changes" : "add course";

    field("title").value = item ? item.title : "";
    field("resource_url").value = item ? item.resource_url : "";
    field("description").value = item ? item.description : "";
    field("category").value = item ? item.category : "";

    modal.hidden = false;
    field("title").focus();
  }

  function closeModal() {
    modal.hidden = true;
    editingId = null;
    showFormError("");
    form.reset();
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    lastFocus = null;
  }

  function createCourseCard(item) {
    const card = document.createElement("article");
    card.className = "course-card";

    const top = document.createElement("div");
    top.className = "course-card-top";

    const badge = document.createElement("span");
    badge.className = "course-category";
    badge.textContent = item.category;

    const title = document.createElement("h3");
    title.textContent = item.title;

    const desc = document.createElement("p");
    desc.className = "course-desc";
    desc.textContent = item.description;

    top.append(badge, title, desc);

    const actions = document.createElement("div");
    actions.className = "course-actions";

    const href = safeUrl(item.resource_url);
    if (href) {
      const openLink = document.createElement("a");
      openLink.className = "course-btn course-btn-open";
      openLink.href = href;
      openLink.target = "_blank";
      openLink.rel = "noopener noreferrer";
      openLink.textContent = "Open";
      actions.appendChild(openLink);
    }

    if (currentUser && item.user_id === currentUser.id) {
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "course-btn course-btn-edit";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => openModal(item));

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "course-btn course-btn-delete";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", async () => {
        if (!localStorage.getItem("token")) return handleUnauthorized();
        if (!window.confirm("Delete this course?")) return;
        deleteBtn.disabled = true;
        try {
          await api(`/api/resources/${item.id}`, { method: "DELETE", auth: true });
          showToast("Course deleted.");
          await loadResources();
        } catch (err) {
          if (isAuthError(err)) return handleUnauthorized();
          showToast(errorText(err.status, "Could not delete the course."), true);
          deleteBtn.disabled = false;
        }
      });

      actions.append(editBtn, deleteBtn);
    }

    card.append(top, actions);
    return card;
  }

  async function loadResources() {
    listEl.innerHTML = '<p class="course-state">Loading courses...</p>';
    try {
      const resources = await api("/api/resources");
      if (!Array.isArray(resources)) throw new Error("unexpected response");
      listEl.innerHTML = "";

      if (!resources.length) {
        listEl.innerHTML = '<p class="course-state">No courses shared yet. Click + to add the first one!</p>';
        return;
      }

      resources.forEach((item) => {
        listEl.appendChild(createCourseCard(item));
      });
    } catch (err) {
      listEl.innerHTML = '<p class="course-state">Could not load courses. Please try again later.</p>';
    }
  }

  openBtn.addEventListener("click", () => openModal(null));
  closeBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!localStorage.getItem("token")) return handleUnauthorized();

    const payload = {
      title: field("title").value.trim(),
      resource_url: field("resource_url").value.trim(),
      description: field("description").value.trim(),
      category: field("category").value.trim(),
    };

    if (!payload.title || !payload.resource_url || !payload.description || !payload.category) {
      showFormError("Please fill in all fields.");
      return;
    }
    if (!safeUrl(payload.resource_url)) {
      showFormError("Please enter a valid link that starts with http:// or https://");
      return;
    }

    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Saving...";
    showFormError("");

    try {
      if (editingId) {
        await api(`/api/resources/${editingId}`, {
          method: "PUT",
          body: payload,
          auth: true,
        });
        showToast("Course updated!");
      } else {
        await api("/api/resources", {
          method: "POST",
          body: payload,
          auth: true,
        });
        showToast("Course added!");
      }
      closeModal();
      await loadResources();
    } catch (err) {
      if (isAuthError(err)) return handleUnauthorized();
      showFormError(errorText(err.status, "Could not save the course."));
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });

  // Load current user first so Edit/Delete buttons know ownership, then load resources
  loadCurrentUser().then(loadResources);
})();
