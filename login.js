const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const loginMessage = document.getElementById("loginMessage");
const togglePassword = document.getElementById("togglePassword");

// Show / hide password
 togglePassword.addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";
  togglePassword.textContent = isPassword ? "Hide" : "Show";
  togglePassword.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
});

// Frontend validation only. Real authentication will be added with the backend.
loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  emailError.textContent = "";
  passwordError.textContent = "";
  loginMessage.classList.add("hidden");
  emailInput.classList.remove("invalid");
  passwordInput.classList.remove("invalid");

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  let valid = true;

  if (!emailPattern.test(email)) {
    emailError.textContent = "Please enter a valid email address.";
    emailInput.classList.add("invalid");
    valid = false;
  }

  if (password.length === 0) {
    passwordError.textContent = "Please enter your password.";
    passwordInput.classList.add("invalid");
    valid = false;
  }

  if (!valid) return;

  loginMessage.textContent = "The login form is ready. Authentication will be connected to the backend in the next step.";
  loginMessage.className = "mb-4 rounded-xl bg-violet-50 px-3 py-2.5 text-sm text-violet-700";
});
