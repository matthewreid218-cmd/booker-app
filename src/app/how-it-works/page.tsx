const STEPS = [
  { title: 'Choose a service', body: 'Start with Booker Laundry. See real starting prices before you book anything.' },
  { title: 'Tell us the details', body: 'Loads, pressing, bulky items, express, or baby and sensitive care - only what applies to you.' },
  { title: 'Pick your pickup location and time', body: 'Real available slots based on Booker availability in your parish.' },
  { title: 'A verified Booker is matched', body: 'We match on skill, verification, rating and distance using a transparent scoring method.' },
  { title: 'Track every step', body: 'From pickup through wash, dry, fold and delivery, with status updates the whole way.' },
  { title: 'Rate your experience', body: 'Your review shapes that Booker\u2019s ongoing performance score.' },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <h1 className="font-display text-3xl md:text-4xl font-semibold text-booker-navy">How Booker works</h1>
      <ol className="mt-8 space-y-6">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span className="font-display text-2xl text-booker-softblue font-semibold w-8 shrink-0">{i + 1}</span>
            <div>
              <h2 className="font-semibold text-booker-navy">{s.title}</h2>
              <p className="text-sm text-booker-grey mt-1">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
