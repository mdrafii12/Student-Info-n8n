import { StudentFormData, FormErrors } from '../types';

export function validateStudentForm(data: StudentFormData): FormErrors {
  const errors: FormErrors = {};

  // Full Name validation
  const trimmedName = data.fullName.trim();
  if (!trimmedName) {
    errors.fullName = 'Full name is required';
  } else if (trimmedName.length < 2) {
    errors.fullName = 'Name must be at least 2 characters long';
  } else if (!/^[a-zA-Z\s'.\-]+$/.test(trimmedName)) {
    errors.fullName = 'Name can only contain letters, spaces, hyphens, and periods';
  }

  // Email validation
  const trimmedEmail = data.email.trim();
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!trimmedEmail) {
    errors.email = 'Email address is required';
  } else if (!emailRegex.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address (e.g., student@example.com)';
  }

  // Phone Number validation
  const trimmedPhone = data.phoneNumber.trim();
  const digitsOnly = trimmedPhone.replace(/\D/g, '');
  if (!trimmedPhone) {
    errors.phoneNumber = 'Phone number is required';
  } else if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.phoneNumber = 'Please enter a valid phone number (10 to 15 digits)';
  } else if (!/^[+]?[\d\s\-().]+$/.test(trimmedPhone)) {
    errors.phoneNumber = 'Phone number contains invalid characters';
  }

  // Age validation
  const trimmedAge = data.age.trim();
  const parsedAge = Number(trimmedAge);
  if (!trimmedAge) {
    errors.age = 'Age is required';
  } else if (isNaN(parsedAge) || !Number.isInteger(parsedAge)) {
    errors.age = 'Age must be a valid whole number';
  } else if (parsedAge < 10 || parsedAge > 100) {
    errors.age = 'Please enter a valid age between 10 and 100';
  }

  // Semester Marks validation
  const trimmedMarks = data.semesterMarks.trim();
  const parsedMarks = Number(trimmedMarks);
  if (!trimmedMarks) {
    errors.semesterMarks = 'Semester marks are required';
  } else if (isNaN(parsedMarks)) {
    errors.semesterMarks = 'Semester marks must be a valid number';
  } else if (parsedMarks < 0 || parsedMarks > 100) {
    errors.semesterMarks = 'Marks must be between 0 and 100 (%)';
  }

  return errors;
}
