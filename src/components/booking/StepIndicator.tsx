const STEPS = ['Service', 'Details', 'Location', 'Schedule', 'Review & pay', 'Confirmed'];

export function StepIndicator({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-1 mb-8 overflow-x-auto" aria-label="Booking steps">
      {STEPS.map((label, i) => {
        const stepNum = i + 1;
        const state = stepNum < current ? 'done' : stepNum === current ? 'active' : 'pending';
        return (
          <li key={label} className="flex items-center gap-1 shrink-0">
            <span
              className={
                'flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold ' +
                (state === 'done'
                  ? 'bg-booker-blue text-white'
                  : state === 'active'
                  ? 'bg-booker-navy text-white'
                  : 'bg-booker-softblue text-booker-grey')
              }
              aria-current={state === 'active' ? 'step' : undefined}
            >
              {state === 'done' ? '✓' : stepNum}
            </span>
            <span className={'text-xs font-medium ' + (state === 'pending' ? 'text-booker-grey' : 'text-booker-navy')}>
              {label}
            </span>
            {i < STEPS.length - 1 && <span className="w-4 h-px bg-booker-softblue mx-1" />}
          </li>
        );
      })}
    </ol>
  );
}
