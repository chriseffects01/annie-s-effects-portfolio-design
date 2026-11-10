export type ContactPayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export type ContactRequestPayload = ContactPayload & {
  website: string;
};

export type PendingContactSubmission = ContactRequestPayload;

export type ContactToastState = {
  kind: "success" | "error";
  message: string;
};
