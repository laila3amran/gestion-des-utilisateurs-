// ============================================================
// USER MANAGEMENT DASHBOARD
// Features: display, search, add, update, delete, localStorage
// ============================================================

// 1. Select HTML elements
const usersTableBody = document.getElementById("usersTableBody");
const userCount = document.getElementById("userCount");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");

const userModal = document.getElementById("userModal");
const userForm = document.getElementById("userForm");
const modalTitle = document.getElementById("modalTitle");
const usernameInput = document.getElementById("usernameInput");
const emailInput = document.getElementById("emailInput");

const deleteModal = document.getElementById("deleteModal");
const deleteMessage = document.getElementById("deleteMessage");
const toast = document.getElementById("toast");

// 2. Application data
const STORAGE_KEY = "userflow_users_v1";

const starterUsers = [
  { id: 1, username: "Ahmed Alaoui", email: "ahmed@example.com" },
  { id: 2, username: "Sara Mansouri", email: "sara@example.com" },
  { id: 3, username: "Youssef Amrani", email: "youssef@example.com" }
];

let users = loadUsers();
let editingUserId = null;
let deletingUserId = null;
let toastTimeout = null;

// 3. Load users from localStorage
function loadUsers() {
  try {
    const savedUsers = localStorage.getItem(STORAGE_KEY);

    if (savedUsers === null) {
      return [...starterUsers];
    }

    const parsedUsers = JSON.parse(savedUsers);

    // Check that saved data has the expected structure.
    if (!Array.isArray(parsedUsers)) {
      return [...starterUsers];
    }

    return parsedUsers.filter((user) =>
      user &&
      Number.isInteger(user.id) &&
      typeof user.username === "string" &&
      typeof user.email === "string"
    );
  } catch (error) {
    console.error("Could not read users from localStorage:", error);
    return [...starterUsers];
  }
}

// 4. Save users to localStorage
function saveUsers() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    return true;
  } catch (error) {
    console.error("Could not save users:", error);
    showToast("Could not save data in this browser.", true);
    return false;
  }
}

// 5. Generate a new unique ID
function generateId() {
  if (users.length === 0) return 1;
  return Math.max(...users.map((user) => user.id)) + 1;
}

// 6. Create a safe text node helper
// User input is inserted with textContent, not HTML, to avoid HTML injection.
function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

// 7. Render users inside the table
function renderUsers(list = users) {
  usersTableBody.replaceChildren();

  userCount.textContent = users.length;

  if (list.length === 0) {
    emptyState.classList.remove("hidden");
  } else {
    emptyState.classList.add("hidden");
  }

  list.forEach((user) => {
    const row = document.createElement("tr");
    row.className = "transition hover:bg-slate-50";

    // Username cell
    const usernameCell = createElement("td", "px-6 py-4");
    const userInfo = createElement("div", "flex items-center gap-3");
    const avatar = createElement("div", "user-avatar", getInitials(user.username));
    const usernameText = createElement("span", "font-semibold text-slate-800", user.username);

    userInfo.append(avatar, usernameText);
    usernameCell.append(userInfo);

    // Email cell
    const emailCell = createElement("td", "px-6 py-4 text-slate-500", user.email);

    // Actions cell
    const actionsCell = createElement("td", "px-6 py-4");
    const actionsContainer = createElement("div", "flex justify-end gap-2");

    const editButton = createActionButton("Update", "edit-button", "Edit user");
    editButton.addEventListener("click", () => openEditModal(user.id));

    const deleteButton = createActionButton("Delete", "delete-button", "Delete user");
    deleteButton.addEventListener("click", () => openDeleteModal(user.id));

    actionsContainer.append(editButton, deleteButton);
    actionsCell.append(actionsContainer);

    row.append(usernameCell, emailCell, actionsCell);
    usersTableBody.append(row);
  });
}

// Return the first letter(s) for the small avatar.
function getInitials(username) {
  return username
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

// Create an action button with an icon and a text label.
function createActionButton(label, styleClass, accessibleLabel) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `action-button ${styleClass}`;
  button.setAttribute("aria-label", accessibleLabel);

  const icon = document.createElement("span");
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = label === "Update" ? "✎" : "⌫";

  const text = document.createElement("span");
  text.textContent = label;

  button.append(icon, text);
  return button;
}

// 8. Search users by username or email
function searchUsers() {
  const searchValue = searchInput.value.trim().toLowerCase();

  const filteredUsers = users.filter((user) => {
    return (
      user.username.toLowerCase().includes(searchValue) ||
      user.email.toLowerCase().includes(searchValue)
    );
  });

  renderUsers(filteredUsers);
}

searchInput.addEventListener("input", searchUsers);

// 9. Open modal to add a new user
function openAddModal() {
  editingUserId = null;
  modalTitle.textContent = "Add user";
  userForm.reset();
  clearErrors();

  userModal.classList.remove("hidden");
  usernameInput.focus();
}

// 10. Open modal to update an existing user
function openEditModal(userId) {
  const user = users.find((item) => item.id === userId);

  if (!user) {
    showToast("User not found.", true);
    return;
  }

  editingUserId = userId;
  modalTitle.textContent = "Update user";
  usernameInput.value = user.username;
  emailInput.value = user.email;
  clearErrors();

  userModal.classList.remove("hidden");
  usernameInput.focus();
}

// 11. Close add/update modal
function closeUserModal() {
  userModal.classList.add("hidden");
  userForm.reset();
  editingUserId = null;
  clearErrors();
}

// 12. Validate the form
function validateForm(username, email) {
  let isValid = true;

  const usernameError = document.getElementById("usernameError");
  const emailError = document.getElementById("emailError");

  usernameError.textContent = "";
  emailError.textContent = "";
  usernameInput.classList.remove("invalid");
  emailInput.classList.remove("invalid");

  if (username.length < 2) {
    usernameError.textContent = "Username must contain at least 2 characters.";
    usernameInput.classList.add("invalid");
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    emailError.textContent = "Please enter a valid email address.";
    emailInput.classList.add("invalid");
    isValid = false;
  }

  // Prevent two users from having the same email.
  const emailAlreadyExists = users.some((user) => {
    const sameEmail = user.email.toLowerCase() === email.toLowerCase();
    const isDifferentUser = user.id !== editingUserId;
    return sameEmail && isDifferentUser;
  });

  if (emailAlreadyExists) {
    emailError.textContent = "This email is already used by another user.";
    emailInput.classList.add("invalid");
    isValid = false;
  }

  return isValid;
}

function clearErrors() {
  document.getElementById("usernameError").textContent = "";
  document.getElementById("emailError").textContent = "";
  usernameInput.classList.remove("invalid");
  emailInput.classList.remove("invalid");
}

// 13. Add or update user when the form is submitted
userForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const username = usernameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();

  if (!validateForm(username, email)) {
    return;
  }

  if (editingUserId === null) {
    // ADD
    const newUser = {
      id: generateId(),
      username: username,
      email: email
    };

    users.push(newUser);
    showToast("User added successfully.");
  } else {
    // UPDATE
    const userToUpdate = users.find((user) => user.id === editingUserId);

    if (!userToUpdate) {
      showToast("User not found.", true);
      return;
    }

    userToUpdate.username = username;
    userToUpdate.email = email;
    showToast("User updated successfully.");
  }

  if (saveUsers()) {
    closeUserModal();
    searchUsers();
  }
});

// 14. Open delete confirmation modal
function openDeleteModal(userId) {
  const user = users.find((item) => item.id === userId);

  if (!user) {
    showToast("User not found.", true);
    return;
  }

  deletingUserId = userId;
  deleteMessage.textContent = `Are you sure you want to delete ${user.username}? This action cannot be undone.`;
  deleteModal.classList.remove("hidden");
}

// 15. Confirm delete
function confirmDelete() {
  if (deletingUserId === null) return;

  const originalLength = users.length;
  users = users.filter((user) => user.id !== deletingUserId);

  if (users.length === originalLength) {
    showToast("User not found.", true);
  } else if (saveUsers()) {
    showToast("User deleted successfully.");
  }

  deletingUserId = null;
  closeDeleteModal();
  searchUsers();
}

// 16. Close delete confirmation modal
function closeDeleteModal() {
  deleteModal.classList.add("hidden");
  deletingUserId = null;
}

// 17. Display a small feedback message
function showToast(message, isError = false) {
  toast.textContent = message;
  toast.classList.toggle("border-red-200", isError);
  toast.classList.toggle("bg-red-50", isError);
  toast.classList.toggle("text-red-700", isError);
  toast.classList.toggle("border-green-200", !isError);
  toast.classList.toggle("bg-green-50", !isError);
  toast.classList.toggle("text-green-700", !isError);
  toast.classList.add("show");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

// 18. Connect buttons to their functions
document.getElementById("addUserBtn").addEventListener("click", openAddModal);
document.getElementById("closeModalBtn").addEventListener("click", closeUserModal);
document.getElementById("cancelBtn").addEventListener("click", closeUserModal);
document.getElementById("cancelDeleteBtn").addEventListener("click", closeDeleteModal);
document.getElementById("confirmDeleteBtn").addEventListener("click", confirmDelete);

// Close a modal when the user clicks on its dark background.
userModal.addEventListener("click", (event) => {
  if (event.target === userModal) closeUserModal();
});

deleteModal.addEventListener("click", (event) => {
  if (event.target === deleteModal) closeDeleteModal();
});

// Escape key closes any open modal.
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeUserModal();
    closeDeleteModal();
  }
});

// 19. Initial display
renderUsers();
