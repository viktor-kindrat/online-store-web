const passwords = new Map<string, string>();

function keyFor(email: string): string {
  return email.trim().toLowerCase();
}

export const registrationPasswordMemory = {
  remember(email: string, password: string): void {
    passwords.set(keyFor(email), password);
  },
  recall(email: string): string | undefined {
    return passwords.get(keyFor(email));
  },
  forget(email: string): void {
    passwords.delete(keyFor(email));
  },
};
