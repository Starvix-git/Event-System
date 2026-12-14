(function () {
  var form = document.getElementById("login-form");
  var note = document.getElementById("login-note");

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    note.textContent = "Checking password...";

    try {
      var response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.elements.email.value.trim(),
          password: form.elements.password.value
        })
      });

      if (response.status === 401) {
        note.textContent = "Those admin credentials are incorrect. Try again.";
        form.elements.password.focus();
        return;
      }
      if (!response.ok)
        throw new Error("Sign in failed. Try again.");

      window.location.replace("/admin.html");
    } catch (error) {
      note.textContent = error.message;
    }
  });
})();
