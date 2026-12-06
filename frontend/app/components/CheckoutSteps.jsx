const steps = ["Address", "Review", "Payment"];

export function CheckoutSteps({ current }) {
  const currentIndex = steps.indexOf(current);

  return (
    <nav aria-label="Checkout progress" className="mb-6 sm:mb-10">
      <ol className="flex items-center gap-2 text-xs font-medium text-market-muted sm:gap-4 sm:text-sm">
        {steps.map((step, index) => {
          const complete = index < currentIndex;
          const active = index === currentIndex;

          return (
            <li key={step} aria-current={active ? "step" : undefined} className={"flex items-center gap-2 sm:gap-3 " + (index > 0 ? "flex-1" : "")}>
              {index > 0 && <span aria-hidden="true" className={"h-px flex-1 " + (complete || active ? "bg-[#6f6451]" : "bg-[#d8d2c6]")} />}
              <span aria-hidden="true" className={"flex size-6 shrink-0 items-center justify-center rounded-full sm:size-8 " + (complete || active ? "bg-[#6f6451] text-white" : "bg-[#e6e1d8] text-market-muted")}>
                {complete ? "✓" : index + 1}
              </span>
              <span className={active ? "font-semibold text-foreground" : undefined}>{step}{complete && <span className="sr-only"> completed</span>}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
