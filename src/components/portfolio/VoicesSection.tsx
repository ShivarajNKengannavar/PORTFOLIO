interface Voice {
  quote: string;
  name: string;
  /** How they know you, such as "Student, B.Tech CSE" or "Manager, SHLR Technosoft". */
  role: string;
}

/**
 * Real quotes only, each used with the person's permission.
 * The section stays off the page until there is at least one.
 *
 * Example: { quote: "What they said.", name: "Their name", role: "How they know you" },
 */
const voices: Voice[] = [];

const VoicesSection = () => {
  if (voices.length === 0) return null;
  const [first, ...rest] = voices;

  return (
    <section id="voices" aria-labelledby="voices-title" className="bg-[#ff9d22] px-6 py-20 text-[#1a0d02] md:py-32">
      <div className="mx-auto max-w-6xl">
        <h2 id="voices-title" className="text-xl md:text-2xl">
          From people I have worked with
        </h2>
        <figure className="mt-6">
          <blockquote className="text-[clamp(2.1rem,5.6vw,5rem)] leading-[1.02] tracking-tight">
            “{first.quote}”
          </blockquote>
          <figcaption className="mt-6 text-lg md:text-xl">
            {first.name}, {first.role}
          </figcaption>
        </figure>
        {rest.length > 0 && (
          <div className="mt-16 grid gap-12 md:grid-cols-2 md:gap-16">
            {rest.map((voice) => (
              <figure key={voice.name}>
                <blockquote className="text-2xl leading-tight md:text-3xl">“{voice.quote}”</blockquote>
                <figcaption className="mt-4 text-lg">
                  {voice.name}, {voice.role}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default VoicesSection;
