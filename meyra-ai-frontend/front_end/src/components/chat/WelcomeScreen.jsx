import Icon from '../Icon';
import LogoMark from '../LogoMark';

// Prompts and copy from the Stitch welcome design.
// `webSearch: true` routes the next message through the web-search endpoint.
const PROMPTS = [
  {
    icon: 'description',
    title: 'Summarize a PDF document.',
    description: 'Extract key insights, clauses, and takeaways from any file.',
  },
  {
    icon: 'travel_explore',
    title: 'Research something on the web.',
    description: 'Synthesize current sources with clear, verifiable citations.',
    webSearch: true,
  },
  {
    icon: 'psychology',
    title: 'Explain a complex topic.',
    description: 'Break down technical systems or research into plain language.',
  },
  {
    icon: 'lightbulb',
    title: 'Help me understand a concept.',
    description: 'Walk through step-by-step reasoning with concrete examples.',
  },
];

export default function WelcomeScreen({ onPickPrompt }) {
  return (
    <div className="w-full max-w-chat-max mx-auto flex flex-col items-center text-center gap-xl">
      <div className="flex flex-col items-center gap-md">
        <div className="w-11 h-11 rounded-lg bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant">
          <LogoMark size={22} strokeWidth={1.75} />
        </div>
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
          Hello, welcome to MEYRA.
        </h1>
        <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
          What would you like to explore today?
        </p>
      </div>

      <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-sm sm:gap-md text-left">
        {PROMPTS.map((p) => (
          <button
            key={p.title}
            type="button"
            onClick={() => onPickPrompt(p)}
            className="h-full text-left p-md sm:p-lg rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low hover:border-light-outline dark:hover:border-dark-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change flex flex-col gap-xs"
          >
            <div className="flex items-center gap-md sm:gap-sm text-light-primary dark:text-dark-primary">
              <Icon name={p.icon} className="text-[18px] shrink-0" />
              <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">{p.title}</span>
            </div>
            <p className="hidden sm:block font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
              {p.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
