const STORAGE_KEY = "settings-form-data";

const defaultSettings = {
  displayName: "",
  email: "",
  theme: "system",
  language: "en",
  notifications: false,
};

const form = document.getElementById("settings-form");
const status = document.getElementById("status");
const resetBtn = document.getElementById("reset-btn");

function loadSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : { ...defaultSettings };
  } catch {
    return { ...defaultSettings };
  }
}

function applySettings(settings) {
  form.displayName.value = settings.displayName;
  form.email.value = settings.email;
  form.theme.value = settings.theme;
  form.language.value = settings.language;
  form.notifications.checked = settings.notifications;
}

function readForm() {
  return {
    displayName: form.displayName.value.trim(),
    email: form.email.value.trim(),
    theme: form.theme.value,
    language: form.language.value,
    notifications: form.notifications.checked,
  };
}

function showStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("is-error", isError);
}

function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

applySettings(loadSettings());

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    showStatus("Please fill in all required fields.", true);
    return;
  }

  const settings = readForm();
  saveSettings(settings);
  showStatus("Settings saved.");
});

resetBtn.addEventListener("click", () => {
  applySettings(defaultSettings);
  localStorage.removeItem(STORAGE_KEY);
  showStatus("Settings reset to defaults.");
});
