/* =========================================================
   Kanaad - frontend logic
   Job: validate the contact form, send it to the backend,
   and show the visitor a success/error message.
   ========================================================= */

// STEP: after you deploy the backend (see GUIDE.md, Part 2),
// paste the "Web app URL" between the quotes below.
const BACKEND_URL = "https://script.google.com/macros/s/AKfycbzWRcWMA8gvQOuv07bqysBa0IG_7J08IBpJX8iZtVRvRNIMNavnbJZp8jZYTdRZlcMH/exec";

const form   = document.getElementById("contact-form");
const button = document.getElementById("submit-btn");
const status = document.getElementById("form-status");

// footer year
document.getElementById("year").textContent = new Date().getFullYear();

function setStatus(message, type) {
  status.textContent = message;
  status.className = "status " + (type || "");
}

// Simple client-side validation (the backend validates again - never trust the browser alone).
function validate() {
  let ok = true;
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  for (const el of form.querySelectorAll("input[required], textarea[required]")) {
    const value = el.value.trim();
    let valid = value.length > 0;
    if (el.type === "email") valid = emailRe.test(value);
    if (el.name === "message") valid = value.length >= 10;
    el.closest(".field").classList.toggle("invalid", !valid);
    if (!valid) ok = false;
  }
  return ok;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();                       // stop the browser's default page reload
  setStatus("", "");

  if (!validate()) {
    setStatus("Please fill in all required fields correctly.", "err");
    return;
  }
  if (BACKEND_URL.startsWith("PASTE_")) {
    setStatus("The contact backend is not connected yet. Please email us directly.", "err");
    return;
  }

  button.disabled = true;
  button.textContent = "Sending...";

  try {
    // URLSearchParams sends a "simple" request, which avoids CORS preflight problems with Apps Script.
    const body = new URLSearchParams(new FormData(form));
    const response = await fetch(BACKEND_URL, { method: "POST", body });
    const result = await response.json();

    if (result.ok) {
      form.reset();
      setStatus("Thank you. Your message has been sent. We will reply shortly.", "ok");
    } else {
      setStatus(result.error || "Something went wrong. Please try again.", "err");
    }
  } catch (err) {
    console.error(err);
    setStatus("Could not send the message. Please email kanadquantum@gmail.com directly.", "err");
  } finally {
    button.disabled = false;
    button.textContent = "Send message";
  }
});
