// Practical 5 - HTML Forms and JavaScript Validation

const form = document.getElementById("patientForm");

// Regular Expressions
const namePattern = /^[A-Za-z][A-Za-z .'-]{1,49}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const mobilePattern = /^[6-9][0-9]{9}$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9\s])\S{8,30}$/;

// All fields that need validation
const fieldIds = [
    "patientName",
    "email",
    "mobile",
    "dob",
    "gender",
    "department",
    "appointmentDate",
    "password",
    "confirmPassword",
    "document",
    "consent"
];

// Get date in YYYY-MM-DD format
function dateOffset(days) {
    let date = new Date();
    date.setDate(date.getDate() + days);

    let year = date.getFullYear();
    let month = String(date.getMonth() + 1).padStart(2, "0");
    let day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}

// Set date limits
document.getElementById("dob").max = dateOffset(0);
document.getElementById("dob").min = "1900-01-01";

document.getElementById("appointmentDate").min = dateOffset(0);
document.getElementById("appointmentDate").max = dateOffset(90);

// Display error message
function showError(id, message) {
    document.getElementById(id + "Error").textContent = message;

    let field = document.querySelector('[data-field="' + id + '"]');

    if (field) {
        field.classList.toggle("invalid", message !== "");
    }
}

// Password checking
function passwordChecks(value) {
    return {
        length: value.length >= 8 && value.length <= 30,
        lower: /[a-z]/.test(value),
        upper: /[A-Z]/.test(value),
        digit: /[0-9]/.test(value),
        special: /[^A-Za-z0-9\s]/.test(value)
    };
}

// Update password strength
function updatePasswordStrength() {
    let password = document.getElementById("password").value;
    let checks = passwordChecks(password);

    let names = ["length", "lower", "upper", "digit", "special"];
    let count = 0;

    names.forEach(function (name) {
        let passed = checks[name];

        document.getElementById(
            "rule" + name.charAt(0).toUpperCase() + name.slice(1)
        ).classList.toggle("ok", passed);

        if (passed) {
            count++;
        }
    });

    document.getElementById("strengthFill").style.width =
        (password ? count * 20 : 0) + "%";

    document.getElementById("strengthFill").style.background =
        count === 5 ? "green" : count >= 3 ? "orange" : "red";

    let strength = !password ? "Not entered" :
        count === 5 ? "Strong" :
        count >= 3 ? "Medium" : "Weak";

    document.getElementById("strengthText").textContent =
        "Password strength: " + strength;
}

// Validate individual fields
function validateField(id) {

    let input = document.getElementById(id);
    let value = input ? input.value.trim() : "";
    let message = "";

    switch (id) {

        case "patientName":
            if (!value) {
                message = "Please enter your full name.";
            }
            else if (!namePattern.test(value)) {
                message = "Enter a valid name (2-50 characters).";
            }
            break;

        case "email":
            if (!value) {
                message = "Please enter your email.";
            }
            else if (!emailPattern.test(value)) {
                message = "Please enter a valid email address.";
            }
            break;

        case "mobile":
            if (!value) {
                message = "Please enter your mobile number.";
            }
            else if (!mobilePattern.test(value)) {
                message = "Enter 10 digits starting with 6, 7, 8 or 9.";
            }
            break;

        case "dob":
            if (!value) {
                message = "Please select your date of birth.";
            }
            else if (value < "1900-01-01" || value > dateOffset(0)) {
                message = "Date of birth must be between 1900 and today.";
            }
            break;

        case "gender":
            if (!document.querySelector('input[name="gender"]:checked')) {
                message = "Please select your gender.";
            }
            break;

        case "department":
            if (!value) {
                message = "Please select a department.";
            }
            break;

        case "appointmentDate":
            if (!value) {
                message = "Please select an appointment date.";
            }
            else if (value < dateOffset(0) || value > dateOffset(90)) {
                message = "Choose a date within the next 90 days.";
            }
            break;

        case "password":
            if (!input.value) {
                message = "Please create a password.";
            }
            else if (!passwordPattern.test(input.value)) {
                message = "Use 8-30 characters with uppercase, lowercase, number and symbol. No spaces.";
            }
            break;

        case "confirmPassword":
            if (!input.value) {
                message = "Please confirm your password.";
            }
            else if (input.value !== document.getElementById("password").value) {
                message = "Passwords do not match.";
            }
            break;

        case "document":
            if (input.files.length > 0) {

                let file = input.files[0];

                let allowedExtension = /\.(pdf|jpg|jpeg|png)$/i.test(file.name);

                let allowedType = !file.type ||
                    ["application/pdf", "image/jpeg", "image/png"].includes(file.type);

                if (!allowedExtension || !allowedType) {
                    message = "Only PDF, JPG and PNG files are allowed.";
                }
                else if (file.size > 2 * 1024 * 1024) {
                    message = "File size must be 2 MB or smaller.";
                }
            }
            break;

        case "consent":
            if (!input.checked) {
                message = "Please confirm the information.";
            }
            break;
    }

    showError(id, message);

    return message === "";
}

// Validate all fields
function validateAll() {

    let valid = true;

    fieldIds.forEach(function (id) {
        if (!validateField(id)) {
            valid = false;
        }
    });

    return valid;
}

// Clean text inputs
function cleanInputs() {

    let name = document.getElementById("patientName");
    let email = document.getElementById("email");
    let mobile = document.getElementById("mobile");

    name.value = name.value.trim().replace(/\s+/g, " ");
    email.value = email.value.trim();
    mobile.value = mobile.value.trim();
}

// Display final message
function setFormMessage(message, type) {

    let box = document.getElementById("formResult");

    box.className = "message" + (type ? " " + type : "");
    box.textContent = message;
}

// Clear errors
function clearErrors() {

    fieldIds.forEach(function (id) {
        showError(id, "");
    });

    setFormMessage("Please fill in all required details.", "");
}

// Live validation
fieldIds.forEach(function (id) {

    if (id === "gender") {

        document.querySelectorAll('input[name="gender"]').forEach(function (radio) {
            radio.addEventListener("change", function () {
                validateField("gender");
            });
        });

    } else {

        let input = document.getElementById(id);

        input.addEventListener("input", function () {
            validateField(id);
        });

        input.addEventListener("change", function () {
            validateField(id);
        });
    }
});

// Password strength and confirmation
document.getElementById("password").addEventListener("input", function () {

    updatePasswordStrength();
    validateField("confirmPassword");

});

// Submit form
form.addEventListener("submit", function (event) {

    event.preventDefault();

    cleanInputs();

    if (!validateAll()) {

        setFormMessage(
            "Registration failed! Please correct the highlighted errors.",
            "failure"
        );

        return;
    }

    let name = document.getElementById("patientName").value;
    let department = document.getElementById("department").value;
    let date = document.getElementById("appointmentDate").value;

    setFormMessage(
        "Registration Successful! Name: " + name +
        " | Department: " + department +
        " | Appointment Date: " + date +
        " | No information was saved or uploaded.",
        "success"
    );

});

// Reset form
form.addEventListener("reset", function () {

    setTimeout(function () {

        clearErrors();
        updatePasswordStrength();

    }, 0);

});

// Initial password strength
updatePasswordStrength();