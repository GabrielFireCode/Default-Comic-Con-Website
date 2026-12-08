/**
 * Comic-Con Registration & Personal Schedule Script
 * Handles form validation, localStorage persistence, and schedule table rendering.
 */

// Shared DOM references (present depending on the active page)
const registrationForm = document.getElementById("registrationForm");
const tableBody = document.getElementById("tableBody");
const footerTotalSessions = document.getElementById("footerTotalSessions");

/**
 * Retrieves saved session tickets from localStorage.
 * Falls back to an empty array if storage is empty or malformed.
 * @returns {Array<Object>} List of saved ticket objects
 */
function getTickets() {
  try {
    const parsed = JSON.parse(localStorage.getItem("tickets"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Populates the schedule table on schedule.html with saved tickets
 * and updates the total session count in the footer.
 */
function useTickets() {
  if (!tableBody) return;

  const allTickets = getTickets();
  tableBody.innerHTML = "";

  // Build one table row per saved ticket
  allTickets.forEach((ticket, index) => {
    const row = document.createElement("tr");
    const timeslots =
      Array.isArray(ticket.timeslots) && ticket.timeslots.length > 0
        ? ticket.timeslots.join(", ")
        : "None selected";

    const cells = [
      ticket.name || "",
      ticket.email || "",
      ticket.sessions || "",
      timeslots,
      ticket.fandom || "",
      ticket.cosplayNotes || "",
    ];

    // Populate data cells using textContent to prevent HTML injection
    cells.forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    // Add a Remove button for deleting this individual reservation
    const actionCell = document.createElement("td");
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.dataset.index = String(index);
    removeBtn.textContent = "Remove";
    actionCell.appendChild(removeBtn);
    row.appendChild(actionCell);

    tableBody.appendChild(row);
  });

  // Show an empty-state row when no sessions are booked
  if (allTickets.length === 0) {
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 7;
    emptyCell.textContent = "No sessions booked yet.";
    emptyRow.appendChild(emptyCell);
    tableBody.appendChild(emptyRow);

    if (footerTotalSessions) {
      footerTotalSessions.textContent = 0;
    }
    return;
  }

  // Update footer session count to match total reservations
  if (footerTotalSessions) {
    footerTotalSessions.textContent = allTickets.length;
  }
}

/**
 * Validates registration form fields before saving a ticket.
 * @returns {Array<string>} Array of validation error messages (empty if valid)
 */
function validateRegistrationForm(
  name,
  email,
  session,
  selectedTimeslots,
  fandom,
) {
  const errors = [];
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (name.length < 2) {
    errors.push("Please enter an attendee name (at least 2 characters).");
  }

  if (!emailPattern.test(email)) {
    errors.push("Please enter a valid email address.");
  }

  if (session === "") {
    errors.push("Please choose a session.");
  }

  if (selectedTimeslots.length === 0) {
    errors.push("Please select at least one timeslot.");
  }

  if (fandom === "") {
    errors.push("Please choose a fandom category.");
  }

  return errors;
}

// Handle registration form submission on index.html
if (registrationForm) {
  registrationForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // Gather and group form types
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const sessions = document.getElementById("sessions").value;
    const fandom = document.getElementById("fandom").value;
    const cosplayNotes = document.getElementById("cosplaynotes").value.trim();
    const selectedTimeslots = Array.from(
      document.querySelectorAll('input[name="timeslot"]:checked'),
    ).map((checkbox) => checkbox.value);

    const formError = document.getElementById("formError");
    const errors = validateRegistrationForm(
      name,
      email,
      sessions,
      selectedTimeslots,
      fandom,
    );

    // Display validation errors and abort submission if invalid
    if (errors.length > 0) {
      if (formError) {
        formError.textContent = errors.join(" ");
      }
      return;
    }

    if (formError) {
      formError.textContent = "";
    }

    // Create ticket record and persist it to localStorage
    const ticket = {
      name,
      email,
      sessions,
      timeslots: selectedTimeslots,
      fandom,
      cosplayNotes,
    };

    const allTickets = getTickets();
    allTickets.push(ticket);
    localStorage.setItem("tickets", JSON.stringify(allTickets));

    // Redirect to the schedule page to view booked reservations
    window.location.href = "./pages/schedule.html";
  });
}

// Handle "Clear Table" button click on schedule.html
const clearScheduleBtn = document.getElementById("clearAll");
if (clearScheduleBtn) {
  clearScheduleBtn.addEventListener("click", function () {
    localStorage.removeItem("tickets");
    useTickets();
  });
}

// Handle individual row removal via event delegation and render initial table
if (tableBody) {
  tableBody.addEventListener("click", function (event) {
    if (event.target.matches("button[data-index]")) {
      const index = Number(event.target.dataset.index);
      const allTickets = getTickets();
      allTickets.splice(index, 1);
      localStorage.setItem("tickets", JSON.stringify(allTickets));
      useTickets();
    }
  });

  // Render any previously saved reservations on page load
  useTickets();
}
