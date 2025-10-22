export interface NotificationService {
  sendRejectionEmail(
    referrerEmail: string,
    nomineeEmail: string
  ): Promise<void>;
}
