import { CheckCircle2 } from "lucide-react";
export function TopUpStepper({ currentStep, steps, compact = false }) {
    return (<div className={compact ? "space-y-1.5" : "grid gap-2 sm:grid-cols-3"}>
      {steps.map((step) => {
            const isComplete = currentStep > step.id;
            const isCurrent = currentStep === step.id;
            return (<div key={step.id} className={`transition ${isCurrent
                    ? "rounded-xl border border-indigo-200 bg-[linear-gradient(180deg,#eef2ff,#ffffff)] shadow-[0_8px_18px_rgba(79,70,229,0.08)]"
                    : isComplete
                        ? "rounded-xl border border-emerald-200 bg-emerald-50"
                        : "rounded-xl border border-slate-200 bg-white"}`}>
            <div className={`flex items-center gap-2.5 ${compact ? "px-2.5 py-2" : "px-3 py-3"}`}>
              <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${isComplete
                    ? "bg-emerald-600 text-white"
                    : isCurrent
                        ? "bg-[var(--primary)] text-white"
                        : "bg-slate-100 text-slate-500"}`}>
                {isComplete ? <CheckCircle2 className="h-4 w-4"/> : step.id}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-5 text-slate-950">{step.title}</p>
                <p className={`${compact ? "hidden" : "mt-1"} text-xs leading-5 text-slate-600`}>
                  {step.description}
                </p>
              </div>
            </div>
          </div>);
        })}
    </div>);
}
