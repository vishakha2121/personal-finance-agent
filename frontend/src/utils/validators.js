export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const validatePassword = (password) => {
  const errors = [];
  
  if (password.length < 8) {
    errors.push("Password must be at least 8 characters");
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }
  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }
  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain at least one number");
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateAmount = (amount) => {
  if (!amount || amount <= 0) {
    return "Amount must be greater than 0";
  }
  if (amount > 10000000) {
    return "Amount seems unrealistic (max 1 crore)";
  }
  return null;
};

export const validateDate = (date) => {
  if (!date) return "Date is required";
  const selectedDate = new Date(date);
  if (isNaN(selectedDate.getTime())) {
    return "Invalid date";
  }
  if (selectedDate > new Date()) {
    return "Date cannot be in the future";
  }
  return null;
};

export const validateGoalTarget = (target, monthlyIncome = 50000) => {
  if (!target || target <= 0) {
    return "Target amount must be greater than 0";
  }
  if (target > monthlyIncome * 50) {
    return `Target seems too ambitious. Consider a target under ${monthlyIncome * 50}`;
  }
  return null;
};

export const validateGoalDeadline = (deadline) => {
  if (!deadline) return "Deadline is required";
  const selectedDate = new Date(deadline);
  const today = new Date();
  
  if (isNaN(selectedDate.getTime())) {
    return "Invalid date";
  }
  if (selectedDate <= today) {
    return "Deadline must be in the future";
  }
  if (selectedDate > new Date(today.setFullYear(today.getFullYear() + 5))) {
    return "Deadline cannot be more than 5 years from now";
  }
  return null;
};

export const validateTransaction = (transaction) => {
  const errors = {};
  
  const amountError = validateAmount(transaction.amount);
  if (amountError) errors.amount = amountError;
  
  if (!transaction.category) {
    errors.category = "Category is required";
  }
  
  if (transaction.date) {
    const dateError = validateDate(transaction.date);
    if (dateError) errors.date = dateError;
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};