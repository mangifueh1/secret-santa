

// GET THE REGISTRATION FORM

const signupForm = document.getElementById("signupForm");


// GET ALL THE EYE BUTTONS

const showButtons = document.querySelectorAll(".show-pin");


// SHOW OR HIDE PIN

showButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        // Get the input connected to the button
        const inputId = button.getAttribute("data-target");

        const pinInput = document.getElementById(inputId);


        // Change password to text or text to password

        if (pinInput.type === "password") {

            pinInput.type = "text";

        } else {

            pinInput.type = "password";

        }

    });

});


// CHECK REGISTRATION FORM

signupForm.addEventListener("submit", function(event) {

    // Prevent the page from refreshing
    event.preventDefault();


    // Get the PIN values

    const pin = document.getElementById("pin").value;

    const confirmPin = document.getElementById("confirmPin").value;


    // Check that PIN contains exactly 4 digits

    if (!/^\d{4}$/.test(pin)) {

        alert("Your PIN must contain exactly 4 digits.");

        return;

    }


    // Check if both PINs match

    if (pin !== confirmPin) {

        alert("Your PINs do not match!");

        return;

    }


    // Display success message

    alert("Registration completed successfully! 🎄");

});
