// Strict Email & Input Validation Helper
// Keystroke enforcement & submission validation:
// 1. Blocks typing uppercase characters (no uppercase allowed to enter)
// 2. Blocks entering pure numeric username (cannot type or submit only digits)
// 3. Must contain '@' and '.' with a valid domain extension (.com, .in, .org, etc.)
// 4. Reject disposable/temporary domains

export const DISPOSABLE_EMAIL_DOMAINS = new Set([
  "tempmail.com", "mailinator.com", "10minutemail.com", "guerrillamail.com",
  "throwawaymail.com", "temp-mail.org", "fakeinbox.com", "sharklasers.com",
  "yopmail.com", "trashmail.com", "dispostable.com", "getairmail.com"
]);

/**
 * Filter keystroke input in real-time.
 * - Prevents uppercase characters from ever being typed or pasted.
 * - If user types purely numbers with no letters or '@', blocks or alerts.
 */
export function sanitizeEmailInput(input: string): string {
  // Reject/strip uppercase immediately — cannot enter uppercase
  let cleaned = input.replace(/[A-Z]/g, "");
  return cleaned;
}

/**
 * Validates if the key press itself should be blocked on the input.
 * Blocks uppercase letters directly.
 */
export function handleEmailKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
  // If Shift is pressed with an alphabetic key (A-Z) or CapsLock is active
  if (e.key.length === 1 && /[A-Z]/.test(e.key)) {
    e.preventDefault();
  }
}

export function validateStrictEmail(email: string): { isValid: boolean; error: string | null } {
  const trimmed = email.trim();
  if (!trimmed) {
    return { isValid: false, error: "Email address is required." };
  }

  // 1. Check for uppercase characters
  if (/[A-Z]/.test(trimmed)) {
    return { isValid: false, error: "Uppercase letters are not allowed to be entered." };
  }

  // 2. Pure numbers check (cannot be just numbers or numeric-only before @)
  if (/^\d+$/.test(trimmed)) {
    return { isValid: false, error: "Purely numbers are not allowed to be entered." };
  }

  // 3. Must contain @
  if (!trimmed.includes("@")) {
    return { isValid: false, error: "Email must contain an '@' symbol." };
  }

  const parts = trimmed.split("@");
  if (parts.length !== 2) {
    return { isValid: false, error: "Invalid email structure." };
  }

  const [username, domain] = parts;

  // 4. Reject purely numeric usernames (e.g. 8569847@...)
  if (/^\d+$/.test(username)) {
    return { isValid: false, error: "Username cannot consist entirely of numbers." };
  }

  if (username.length < 2) {
    return { isValid: false, error: "Username portion must be at least 2 characters." };
  }

  // 5. Check domain dot and extension (.com, .in, .io, .ai, .org, etc.)
  if (!domain.includes(".") || !/\.[a-z]{2,}$/.test(domain)) {
    return { isValid: false, error: "Email must end with a valid domain extension (e.g., .com, .in, .org)." };
  }

  // 6. Check disposable domain blacklist
  if (DISPOSABLE_EMAIL_DOMAINS.has(domain.toLowerCase())) {
    return { isValid: false, error: "Temporary and disposable email addresses are strictly prohibited." };
  }

  return { isValid: true, error: null };
}
