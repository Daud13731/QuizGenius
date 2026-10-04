type QuizGeniusLogoProps = {
  className?: string;
};

export default function QuizGeniusLogo({ className = "" }: QuizGeniusLogoProps) {
  return (
    <span className={`flex shrink-0 items-center gap-2.5 sm:gap-3 ${className}`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] shadow-lg shadow-indigo-500/20">
        <svg
          className="h-5 w-5 text-white"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
          />
        </svg>
      </span>
      <span className="whitespace-nowrap bg-gradient-to-r from-[#6366F1] via-[#8B5CF6] to-cyan-400 bg-clip-text text-xl font-bold text-transparent sm:text-2xl">
        QuizGenius
      </span>
    </span>
  );
}
