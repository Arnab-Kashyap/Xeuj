import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { Check, Clock } from "lucide-react";
import { timelineSteps, lastStep, formatDate } from "../utils/complaintHelpers";

const SEGMENT_DURATION = 1.5;
const START_DELAY = 0.3;

function StepDot({ index, currentStep }) {
  const isDone = index <= currentStep;
  const isCurrent = index === currentStep && currentStep < lastStep;

  return (
    <div data-step={index} className="relative h-10 w-10 shrink-0">
      {isCurrent && (
        <span className="timeline-pulse absolute inset-0 rounded-full bg-[#31583B]/40" />
      )}
      <div
        className={`timeline-dot relative flex h-10 w-10 items-center justify-center rounded-full border ${
          isDone
            ? "bg-[#31583B] border-[#31583B] text-[#FAF9F4]"
            : "bg-[#FAF9F4] border-[#B9C2B5] text-[#7C857C]"
        }`}
      >
        {isDone ? <Check size={18} /> : <Clock size={18} />}
      </div>
    </div>
  );
}

function TimelineStep({ index, step, currentStep, createdAt, vertical }) {
  const isDone = index <= currentStep;
  const subLabel =
    index === 0 ? formatDate(createdAt) : isDone ? "Completed" : "Pending";

  const text = (
    <>
      <h3 className={`font-medium ${isDone ? "text-[#31583B]" : "text-[#7C857C]"}`}>
        {step}
      </h3>
      <p className="text-sm text-[#31583B]/70 mt-1">{subLabel}</p>
    </>
  );

  if (vertical) {
    return (
      <div className="flex items-start gap-4 h-24">
        <StepDot index={index} currentStep={currentStep} />
        <div className="pt-1">{text}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center px-2">
      <StepDot index={index} currentStep={currentStep} />
      <div className="mt-4">{text}</div>
    </div>
  );
}

function ComplaintTimeline({ currentStep, createdAt }) {
  const scopeRef = useRef(null);

  useLayoutEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const fillX = scope.querySelector(".timeline-fill-x");
    const fillY = scope.querySelector(".timeline-fill-y");
    const fraction = currentStep / lastStep;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (reduceMotion) {
        gsap.set(fillX, { scaleX: fraction });
        gsap.set(fillY, { scaleY: fraction });
        return;
      }

      const duration = currentStep * SEGMENT_DURATION;
      const timeline = gsap.timeline({ delay: START_DELAY });

      timeline
        .fromTo(fillX, { scaleX: 0 }, { scaleX: fraction, duration, ease: "none" }, 0)
        .fromTo(fillY, { scaleY: 0 }, { scaleY: fraction, duration, ease: "none" }, 0);

      for (let i = 0; i <= currentStep; i++) {
        timeline.fromTo(
          scope.querySelectorAll(`[data-step="${i}"] .timeline-dot`),
          { scale: 0.5 },
          { scale: 1, duration: 0.6, ease: "back.out(2)" },
          i * SEGMENT_DURATION
        );
      }

      if (currentStep < lastStep) {
        gsap.fromTo(
          scope.querySelectorAll(`[data-step="${currentStep}"] .timeline-pulse`),
          { scale: 1, opacity: 0.7 },
          {
            scale: 2.2,
            opacity: 0,
            duration: 1.6,
            repeat: -1,
            ease: "power1.out",
            delay: START_DELAY + currentStep * SEGMENT_DURATION + 0.6,
          }
        );
      }
    }, scope);

    return () => ctx.revert();
  }, [currentStep]);

  const trackHeight = `${lastStep * 6}rem`;

  return (
    <div ref={scopeRef}>
      {/* Desktop: horizontal track */}
      <div className="hidden md:block relative">
        <div className="absolute top-[19px] left-[12.5%] right-[12.5%] h-[2px] bg-[#D9DDD0]" />
        <div
          className="timeline-fill-x absolute top-[19px] left-[12.5%] right-[12.5%] h-[2px] bg-[#31583B] origin-left"
          style={{ transform: "scaleX(0)" }}
        />
        <div className="relative grid grid-cols-4">
          {timelineSteps.map((step, index) => (
            <TimelineStep
              key={step}
              index={index}
              step={step}
              currentStep={currentStep}
              createdAt={createdAt}
              vertical={false}
            />
          ))}
        </div>
      </div>

      {/* Mobile: vertical track */}
      <div className="md:hidden relative">
        <div
          className="absolute left-5 top-5 w-[2px] -translate-x-px bg-[#D9DDD0]"
          style={{ height: trackHeight }}
        />
        <div
          className="timeline-fill-y absolute left-5 top-5 w-[2px] -translate-x-px bg-[#31583B] origin-top"
          style={{ height: trackHeight, transform: "scaleY(0)" }}
        />
        <div className="relative">
          {timelineSteps.map((step, index) => (
            <TimelineStep
              key={step}
              index={index}
              step={step}
              currentStep={currentStep}
              createdAt={createdAt}
              vertical
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default ComplaintTimeline;