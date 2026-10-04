import QuizGeniusLogo from "./QuizGeniusLogo";

export default function AuthBackdrop() {
  return (
    <div className="auth-backdrop" aria-hidden="true">
      {/* Soft glow lighting */}
      <div className="auth-backdrop-glow auth-glow-indigo" />
      <div className="auth-backdrop-glow auth-glow-violet" />
      <div className="auth-backdrop-glow auth-glow-cyan" />

      {/* Faded grid */}
      <div className="auth-backdrop-grid" />

      {/* Real QuizGenius logo reused from the navbar, as a watermark */}
      <div className="auth-watermark">
        <QuizGeniusLogo />
      </div>

      {/* Translucent abstract boxes */}
      <div className="auth-backdrop-box auth-box-1" />
      <div className="auth-backdrop-box auth-box-2" />
      <div className="auth-backdrop-box auth-box-3" />
    </div>
  );
}
