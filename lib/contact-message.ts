export type ContactMessage = {
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export interface ContactMessageStore {
  save(message: ContactMessage): Promise<void>;
}
