import { Fragment } from 'react';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  FileCheck,
  FileDown,
  KeyRound,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';

const ICON_MAP = {
  KeyRound,
  ShieldCheck,
  FileDown,
  FileCheck,
  Search,
  CheckCircle2,
};

const FALLBACK_STEPS = [
  {
    id: 'step-1',
    step_number: 1,
    title: 'Enter Details',
    description: 'Enter your passport number and reference number in our secure verification form.',
    icon_name: 'KeyRound',
  },
  {
    id: 'step-2',
    step_number: 2,
    title: 'Instant Verification',
    description: 'Our system securely checks both details against available verification records.',
    icon_name: 'ShieldCheck',
  },
  {
    id: 'step-3',
    step_number: 3,
    title: 'Get Results',
    description: 'If a matching record is available, securely access the associated original PDF document.',
    icon_name: 'FileDown',
  },
];

export default function HowItWorksSection() {
  const { steps } = useSite();
  const visibleSteps = steps.length > 0 ? steps : FALLBACK_STEPS;

  return (
    <section className="bg-navy-50 py-16 sm:py-20" aria-labelledby="how-it-works-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="how-it-works-heading"
            className="font-display text-3xl font-bold text-navy-900 sm:text-4xl"
          >
            How Visa Verification Works
          </h2>
          <p className="mt-3 text-base text-navy-500">
            Three straightforward steps to confirm record status and retrieve your original PDF document.
          </p>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-6 md:flex-row md:items-start md:gap-4">
          {visibleSteps.map((step, index) => {
            const Icon = ICON_MAP[step.icon_name] || ShieldCheck;
            const isLast = index === visibleSteps.length - 1;

            return (
              <Fragment key={step.id || step.step_number}>
                <div className="flex w-full max-w-xs flex-1 flex-col items-center rounded-2xl border border-navy-100 bg-white p-7 text-center shadow-card transition-transform duration-300 hover:-translate-y-1">
                  {/* Numbered Circle */}
                  <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-brand-blue to-brand-purple text-white shadow-md">
                    <Icon className="h-7 w-7" />
                    <span className="absolute -right-1.5 -top-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-navy-900 font-display text-xs font-bold text-white">
                      {step.step_number || index + 1}
                    </span>
                  </div>

                  <p className="mt-5 text-xs font-semibold tracking-wider text-brand-purple">
                    STEP {step.step_number || index + 1}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-navy-900">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-navy-500">
                    {step.description}
                  </p>
                </div>

                {!isLast && (
                  <div className="flex items-center justify-center self-center text-brand-blue/60">
                    <ArrowRight className="hidden h-7 w-7 md:block" />
                    <ArrowDown className="block h-6 w-6 md:hidden" />
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}
