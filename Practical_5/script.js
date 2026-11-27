const form = document.getElementById('registrationForm');
const fields = {
  fullName: document.getElementById('fullName'),
  email: document.getElementById('email'),
  mobile: document.getElementById('mobile'),
  dob: document.getElementById('dob'),
  bloodGroup: document.getElementById('bloodGroup'),
  address: document.getElementById('address'),
  password: document.getElementById('password'),
  confirmPassword: document.getElementById('confirmPassword'),
  document: document.getElementById('document'),
  terms: document.getElementById('terms')
};

const nameRegex = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const mobileRegex = /^[6-9]\d{9}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,30}$/;
const errorIds = ['nameError', 'emailError', 'mobileError', 'dobError', 'genderError', 'bloodError', 'addressError', 'passwordError', 'confirmPasswordError', 'fileError', 'termsError'];

function setError(id, message) {
  document.getElementById(id).textContent = message;
}

function clearErrors() {
  errorIds.forEach(id => setError(id, ''));
  document.querySelectorAll('.invalid').forEach(element => element.classList.remove('invalid'));
  document.getElementById('successMessage').classList.remove('visible');
}

function markInvalid(element, messageId, message) {
  element.classList.add('invalid');
  setError(messageId, message);
}

function updatePasswordStrength() {
  const value = fields.password.value;
  const label = document.getElementById('passwordStrength');
  const bar = document.getElementById('strengthBar');
  let score = 0;
  if (value.length >= 8) score++;
  if (/[a-z]/.test(value)) score++;
  if (/[A-Z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[@$!%*?&]/.test(value)) score++;

  const states = [
    { text: 'Use 8–30 characters.', width: '0%', color: 'transparent' },
    { text: 'Very weak', width: '20%', color: '#d9534f' },
    { text: 'Weak', width: '40%', color: '#e67e22' },
    { text: 'Fair', width: '60%', color: '#e0ad28' },
    { text: 'Good', width: '80%', color: '#299b72' },
    { text: 'Strong', width: '100%', color: '#16834f' }
  ];
  const state = value.length ? states[score] : states[0];
  label.textContent = value.length ? `Password strength: ${state.text}` : state.text;
  bar.style.width = state.width;
  bar.style.backgroundColor = state.color;
}

fields.password.addEventListener('input', updatePasswordStrength);

document.querySelectorAll('.toggle-password').forEach(button => {
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.target);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.textContent = show ? 'Hide' : 'Show';
    button.setAttribute('aria-label', `${show ? 'Hide' : 'Show'} ${button.dataset.target === 'password' ? 'password' : 'confirm password'}`);
  });
});

// Remove a field's error as the user corrects it.
Object.values(fields).forEach(field => {
  if (!field || field.type === 'checkbox' || field.type === 'file') return;
  field.addEventListener('input', () => field.classList.remove('invalid'));
  field.addEventListener('change', () => field.classList.remove('invalid'));
});

form.addEventListener('submit', event => {
  event.preventDefault();
  clearErrors();
  let valid = true;

  fields.fullName.value = fields.fullName.value.trim().replace(/\s+/g, ' ');
  fields.email.value = fields.email.value.trim();
  fields.mobile.value = fields.mobile.value.trim();
  fields.address.value = fields.address.value.trim();

  if (!fields.fullName.value) {
    markInvalid(fields.fullName, 'nameError', 'Please enter your full name.'); valid = false;
  } else if (!nameRegex.test(fields.fullName.value)) {
    markInvalid(fields.fullName, 'nameError', 'Use letters, spaces, apostrophes or hyphens only.'); valid = false;
  }

  if (!fields.email.value) {
    markInvalid(fields.email, 'emailError', 'Please enter your email address.'); valid = false;
  } else if (!emailRegex.test(fields.email.value)) {
    markInvalid(fields.email, 'emailError', 'Please enter a valid email address.'); valid = false;
  }

  if (!fields.mobile.value) {
    markInvalid(fields.mobile, 'mobileError', 'Please enter your mobile number.'); valid = false;
  } else if (!mobileRegex.test(fields.mobile.value)) {
    markInvalid(fields.mobile, 'mobileError', 'Enter a valid 10-digit Indian mobile number.'); valid = false;
  }

  if (!fields.dob.value) {
    markInvalid(fields.dob, 'dobError', 'Please select your date of birth.'); valid = false;
  } else {
    const selectedDate = new Date(`${fields.dob.value}T00:00:00`);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (Number.isNaN(selectedDate.getTime()) || selectedDate > today) {
      markInvalid(fields.dob, 'dobError', 'Date of birth cannot be in the future.'); valid = false;
    }
  }

  if (!form.querySelector('input[name="gender"]:checked')) {
    setError('genderError', 'Please select a gender.'); valid = false;
  }
  if (!fields.bloodGroup.value) {
    markInvalid(fields.bloodGroup, 'bloodError', 'Please select a blood group.'); valid = false;
  }
  if (!fields.address.value) {
    markInvalid(fields.address, 'addressError', 'Please enter your address.'); valid = false;
  } else if (fields.address.value.length < 10) {
    markInvalid(fields.address, 'addressError', 'Address must contain at least 10 characters.'); valid = false;
  }

  if (!passwordRegex.test(fields.password.value)) {
    markInvalid(fields.password, 'passwordError', 'Use 8–30 characters with uppercase, lowercase, a number and a special character (@$!%*?&).'); valid = false;
  }
  if (!fields.confirmPassword.value) {
    markInvalid(fields.confirmPassword, 'confirmPasswordError', 'Please confirm your password.'); valid = false;
  } else if (fields.password.value !== fields.confirmPassword.value) {
    markInvalid(fields.confirmPassword, 'confirmPasswordError', 'The passwords do not match.'); valid = false;
  }

  const selectedFile = fields.document.files[0];
  if (selectedFile) {
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!allowedTypes.includes(selectedFile.type)) {
      setError('fileError', 'Only JPG, PNG and PDF files are allowed.'); valid = false;
    } else if (selectedFile.size > 5 * 1024 * 1024) {
      setError('fileError', 'The selected file must be 5 MB or smaller.'); valid = false;
    }
  }

  if (!fields.terms.checked) {
    setError('termsError', 'Please confirm that the information is correct.'); valid = false;
  }

  if (!valid) {
    const firstInvalid = form.querySelector('.invalid') || form.querySelector('input[name="gender"]');
    firstInvalid?.focus();
    return;
  }

  const success = document.getElementById('successMessage');
  success.textContent = 'Form validated successfully! This demo does not submit or save patient information.';
  success.classList.add('visible');
  success.focus();
});

document.getElementById('year').textContent = new Date().getFullYear();
