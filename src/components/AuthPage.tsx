import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  formatBrazilPhone,
  getPasswordChecks,
  loginAccount,
  registerAccount,
  validateEmail,
  validatePersonName,
  validatePhone,
  type AuthUser,
  type FieldErrors,
} from "../utils/auth";

export type AuthMode = "login" | "register";

export type AuthPageProps = {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onAuthSuccess: (user: AuthUser, mode: AuthMode) => void;
  onBack: () => void;
};

type AuthIconName =
  | "arrow"
  | "back"
  | "check"
  | "circle"
  | "eye"
  | "eyeOff"
  | "lock"
  | "mail"
  | "phone"
  | "shield"
  | "user";

function AuthIcon({ name, size = 16 }: { name: AuthIconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.85,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  const paths: Record<AuthIconName, ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h13" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    back: (
      <>
        <path d="M19 12H5" />
        <path d="m11 18-6-6 6-6" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8.5 12.2 2.4 2.4 4.8-5" />
      </>
    ),
    circle: <circle cx="12" cy="12" r="8" />,
    eye: (
      <>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    eyeOff: (
      <>
        <path d="M10.7 5.1A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.3" />
        <path d="M6.6 6.6A17.7 17.7 0 0 0 2 12s3.5 7 10 7a10.6 10.6 0 0 0 5.4-1.5" />
        <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        <path d="m3 3 18 18" />
      </>
    ),
    lock: (
      <>
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    phone: (
      <path d="M6.5 4h3l1.5 4-2 1.5a13 13 0 0 0 5.5 5.5l1.5-2 4 1.5v3c0 1-1 2-3 2C10.4 19.5 4.5 13.6 4.5 7c0-2 1-3 2-3Z" />
    ),
    shield: (
      <>
        <path d="M12 3 4.5 6v5.5c0 4.4 3 7.8 7.5 9.5 4.5-1.7 7.5-5.1 7.5-9.5V6z" />
        <path d="M12 8v5" />
        <path d="M12 16.5h.01" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="3.2" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </>
    ),
  };
  return <svg {...common}>{paths[name]}</svg>;
}

const PASSWORD_RULES = [
  { key: "minLength" as const, label: "Pelo menos 8 caracteres" },
  { key: "upper" as const, label: "Uma letra maiúscula (A–Z)" },
  { key: "lower" as const, label: "Uma letra minúscula (a–z)" },
  { key: "number" as const, label: "Um número (0–9)" },
  { key: "special" as const, label: "Um símbolo (ex.: ! @ # $ %)" },
];

export function AuthPage({
  mode,
  onModeChange,
  onAuthSuccess,
  onBack,
}: AuthPageProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";

  useEffect(() => {
    setErrors({});
    setFormError("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirm(false);
  }, [mode]);

  const passwordChecks = useMemo(() => getPasswordChecks(password), [password]);

  const strengthInfo = useMemo(() => {
    if (!password) return { label: "", tone: "" };
    if (passwordChecks.score <= 2) return { label: "Fraca", tone: "weak" };
    if (passwordChecks.score <= 4) return { label: "Média", tone: "medium" };
    return { label: "Forte", tone: "strong" };
  }, [password, passwordChecks.score]);

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const clearFieldError = (field: keyof FieldErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (formError) setFormError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setFormError("");
    setErrors({});
    setSubmitting(true);

    try {
      if (isRegister) {
        const result = await registerAccount({
          name,
          email,
          password,
          confirmPassword,
          contactName,
          contactPhone,
        });
        if (!result.ok) {
          setFormError(result.error);
          if (result.fieldErrors) setErrors(result.fieldErrors);
          return;
        }
        onAuthSuccess(result.user, "register");
      } else {
        const result = await loginAccount(email, password);
        if (!result.ok) {
          setFormError(result.error);
          if (result.fieldErrors) setErrors(result.fieldErrors);
          return;
        }
        onAuthSuccess(result.user, "login");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-top">
        <button className="back-link" type="button" onClick={onBack}>
          <AuthIcon name="back" size={16} /> Voltar para o guia
        </button>
      </div>

      <section className="auth-shell">
        <aside className="auth-aside">
          <div className="auth-aside-badge">
            <span /> Conta educativa GuIA Vital
          </div>
          <h1>
            {isRegister
              ? "Salve seu progresso e tenha quem ajudar por perto."
              : "Que bom ter você de volta."}
          </h1>
          <p>
            {isRegister
              ? "Cada conta guarda os protocolos concluídos e o contato de confiança pronto para ligar na faixa rápida do chat."
              : "Entre com seu e-mail e senha para retomar sua trilha de primeiros socorros e manter seu contato de confiança acessível."}
          </p>

          <ul className="auth-benefits">
            <li>
              <AuthIcon name="check" size={18} />
              <span>Progresso de estudo separado por conta</span>
            </li>
            <li>
              <AuthIcon name="phone" size={18} />
              <span>Contato de confiança integrado ao chat da guIA</span>
            </li>
            <li>
              <AuthIcon name="lock" size={18} />
              <span>Senha validada com força e confirmação</span>
            </li>
          </ul>

          <div className="auth-emergency-box">
            <AuthIcon name="shield" size={19} />
            <div>
              <strong>Precisa de ajuda agora?</strong>
              <p>
                Você não precisa entrar na conta para consultar protocolos ou ligar para{" "}
                <a href="tel:192">SAMU 192</a> e <a href="tel:193">Bombeiros 193</a>.
              </p>
            </div>
          </div>
        </aside>

        <div className="auth-card">
          <div className="auth-tabs" role="tablist" aria-label="Acesso à conta">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              className={!isRegister ? "active" : ""}
              onClick={() => onModeChange("login")}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              className={isRegister ? "active" : ""}
              onClick={() => onModeChange("register")}
            >
              Criar conta
            </button>
          </div>

          <div className="auth-card-heading">
            <span className="section-kicker">
              {isRegister ? "Novo cadastro" : "Acessar conta"}
            </span>
            <h2>{isRegister ? "Crie sua conta gratuita" : "Entre na sua conta"}</h2>
          </div>

          {formError && (
            <div className="auth-alert" role="alert">
              <AuthIcon name="shield" size={16} />
              <span>{formError}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
            {isRegister && (
              <div className="auth-field">
                <div className="auth-label-row">
                  <label htmlFor="auth-name">Seu nome</label>
                  <span className="auth-counter">
                    {name.length}/{NAME_MAX_LENGTH}
                  </span>
                </div>
                <div className={`auth-input-wrap ${errors.name ? "has-error" : ""}`}>
                  <AuthIcon name="user" size={16} />
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    maxLength={NAME_MAX_LENGTH}
                    required
                    placeholder="Ex.: Ana Paula Souza"
                    value={name}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "auth-name-err" : undefined}
                    onChange={(event) => {
                      setName(event.target.value.slice(0, NAME_MAX_LENGTH));
                      clearFieldError("name");
                    }}
                    onBlur={() => {
                      if (!name) return;
                      const err = validatePersonName(name, "seu nome");
                      if (err) setErrors((prev) => ({ ...prev, name: err }));
                    }}
                  />
                </div>
                {errors.name && (
                  <small className="auth-field-error" id="auth-name-err">
                    {errors.name}
                  </small>
                )}
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="auth-email">E-mail</label>
              <div className={`auth-input-wrap ${errors.email ? "has-error" : ""}`}>
                <AuthIcon name="mail" size={16} />
                <input
                  id="auth-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={EMAIL_MAX_LENGTH}
                  required
                  placeholder="voce@exemplo.com"
                  value={email}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "auth-email-err" : undefined}
                  onChange={(event) => {
                    setEmail(event.target.value.slice(0, EMAIL_MAX_LENGTH));
                    clearFieldError("email");
                  }}
                  onBlur={() => {
                    if (!email) return;
                    const err = validateEmail(email);
                    if (err) setErrors((prev) => ({ ...prev, email: err }));
                  }}
                />
              </div>
              {errors.email && (
                <small className="auth-field-error" id="auth-email-err">
                  {errors.email}
                </small>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="auth-password">
                {isRegister ? "Crie uma senha forte" : "Senha"}
              </label>
              <div className={`auth-input-wrap ${errors.password ? "has-error" : ""}`}>
                <AuthIcon name="lock" size={16} />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  minLength={isRegister ? 8 : undefined}
                  required
                  placeholder={isRegister ? "Ex.: Guia@2026" : "Digite sua senha"}
                  value={password}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password
                      ? "auth-password-err"
                      : isRegister
                        ? "auth-password-rules"
                        : undefined
                  }
                  onChange={(event) => {
                    setPassword(event.target.value);
                    clearFieldError("password");
                  }}
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  <AuthIcon name={showPassword ? "eyeOff" : "eye"} size={16} />
                </button>
              </div>
              {errors.password && (
                <small className="auth-field-error" id="auth-password-err">
                  {errors.password}
                </small>
              )}

              {isRegister && (
                <div className="auth-password-meter" id="auth-password-rules">
                  <div className="auth-strength-top">
                    <span>Força da senha</span>
                    <strong className={strengthInfo.tone} aria-live="polite">
                      {strengthInfo.label || "Digite uma senha"}
                    </strong>
                  </div>
                  <div className="auth-strength-bars" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((step) => (
                      <span
                        key={step}
                        className={
                          passwordChecks.score >= step ? strengthInfo.tone : ""
                        }
                      />
                    ))}
                  </div>
                  <ul className="auth-rules-list">
                    {PASSWORD_RULES.map((rule) => {
                      const met = passwordChecks[rule.key];
                      return (
                        <li key={rule.key} className={met ? "met" : ""}>
                          <AuthIcon name={met ? "check" : "circle"} size={13} />
                          <span>{rule.label}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            {isRegister && (
              <>
                <div className="auth-field">
                  <label htmlFor="auth-confirm-password">Confirmar senha</label>
                  <div
                    className={`auth-input-wrap ${
                      errors.confirmPassword || passwordsMismatch
                        ? "has-error"
                        : passwordsMatch
                          ? "has-success"
                          : ""
                    }`}
                  >
                    <AuthIcon name="lock" size={16} />
                    <input
                      id="auth-confirm-password"
                      type={showConfirm ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      placeholder="Repita a senha criada"
                      value={confirmPassword}
                      aria-invalid={Boolean(errors.confirmPassword || passwordsMismatch)}
                      aria-describedby="auth-confirm-hint"
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        clearFieldError("confirmPassword");
                      }}
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      aria-label={showConfirm ? "Ocultar confirmação" : "Mostrar confirmação"}
                      aria-pressed={showConfirm}
                      onClick={() => setShowConfirm((prev) => !prev)}
                    >
                      <AuthIcon name={showConfirm ? "eyeOff" : "eye"} size={16} />
                    </button>
                  </div>
                  {errors.confirmPassword ? (
                    <small className="auth-field-error" id="auth-confirm-hint">
                      {errors.confirmPassword}
                    </small>
                  ) : passwordsMismatch ? (
                    <small className="auth-field-error" id="auth-confirm-hint">
                      As senhas ainda não coincidem.
                    </small>
                  ) : passwordsMatch ? (
                    <small className="auth-field-ok" id="auth-confirm-hint">
                      As senhas coincidem.
                    </small>
                  ) : null}
                </div>

                <div className="auth-divider">
                  <span>Contato de confiança</span>
                </div>
                <p className="auth-section-note">
                  Salvo na sua conta para ligar rápido pelo chat. O GuIA Vital nunca liga
                  automaticamente.
                </p>

                <div className="auth-contact-grid">
                  <div className="auth-field">
                    <div className="auth-label-row">
                      <label htmlFor="auth-contact-name">Nome da pessoa</label>
                      <span className="auth-counter">
                        {contactName.length}/{NAME_MAX_LENGTH}
                      </span>
                    </div>
                    <div
                      className={`auth-input-wrap ${errors.contactName ? "has-error" : ""}`}
                    >
                      <AuthIcon name="user" size={16} />
                      <input
                        id="auth-contact-name"
                        type="text"
                        autoComplete="off"
                        maxLength={NAME_MAX_LENGTH}
                        required
                        placeholder="Ex.: Maria da Silva"
                        value={contactName}
                        aria-invalid={Boolean(errors.contactName)}
                        aria-describedby={
                          errors.contactName ? "auth-contact-name-err" : undefined
                        }
                        onChange={(event) => {
                          setContactName(event.target.value.slice(0, NAME_MAX_LENGTH));
                          clearFieldError("contactName");
                        }}
                        onBlur={() => {
                          if (!contactName) return;
                          const err = validatePersonName(
                            contactName,
                            "o nome do contato de confiança",
                          );
                          if (err) setErrors((prev) => ({ ...prev, contactName: err }));
                        }}
                      />
                    </div>
                    {errors.contactName && (
                      <small className="auth-field-error" id="auth-contact-name-err">
                        {errors.contactName}
                      </small>
                    )}
                  </div>

                  <div className="auth-field">
                    <label htmlFor="auth-contact-phone">Celular de confiança</label>
                    <div
                      className={`auth-input-wrap ${errors.contactPhone ? "has-error" : ""}`}
                    >
                      <AuthIcon name="phone" size={16} />
                      <input
                        id="auth-contact-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="off"
                        maxLength={15}
                        required
                        placeholder="(11) 99999-9999"
                        value={contactPhone}
                        aria-invalid={Boolean(errors.contactPhone)}
                        aria-describedby={
                          errors.contactPhone ? "auth-contact-phone-err" : undefined
                        }
                        onChange={(event) => {
                          setContactPhone(formatBrazilPhone(event.target.value));
                          clearFieldError("contactPhone");
                        }}
                        onBlur={() => {
                          if (!contactPhone) return;
                          const err = validatePhone(contactPhone);
                          if (err) setErrors((prev) => ({ ...prev, contactPhone: err }));
                        }}
                      />
                    </div>
                    {errors.contactPhone && (
                      <small className="auth-field-error" id="auth-contact-phone-err">
                        {errors.contactPhone}
                      </small>
                    )}
                  </div>
                </div>
              </>
            )}

            <button className="auth-submit" type="submit" disabled={submitting}>
              {submitting
                ? "Verificando..."
                : isRegister
                  ? "Criar conta e entrar"
                  : "Entrar na minha conta"}
              {!submitting && <AuthIcon name="arrow" size={17} />}
            </button>

            <p className="auth-switch">
              {isRegister ? "Já tem uma conta?" : "Ainda não tem uma conta?"}{" "}
              <button
                type="button"
                onClick={() => onModeChange(isRegister ? "login" : "register")}
              >
                {isRegister ? "Entrar agora" : "Criar conta gratuita"}
              </button>
            </p>

            <small className="auth-local-note">
              <AuthIcon name="lock" size={12} /> Versão educativa: conta e progresso ficam
              salvos localmente neste navegador.
            </small>
          </form>
        </div>
      </section>
    </main>
  );
}