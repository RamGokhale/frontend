const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateLoginInput = ({ email, password }) => {
  const errors = {};
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 254) {
    errors.email = "Enter a valid email address";
  }

  if (!password || password.length > 72) {
    errors.password = "Password is required";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    cleanData: { email: cleanEmail, password }
  };
};

export const validateSignupInput = ({ fullName, email, password }) => {
  const errors = {};
  const cleanName = fullName.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (cleanName.length < 2 || cleanName.length > 100) {
    errors.fullName = "Full name must be between 2 and 100 characters";
  }

  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 254) {
    errors.email = "Enter a valid email address";
  }

  if (!password || password.length < 6 || password.length > 72) {
    errors.password = "Password must be between 6 and 72 characters";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    cleanData: { fullName: cleanName, email: cleanEmail, password }
  };
};
