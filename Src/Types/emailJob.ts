export type EmailJobData = {
  "verify-email": {
    email: string;
    token: string;
    expiresIn: number;
    fullName: string;
  };

  "password-reset": {
    email: string;
    token: string;
    expiresIn: number;
    fullName: string;
  };

  "organization-invitation": {
    email: string;
    token: string;
    expiresIn: number;
    organizationName: string;
    role: any;
  };
};

export type EmailJobName = keyof EmailJobData;
