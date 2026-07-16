/**
 * Settings Form — validation, accessibility, and theme preview.
 */

const form = document.getElementById("settings-form");
const saveBtn = document.getElementById("save-btn");
const formStatus = document.getElementById("form-status");

const fields = {
  name: {
    input: document.getElementById("name"),
    errorEl: document.getElementById("name-error"),
    validate(value) {
      if (!value.trim()) {
        return "Name is required.";
      }
      return "";
    },
  },
  email: {
    input: document.getElementById("email"),
    errorEl: document.getElementById("email-error"),
    validate(value) {
      const trimmed = value.trim();
      if (!trimmed) {
        return "Email is required.";
      }
      // Practical email format check (not exhaustive RFC validation)
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(trimmed)) {
        return "Enter a valid email address (e.g. name@example.com).";
      }
      return "";
    },
  },
  theme: {
    input: document.getElementById("theme"),
    errorEl: document.getElementById("theme-error"),
    validate(value) {
      if (value !== "light" && value !== "dark") {
        return "Please select Light or Dark.";
      }
      return "";
    },
  },
};

/** Track whether the user has interacted with each field (for blur validation). */
const touched = { name: false, email: false, theme: false };

/**
 * Validate a single field and update its error UI.
 * @returns {boolean} true if the field is valid
 */
function validateField(key, { showError = true } = {}) {
  const { input, errorEl, validate } = fields[key];
  const message = validate(input.value);
  const isValid = message === "";

  input.setAttribute("aria-invalid", String(!isValid));

  if (showError && (touched[key] || form.dataset.submitted === "true")) {
    errorEl.textContent = message;
    input.classList.toggle("is-invalid", !isValid);
  } else if (isValid) {
    errorEl.textContent = "";
    input.classList.remove("is-invalid");
  }

  return isValid;
}

/** Validate all fields; optionally show every error at once. */
function validateAll({ showErrors = true } = {}) {
  return Object.keys(fields).every((key) =>
    validateField(key, { showError: showErrors })
  );
}

/** Enable Save only when every field passes validation. */
function updateSaveButton() {
  const allValid = Object.keys(fields).every((key) => {
    const { input, validate } = fields[key];
    return validate(input.value) === "";
  });
  saveBtn.disabled = !allValid;
}

/** Apply the selected theme to the page for live preview. */
function applyThemePreview(theme) {
  if (theme === "light" || theme === "dark") {
    document.documentElement.setAttribute("data-theme", theme);
  }
}

/** Clear the success/status banner. */
function clearFormStatus() {
  formStatus.textContent = "";
}

// ── Event listeners ────────────────────────────────────────────

Object.keys(fields).forEach((key) => {
  const { input } = fields[key];
  const eventType = input.tagName === "SELECT" ? "change" : "input";

  input.addEventListener(eventType, () => {
    clearFormStatus();
    validateField(key, { showError: touched[key] });
    updateSaveButton();

    if (key === "theme") {
      applyThemePreview(input.value);
    }
  });

  input.addEventListener("blur", () => {
    touched[key] = true;
    validateField(key, { showError: true });
    updateSaveButton();
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  form.dataset.submitted = "true";

  // Mark all fields touched so errors display on submit attempt
  Object.keys(touched).forEach((key) => {
    touched[key] = true;
  });

  const isValid = validateAll({ showErrors: true });
  updateSaveButton();

  if (!isValid) {
    // Move focus to the first invalid field for keyboard users
    const firstInvalid = Object.keys(fields).find(
      (key) => !validateField(key, { showError: true })
    );
    if (firstInvalid) {
      fields[firstInvalid].input.focus();
    }
    return;
  }

  const name = fields.name.input.value.trim();
  const email = fields.email.input.value.trim();
  const theme = fields.theme.input.value;

  applyThemePreview(theme);

  formStatus.textContent = `Settings saved successfully. Welcome, ${name}!`;
  form.dataset.submitted = "false";

  // Reset touched state so a fresh edit cycle starts cleanly
  Object.keys(touched).forEach((key) => {
    touched[key] = false;
  });
});

// Initial state: Save disabled, no errors shown
updateSaveButton();
