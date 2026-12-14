(function () {
  var form = document.getElementById("admin-signup-form");
  var note = document.getElementById("signup-note");

  fetch("/api/admin-setup-status")
    .then(function (response) {
      if (!response.ok) throw new Error("Could not check admin setup status. Try again.");
      return response.json();
    })
    .then(function (status) {
      if (status.isSetup) {
        form.hidden = true;
        note.textContent = "The admin account has already been created. Sign in to manage shows.";
      }
    })
    .catch(function (error) {
      note.textContent = error.message;
    });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var password = form.elements.password.value;
    if (password !== form.elements.confirmPassword.value) {
      note.textContent = "The passwords do not match.";
      form.elements.confirmPassword.focus();
      return;
    }

    note.textContent = "Creating the admin account...";
    try {
      var response = await fetch("/api/admin-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          setupPassword: form.elements.setupPassword.value,
          email: form.elements.email.value.trim(),
          password: password
        })
      });

      if (response.status === 409) {
        form.hidden = true;
        note.textContent = "The admin account has already been created. Sign in to manage shows.";
        return;
      }
      if (response.status === 401) {
        note.textContent = "The setup password is incorrect.";
        form.elements.setupPassword.focus();
        return;
      }
      if (!response.ok) {
        var problem = await response.json();
        var validationErrors = problem.errors
          ? Object.values(problem.errors).flat().join(" ")
          : "";
        throw new Error(validationErrors || problem.detail || "Could not create the admin account.");
      }

      window.location.replace("/login.html?setup=complete");
    } catch (error) {
      note.textContent = error.message;
    }
  });
})();
