export interface StudentFormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  age: string;
  semesterMarks: string;
}

export interface FormErrors {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  age?: string;
  semesterMarks?: string;
}

export interface SubmissionResult {
  data: StudentFormData;
  submittedAt: string;
  webhookDelivered?: boolean;
  webhookStatus?: number | null;
  warning?: string | null;
}
