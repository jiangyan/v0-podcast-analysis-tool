import { useI18n } from "@/lib/i18n"

type WorkflowStep = "upload" | "transcribe" | "analyze" | "results"

interface StepIndicatorProps {
  currentStep: WorkflowStep
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  const { t } = useI18n()

  const steps = [
    { id: "upload", name: t("step.upload"), description: t("step.upload.desc") },
    { id: "transcribe", name: t("step.transcribe"), description: t("step.transcribe.desc") },
    { id: "analyze", name: t("step.analyze"), description: t("step.analyze.desc") },
    { id: "results", name: t("step.results"), description: t("step.results.desc") },
  ]

  const currentIndex = steps.findIndex((step) => step.id === currentStep)

  return (
    <nav aria-label="Progress">
      <ol className="flex items-center gap-2">
        {steps.map((step, index) => {
          const isActive = step.id === currentStep
          const isCompleted = index < currentIndex

          return (
            <li key={step.id} className="flex items-center gap-2 flex-1">
              <div className="flex items-center gap-3 flex-1">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? "border-primary bg-primary text-primary-foreground"
                      : isCompleted
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-muted bg-muted text-muted-foreground"
                  }`}
                >
                  {isCompleted ? "✓" : index + 1}
                </div>
                <div className="flex-1">
                  <p
                    className={`text-sm font-medium ${
                      isActive || isCompleted ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {step.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{step.description}</p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className={`h-0.5 w-full ${isCompleted ? "bg-primary" : "bg-muted"}`} />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
