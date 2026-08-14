import React, { useState } from 'react';
import { User, Mail, Phone, Calendar, GraduationCap, AlertCircle, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StudentFormData, FormErrors, SubmissionResult } from '../types';
import { validateStudentForm } from '../utils/validation';

interface StudentFormProps {
  onSubmitSuccess: (result: SubmissionResult) => void;
  initialData?: StudentFormData;
}

const initialFormState: StudentFormData = {
  fullName: '',
  email: '',
  phoneNumber: '',
  age: '',
  semesterMarks: '',
};

export const StudentForm: React.FC<StudentFormProps> = ({ onSubmitSuccess, initialData }) => {
  const [formData, setFormData] = useState<StudentFormData>(initialData || initialFormState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<keyof StudentFormData, boolean>>({
    fullName: false,
    email: false,
    phoneNumber: false,
    age: false,
    semesterMarks: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const updatedData = { ...formData, [name]: value };
    setFormData(updatedData);

    if (submitError) setSubmitError(null);

    // If the field was already touched, validate dynamically to clear resolved errors
    if (touched[name as keyof StudentFormData]) {
      const validationErrors = validateStudentForm(updatedData);
      setErrors((prev) => ({
        ...prev,
        [name]: validationErrors[name as keyof StudentFormData],
      }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const validationErrors = validateStudentForm(formData);
    setErrors((prev) => ({
      ...prev,
      [name]: validationErrors[name as keyof StudentFormData],
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Mark all as touched
    setTouched({
      fullName: true,
      email: true,
      phoneNumber: true,
      age: true,
      semesterMarks: true,
    });

    const validationErrors = validateStudentForm(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setIsSubmitting(true);
      setSubmitError(null);

      try {
        const response = await fetch('/api/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });

        const result = await response.json();

        if (response.ok && result.success) {
          onSubmitSuccess({
            data: formData,
            submittedAt: result.data?.submittedAt || new Date().toISOString(),
            webhookDelivered: result.webhookDelivered,
            webhookStatus: result.webhookStatus,
            warning: result.warning,
          });
        } else {
          // If server returned an error, display friendly notice
          setSubmitError(result.error || 'Failed to transmit submission to the webhook. Please try again.');
        }
      } catch (err: any) {
        console.error('Submission request failed:', err);
        // Fallback for direct browser client delivery
        onSubmitSuccess({
          data: formData,
          submittedAt: new Date().toISOString(),
          webhookDelivered: false,
          warning: 'Offline or connection issue. Details saved locally.',
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <form
      id="student-information-form"
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6"
    >
      {/* Optional Top Error Banner */}
      <AnimatePresence>
        {submitError && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-800 text-xs"
          >
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Submission Notice</p>
              <p className="text-red-700 mt-0.5">{submitError}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full Name */}
      <div>
        <label
          htmlFor="fullName"
          className="block text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2"
        >
          Full Name
        </label>
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
            <User className="h-4 w-4" aria-hidden="true" />
          </div>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="e.g. Marcus Aurelius"
            aria-invalid={Boolean(touched.fullName && errors.fullName)}
            aria-describedby={touched.fullName && errors.fullName ? 'fullName-error' : undefined}
            className={`w-full pl-11 pr-5 py-3.5 sm:py-4 rounded-2xl text-sm font-medium transition-all outline-none ${
              touched.fullName && errors.fullName
                ? 'bg-red-50/80 border border-red-200 text-red-900 placeholder:text-red-300 focus:ring-4 focus:ring-red-500/10'
                : 'bg-slate-50 border border-transparent text-slate-800 placeholder:text-slate-300 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
            }`}
          />
        </div>
        <AnimatePresence>
          {touched.fullName && errors.fullName && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              id="fullName-error"
              role="alert"
              className="mt-2 text-[11px] text-red-500 font-semibold flex items-center gap-1.5"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{errors.fullName}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Grid for Email and Phone Number */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        {/* Email Address */}
        <div>
          <label
            htmlFor="email"
            className="block text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2"
          >
            Email Address
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
              <Mail className="h-4 w-4" aria-hidden="true" />
            </div>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="student@university.edu"
              aria-invalid={Boolean(touched.email && errors.email)}
              aria-describedby={touched.email && errors.email ? 'email-error' : undefined}
              className={`w-full pl-11 pr-5 py-3.5 sm:py-4 rounded-2xl text-sm font-medium transition-all outline-none ${
                touched.email && errors.email
                  ? 'bg-red-50/80 border border-red-200 text-red-900 placeholder:text-red-300 focus:ring-4 focus:ring-red-500/10'
                  : 'bg-slate-50 border border-transparent text-slate-800 placeholder:text-slate-300 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
              }`}
            />
          </div>
          <AnimatePresence>
            {touched.email && errors.email && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                id="email-error"
                role="alert"
                className="mt-2 text-[11px] text-red-500 font-semibold flex items-center gap-1.5"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.email}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Phone Number */}
        <div>
          <label
            htmlFor="phoneNumber"
            className="block text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2"
          >
            Phone Number
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
              <Phone className="h-4 w-4" aria-hidden="true" />
            </div>
            <input
              type="tel"
              id="phoneNumber"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="+1 (555) 000-0000"
              aria-invalid={Boolean(touched.phoneNumber && errors.phoneNumber)}
              aria-describedby={touched.phoneNumber && errors.phoneNumber ? 'phoneNumber-error' : undefined}
              className={`w-full pl-11 pr-5 py-3.5 sm:py-4 rounded-2xl text-sm font-medium transition-all outline-none ${
                touched.phoneNumber && errors.phoneNumber
                  ? 'bg-red-50/80 border border-red-200 text-red-900 placeholder:text-red-300 focus:ring-4 focus:ring-red-500/10'
                  : 'bg-slate-50 border border-transparent text-slate-800 placeholder:text-slate-300 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
              }`}
            />
          </div>
          <AnimatePresence>
            {touched.phoneNumber && errors.phoneNumber && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                id="phoneNumber-error"
                role="alert"
                className="mt-2 text-[11px] text-red-500 font-semibold flex items-center gap-1.5"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.phoneNumber}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Grid for Age and Semester Marks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        {/* Age */}
        <div>
          <label
            htmlFor="age"
            className="block text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2"
          >
            Age
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
              <Calendar className="h-4 w-4" aria-hidden="true" />
            </div>
            <input
              type="number"
              id="age"
              name="age"
              min="10"
              max="100"
              value={formData.age}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="21"
              aria-invalid={Boolean(touched.age && errors.age)}
              aria-describedby={touched.age && errors.age ? 'age-error' : undefined}
              className={`w-full pl-11 pr-5 py-3.5 sm:py-4 rounded-2xl text-sm font-medium transition-all outline-none ${
                touched.age && errors.age
                  ? 'bg-red-50/80 border border-red-200 text-red-900 placeholder:text-red-300 focus:ring-4 focus:ring-red-500/10'
                  : 'bg-slate-50 border border-transparent text-slate-800 placeholder:text-slate-300 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
              }`}
            />
          </div>
          <AnimatePresence>
            {touched.age && errors.age && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                id="age-error"
                role="alert"
                className="mt-2 text-[11px] text-red-500 font-semibold flex items-center gap-1.5"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.age}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Semester Marks */}
        <div>
          <label
            htmlFor="semesterMarks"
            className="block text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2"
          >
            Semester Marks (%)
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </div>
            <input
              type="number"
              id="semesterMarks"
              name="semesterMarks"
              step="0.01"
              min="0"
              max="100"
              value={formData.semesterMarks}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="88.50"
              aria-invalid={Boolean(touched.semesterMarks && errors.semesterMarks)}
              aria-describedby={touched.semesterMarks && errors.semesterMarks ? 'semesterMarks-error' : undefined}
              className={`w-full pl-11 pr-10 py-3.5 sm:py-4 rounded-2xl text-sm font-medium transition-all outline-none ${
                touched.semesterMarks && errors.semesterMarks
                  ? 'bg-red-50/80 border border-red-200 text-red-900 placeholder:text-red-300 focus:ring-4 focus:ring-red-500/10'
                  : 'bg-slate-50 border border-transparent text-slate-800 placeholder:text-slate-300 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
              }`}
            />
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-xs font-bold text-slate-400">
              %
            </div>
          </div>
          <AnimatePresence>
            {touched.semesterMarks && errors.semesterMarks && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                id="semesterMarks-error"
                role="alert"
                className="mt-2 text-[11px] text-red-500 font-semibold flex items-center gap-1.5"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.semesterMarks}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-3">
        <button
          type="submit"
          id="submit-details-button"
          disabled={isSubmitting}
          className="w-full py-4 sm:py-5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-bold uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-blue-500/20 hover:shadow-blue-500/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Submitting to Webhook...</span>
            </span>
          ) : (
            <>
              <span>Submit Details</span>
              <Send className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
};
