export default function SafetyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl md:text-4xl font-semibold text-booker-navy">Safety &amp; trust</h1>
      <p className="text-booker-grey">
        Every Booker who accepts laundry jobs on the live platform has completed identity verification and a
        background check before their first booking. We only describe a Booker Pro as background checked once that
        check has actually been completed and recorded - never automatically.
      </p>
      <div className="card p-6">
        <h2 className="font-semibold text-booker-navy">Before a Booker Pro can accept jobs</h2>
        <ul className="mt-2 text-sm text-booker-grey list-disc pl-5 space-y-1">
          <li>Identity verification against government issued ID</li>
          <li>Proof of address</li>
          <li>References</li>
          <li>Background screening consent and completed check</li>
          <li>Certificates or licences, for categories that require them</li>
        </ul>
      </div>
      <div className="card p-6">
        <h2 className="font-semibold text-booker-navy">Higher safeguards for Booker Care</h2>
        <p className="text-sm text-booker-grey mt-2">
          Babysitting, elder support, pet sitting, tutoring and driving require stronger safeguards: emergency
          contacts, admin approval before any access, and no instant approval. See our{' '}
          <a href="/safeguarding" className="underline text-booker-blue">safeguarding policy</a>.
        </p>
      </div>
      <p className="text-xs text-booker-grey">
        If something feels wrong during a booking, use the in-app report button or contact support immediately.
      </p>
    </div>
  );
}
