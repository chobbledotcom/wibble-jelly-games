import "@botpoison/browser";

const form = document.querySelector("form[data-botpoison-public-key]");
const send = form?.querySelector("button");
const status = form?.querySelector("[data-enquiry-status]");

if (form && send && status) {
  send.disabled = false;

  form.addEventListener("botpoison-challenge-start", () => {
    send.disabled = true;
    status.textContent = "Checking for spam…";
  });

  form.addEventListener("botpoison-challenge-success", () => {
    status.textContent = "Sending your enquiry…";
  });

  form.addEventListener("botpoison-challenge-error", () => {
    send.disabled = false;
    status.textContent =
      "The spam check couldn’t finish. Please try again, or contact us by email or phone.";
  });

  window.addEventListener("pageshow", ({ persisted }) => {
    if (persisted) {
      send.disabled = false;
      status.textContent = "";
    }
  });
}
