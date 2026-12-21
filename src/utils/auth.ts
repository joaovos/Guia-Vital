export type Contact = {
  name: string;
  phone: string;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  contact: Contact;
  completed: string[];
  createdAt: string;
};

type HashAlgo = "pbkdf2" | "local-fallback";

type StoredAccount = AuthUser & {
  passwordHash: string;
  passwordSalt: string;
  hashAlgo: HashAlgo;
};

export type PasswordChecks = {
  minLength: boolean;
  upper: boolean;
  lower: boolean;
  number: boolean;
  special: boolean;
  score: number;
  isStrong: boolean;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  contactName: string;
  contactPhone: string;
};

export type FieldErrors = Partial<Record<keyof RegisterInput | "form", string>>;

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string; fieldErrors?: FieldErrors };

export const NAME_MAX_LENGTH = 50;
export const EMAIL_MAX_LENGTH = 120;

const USERS_STORAGE_KEY = "guiavital-users";
const SESSION_STORAGE_KEY = "guiavital-session";
const CONTACT_STORAGE_KEY = "guiavital-contact";
const GUEST_CONTACT_STORAGE_KEY = "guiavital-guest-contact";
const CONTACT_UPDATED_EVENT = "guiavital-contact-updated";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function formatBrazilPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits ? `(${digits}` : "";
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function phoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function validatePersonName(value: string, label: string): string {
  const trimmed = value.trim();
  if (!trimmed) return `Informe ${label}.`;
  if (trimmed.length < 2) return `${label.charAt(0).toUpperCase() + label.slice(1)} deve ter pelo menos 2 caracteres.`;
  if (trimmed.length > NAME_MAX_LENGTH) return `${label.charAt(0).toUpperCase() + label.slice(1)} deve ter no máximo ${NAME_MAX_LENGTH} caracteres.`;
  return "";
}

export function validateEmail(value: string): string {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return "Informe seu e-mail.";
  if (normalized.length > EMAIL_MAX_LENGTH) return `Use um e-mail com no máximo ${EMAIL_MAX_LENGTH} caracteres.`;
  if (normalized.includes("..") || !EMAIL_REGEX.test(normalized)) {
    return "Informe um e-mail válido (ex.: nome@dominio.com).";
  }
  const [localPart] = normalized.split("@");
  if (!localPart || localPart.startsWith(".") || localPart.endsWith(".")) {
    return "Informe um e-mail válido (ex.: nome@dominio.com).";
  }
  return "";
}

export function getPasswordChecks(password: string): PasswordChecks {
  const minLength = password.length >= 8;
  const upper = /[A-Z]/.test(password);
  const lower = /[a-z]/.test(password);
  const number = /\d/.test(password);
  const special = /[^A-Za-z0-9]/.test(password);
  const score = [minLength, upper, lower, number, special].filter(Boolean).length;
  return {
    minLength,
    upper,
    lower,
    number,
    special,
    score,
    isStrong: score === 5,
  };
}

export function validatePhone(value: string): string {
  const digits = phoneDigits(value);
  if (!digits) return "Informe o celular do contato de confiança.";
  if (digits.length !== 11) {
    return "Informe um celular brasileiro completo: (11) 99999-9999.";
  }
  return "";
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string): Uint8Array {
  const length = Math.floor(hex.length / 2);
  const out = new Uint8Array(new ArrayBuffer(length));
  for (let i = 0; i < length; i += 1) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function createSaltHex(): string {
  const bytes = new Uint8Array(new ArrayBuffer(16));
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytesToHex(bytes);
}

function createAccountId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `u-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function fallbackHash(password: string, saltHex: string): string {
  // Usado apenas quando o navegador abre em HTTP sem Web Crypto (ex.: teste por IP local).
  const input = `${saltHex}::${password}::guiavital`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, "0")}${(h1 >>> 0).toString(16).padStart(8, "0")}`;
}

async function hashPassword(
  password: string,
  saltHex: string,
  preferredAlgo?: HashAlgo,
): Promise<{ hash: string; algo: HashAlgo }> {
  const canUseSubtle = typeof crypto !== "undefined" && Boolean(crypto.subtle);
  const algo: HashAlgo = preferredAlgo ?? (canUseSubtle ? "pbkdf2" : "local-fallback");

  if (algo === "pbkdf2" && canUseSubtle) {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      toArrayBuffer(encoder.encode(password)),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    const derived = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: toArrayBuffer(hexToBytes(saltHex)),
        iterations: 100000,
        hash: "SHA-256",
      },
      keyMaterial,
      256,
    );
    return { hash: bytesToHex(new Uint8Array(derived)), algo: "pbkdf2" };
  }

  return { hash: fallbackHash(password, saltHex), algo: "local-fallback" };
}

function readAccounts(): StoredAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StoredAccount =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.email === "string" &&
        typeof item.name === "string" &&
        typeof item.passwordHash === "string" &&
        typeof item.passwordSalt === "string",
    );
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(accounts));
}

function toPublicUser(account: StoredAccount): AuthUser {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    contact: {
      name: typeof account.contact?.name === "string" ? account.contact.name : "",
      phone: typeof account.contact?.phone === "string" ? account.contact.phone : "",
    },
    completed: Array.isArray(account.completed) ? account.completed : [],
    createdAt: account.createdAt,
  };
}

function saveSession(userId: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ userId }));
}

export function getCurrentUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const rawSession = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!rawSession) return null;
    const session = JSON.parse(rawSession) as { userId?: unknown };
    if (typeof session.userId !== "string") return null;
    const found = readAccounts().find((acc) => acc.id === session.userId);
    return found ? toPublicUser(found) : null;
  } catch {
    return null;
  }
}

export async function registerAccount(input: RegisterInput): Promise<AuthResult> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const contactName = input.contactName.trim();
  const contactPhone = formatBrazilPhone(input.contactPhone);

  const fieldErrors: FieldErrors = {};
  const nameErr = validatePersonName(name, "seu nome");
  if (nameErr) fieldErrors.name = nameErr;

  const emailErr = validateEmail(email);
  if (emailErr) fieldErrors.email = emailErr;

  const passwordChecks = getPasswordChecks(input.password);
  if (!input.password) {
    fieldErrors.password = "Crie uma senha.";
  } else if (!passwordChecks.isStrong) {
    fieldErrors.password =
      "A senha deve ter no mínimo 8 caracteres, com maiúscula, minúscula, número e símbolo.";
  }

  if (!input.confirmPassword) {
    fieldErrors.confirmPassword = "Confirme sua senha.";
  } else if (input.password !== input.confirmPassword) {
    fieldErrors.confirmPassword = "As senhas não são iguais.";
  }

  const contactNameErr = validatePersonName(contactName, "o nome do contato de confiança");
  if (contactNameErr) fieldErrors.contactName = contactNameErr;

  const contactPhoneErr = validatePhone(contactPhone);
  if (contactPhoneErr) fieldErrors.contactPhone = contactPhoneErr;

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Revise os campos destacados antes de continuar.",
      fieldErrors,
    };
  }

  const accounts = readAccounts();
  if (accounts.some((acc) => acc.email.toLowerCase() === email)) {
    return {
      ok: false,
      error: "Já existe uma conta cadastrada com este e-mail.",
      fieldErrors: { email: "Este e-mail já está em uso. Tente entrar." },
    };
  }

  const salt = createSaltHex();
  const { hash, algo } = await hashPassword(input.password, salt);

  const newAccount: StoredAccount = {
    id: createAccountId(),
    name,
    email,
    contact: { name: contactName, phone: contactPhone },
    completed: [],
    createdAt: new Date().toISOString(),
    passwordHash: hash,
    passwordSalt: salt,
    hashAlgo: algo,
  };

  writeAccounts([...accounts, newAccount]);
  saveSession(newAccount.id);
  return { ok: true, user: toPublicUser(newAccount) };
}

export async function loginAccount(emailRaw: string, password: string): Promise<AuthResult> {
  const email = emailRaw.trim().toLowerCase();
  const fieldErrors: FieldErrors = {};

  const emailErr = validateEmail(email);
  if (emailErr) fieldErrors.email = emailErr;
  if (!password) fieldErrors.password = "Informe sua senha.";

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Preencha seu e-mail e sua senha corretamente.",
      fieldErrors,
    };
  }

  const account = readAccounts().find((acc) => acc.email.toLowerCase() === email);
  if (!account) {
    return {
      ok: false,
      error: "E-mail ou senha incorretos.",
      fieldErrors: { form: "E-mail ou senha incorretos." },
    };
  }

  const { hash } = await hashPassword(password, account.passwordSalt, account.hashAlgo);
  if (hash !== account.passwordHash) {
    return {
      ok: false,
      error: "E-mail ou senha incorretos.",
      fieldErrors: { form: "E-mail ou senha incorretos." },
    };
  }

  saveSession(account.id);
  return { ok: true, user: toPublicUser(account) };
}

export function logoutUser(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
}

export function updateUserProgress(userId: string, completed: string[]): AuthUser | null {
  const accounts = readAccounts();
  const index = accounts.findIndex((acc) => acc.id === userId);
  if (index === -1) return null;
  accounts[index] = { ...accounts[index], completed: Array.from(new Set(completed)) };
  writeAccounts(accounts);
  return toPublicUser(accounts[index]);
}

export function updateUserContact(userId: string, contact: Contact): AuthUser | null {
  const accounts = readAccounts();
  const index = accounts.findIndex((acc) => acc.id === userId);
  if (index === -1) return null;
  accounts[index] = { ...accounts[index], contact: { ...contact } };
  writeAccounts(accounts);
  return toPublicUser(accounts[index]);
}

export function loadGuestContact(): Contact {
  if (typeof window === "undefined") return { name: "", phone: "" };
  try {
    const raw =
      window.localStorage.getItem(GUEST_CONTACT_STORAGE_KEY) ||
      window.localStorage.getItem(CONTACT_STORAGE_KEY);
    if (!raw) return { name: "", phone: "" };
    const parsed = JSON.parse(raw) as { name?: unknown; phone?: unknown };
    return {
      name: typeof parsed.name === "string" ? parsed.name.slice(0, NAME_MAX_LENGTH) : "",
      phone: typeof parsed.phone === "string" ? formatBrazilPhone(parsed.phone) : "",
    };
  } catch {
    return { name: "", phone: "" };
  }
}

export function saveGuestContact(contact: Contact): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(GUEST_CONTACT_STORAGE_KEY, JSON.stringify(contact));
}

export function syncActiveChatContact(contact: Contact): void {
  if (typeof window === "undefined") return;
  if (phoneDigits(contact.phone).length === 11) {
    window.localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(contact));
  } else {
    window.localStorage.removeItem(CONTACT_STORAGE_KEY);
  }
  window.dispatchEvent(new Event(CONTACT_UPDATED_EVENT));
}