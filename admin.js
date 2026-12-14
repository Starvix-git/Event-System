(function () {
  // SHOW FORM WIZARD START: step state, validation, navigation, and submission.
  var form = document.getElementById("event-form");
  var note = document.getElementById("event-form-note");
  var logoutButton = document.getElementById("logout-btn");
  var steps = Array.from(form.querySelectorAll(".wizard-step"));
  var count = document.getElementById("wizard-count");
  var progress = document.getElementById("wizard-progress");
  var progressFill = document.getElementById("wizard-progress-fill");
  var previousButton = document.getElementById("wizard-previous");
  var nextButton = document.getElementById("wizard-next");
  var submitButton = document.getElementById("event-submit");
  var currentStep = 0;

  // Show one section at a time and keep the progress and buttons in sync.
  function showStep(index) {
    currentStep = index;
    steps.forEach(function (step, stepIndex) {
      step.hidden = stepIndex !== currentStep;
    });
    count.textContent = "Step " + (currentStep + 1) + " of " + steps.length;
    progress.setAttribute("aria-valuenow", String(currentStep + 1));
    progressFill.style.width = ((currentStep + 1) / steps.length * 100) + "%";
    previousButton.disabled = currentStep === 0;
    nextButton.hidden = currentStep === steps.length - 1;
    submitButton.hidden = currentStep !== steps.length - 1;
  }

  // Validate only the visible section before allowing the admin to continue.
  function validateCurrentStep() {
    var fields = steps[currentStep].querySelectorAll("input, select, textarea");
    for (var index = 0; index < fields.length; index += 1) {
      if (!fields[index].reportValidity()) return false;
    }
    return true;
  }

  previousButton.addEventListener("click", function () {
    if (currentStep > 0) showStep(currentStep - 1);
  });

  nextButton.addEventListener("click", function () {
    if (validateCurrentStep()) showStep(currentStep + 1);
  });

  form.querySelectorAll('input[type="file"][multiple]').forEach(function (input) {
    input.addEventListener("change", function () {
      if (input.files.length > 10) {
        input.setCustomValidity("Choose no more than 10 files.");
      } else {
        input.setCustomValidity("");
      }
    });
  });

  showStep(0);

  logoutButton.addEventListener("click", function () {
    fetch("/api/logout", { method: "POST" })
      .then(function (response) {
        if (!response.ok) throw new Error("Could not sign out. Try again.");
        window.location.replace("/login.html");
      })
      .catch(function (error) {
        note.textContent = error.message;
      });
  });

  // Send the admin form values to the local API when a show is submitted.
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (currentStep !== steps.length - 1 || !validateCurrentStep()) return;
    note.textContent = "Saving...";
    var payload = new FormData(form);

    submitButton.disabled = true;
    try {
      var response = await fetch("/api/events", {
        method: "POST",
        body: payload
      });
      if (response.status === 401) {
        window.location.replace("/login.html");
        return;
      }
      if (!response.ok) {
        var problem = await response.json();
        var validationErrors = problem.errors
          ? Object.values(problem.errors).flat().join(" ")
          : "";
        throw new Error(validationErrors || problem.detail || "Could not save the show.");
      }

      form.reset();
      form.querySelectorAll('input[type="file"][multiple]').forEach(function (input) {
        input.setCustomValidity("");
      });
      showStep(0);
      note.textContent = "Show saved. It will appear on the website.";
    } catch (error) {
      note.textContent = error.message;
    } finally {
      submitButton.disabled = false;
    }
  });
  // SHOW FORM WIZARD END.
})();
