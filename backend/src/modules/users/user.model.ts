
export interface UpdateUserInput {
  name?: string;
  email?: string;
}

export interface UserValidationResult {
  success: boolean;
  data?: UpdateUserInput;
  errors?: string[];
}
