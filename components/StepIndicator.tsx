'use client';

interface StepIndicatorProps {
  currentStep: number;
}

const steps = [
  { id: 1, name: 'Select Users', description: 'Choose users from the table' },
  { id: 2, name: 'Generate Messages', description: 'AI generates personalized messages' },
  { id: 3, name: 'Review & Approve', description: 'Review and approve messages' },
  { id: 4, name: 'Send', description: 'Messages are sent' },
];

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="mb-8">
      <nav aria-label="Progress">
        <ol className="flex items-center">
          {steps.map((step, stepIdx) => (
            <li key={step.id} className={`${stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20' : ''} relative`}>
              {stepIdx !== steps.length - 1 ? (
                <div
                  className={`absolute inset-0 flex items-center ${
                    stepIdx < currentStep - 1 ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                  aria-hidden="true"
                  style={{ width: '100%', height: '2px', top: '50%', left: 'calc(50% + 1.5rem)' }}
                >
                  <div className="h-0.5 w-full" />
                </div>
              ) : null}
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 bg-white">
                {step.id < currentStep ? (
                  <svg
                    className="h-6 w-6 text-blue-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                ) : step.id === currentStep ? (
                  <div className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                ) : (
                  <div className="h-2.5 w-2.5 rounded-full bg-gray-300" />
                )}
                <span className="sr-only">{step.name}</span>
              </div>
              <div className="ml-4 min-w-0">
                <p
                  className={`text-sm font-medium ${
                    step.id <= currentStep ? 'text-blue-600' : 'text-gray-500'
                  }`}
                >
                  {step.name}
                </p>
                <p className="text-xs text-gray-500">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}


