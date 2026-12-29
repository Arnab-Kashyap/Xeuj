import { useState, useRef, useEffect, useCallback } from "react";
import gsap from "gsap";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  MousePointerClick,
  Sparkles,
} from "lucide-react";
import Reveal from "../components/Reveal";

const NEAR_X = 540;
const FAR_X = 960;

const steps = [
  {
    id: 1,
    title: "Report an Issue",
    description:
      "Capture the problem with a photo and share the details of your complaint.",
    image: "/images/how-it-works/step-01-report-issue.webp",
    alt: "Photographing a road issue with a phone to report it",
  },
  {
    id: 2,
    title: "Add Location",
    description: "Tell us where it is so the right team can find it quickly.",
    image: "/images/how-it-works/step-02-add-location.webp",
    alt: "Map with a pin marking the exact complaint location",
  },
  {
    id: 3,
    title: "Track Progress",
    description: "Check the status of your complaint anytime, anywhere.",
    image: "/images/how-it-works/step-03-track-progress.webp",
    alt: "Complaint status timeline showing its current stage",
  },
  {
    id: 4,
    title: "Get Resolution",
    description: "Stay informed when the issue is solved.",
    image: "/images/how-it-works/step-04-get-resolution.webp",
    alt: "Street after the complaint was resolved",
  },
];

const hints = [
  {
    icon: MousePointerClick,
    title: "Click on a step",
    text: "See the details for that step.",
  },
  {
    icon: ArrowLeft,
    title: "Previous steps move left",
    text: "The current step slides in with a smooth animation.",
  },
  {
    icon: Sparkles,
    title: "Next steps stay in queue",
    text: "They appear with a subtle effect, ready for the next click.",
  },
];

// Position of each card relative to the active one (pure function, defined once)
function getCardPosition(index, currentStep) {
  const total = steps.length;
  const position = (index - currentStep + total) % total;

  if (position === 0) return { x: 0, scale: 1, opacity: 1, zIndex: 30 };
  if (position === 1) return { x: NEAR_X, scale: 0.8, opacity: 0.6, zIndex: 20 };
  if (position === total - 1)
    return { x: -NEAR_X, scale: 0.8, opacity: 0.6, zIndex: 20 };

  return { x: FAR_X, scale: 0.6, opacity: 0.3, zIndex: 10 };
}

function HowItWorks() {
  const [activeStep, setActiveStep] = useState(0);

  const cardsRef = useRef([]);
  const activeStepRef = useRef(0);
  const animatingRef = useRef(false);
  const timelineRef = useRef(null);

  // Place cards on first render
  useEffect(() => {
    const cards = cardsRef.current;

    cards.forEach((card, index) => {
      if (!card) return;
      gsap.set(card, {
        xPercent: -50,
        yPercent: -50,
        ...getCardPosition(index, 0),
      });
    });

    return () => {
      timelineRef.current?.kill();
      cards.forEach((card) => {
        if (card) gsap.killTweensOf(card);
      });
    };
  }, []);

  const animateTo = useCallback((nextStep, direction) => {
    if (animatingRef.current) return;

    const total = steps.length;
    const previousStep = activeStepRef.current;
    const exitIndex =
      direction === "next"
        ? (previousStep - 1 + total) % total
        : (previousStep + 2) % total;

    animatingRef.current = true;
    timelineRef.current?.kill();

    const timeline = gsap.timeline({
      onComplete: () => {
        activeStepRef.current = nextStep;
        setActiveStep(nextStep);
        animatingRef.current = false;
        timelineRef.current = null;
      },
    });
    timelineRef.current = timeline;

    cardsRef.current.forEach((card, index) => {
      if (!card) return;

      gsap.killTweensOf(card);

      const { x, scale, opacity, zIndex } = getCardPosition(index, nextStep);

      if (direction !== "jump" && index === exitIndex) {
        // The card leaving on one side re-enters from the other
        const exitX = direction === "next" ? -FAR_X : FAR_X;
        const resetX = direction === "next" ? FAR_X : -FAR_X;

        timeline
          .to(card, { x: exitX, opacity: 0, duration: 0.35, ease: "power2.in" }, 0)
          .set(card, { x: resetX, scale: 0.6, opacity: 0, zIndex: 10 })
          .to(card, {
            x,
            scale,
            opacity,
            zIndex,
            duration: 0.35,
            ease: "power2.out",
          });
      } else {
        timeline.to(
          card,
          { x, scale, opacity, zIndex, duration: 0.7, ease: "power3.inOut" },
          0
        );
      }
    });
  }, []);

  const goToStep = useCallback(
    (direction) => {
      const total = steps.length;
      const current = activeStepRef.current;
      const next =
        direction === "next"
          ? (current + 1) % total
          : (current - 1 + total) % total;

      animateTo(next, direction);
    },
    [animateTo]
  );

  const handleCardClick = (index) => {
    const total = steps.length;
    const current = activeStepRef.current;

    if (index === current || animatingRef.current) return;

    if (index === (current + 1) % total) goToStep("next");
    else if (index === (current - 1 + total) % total) goToStep("prev");
    else animateTo(index, "jump");
  };

  const progressWidth = `${(activeStep / (steps.length - 1)) * 100}%`;

  return (
    <section className="relative z-10 w-full overflow-hidden bg-[#F5F3EC] py-24 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mb-16 text-center">
            <div className="mb-6 flex items-center justify-center gap-5">
              <span className="h-px w-16 bg-[#31583B]/40" />
              <p className="text-xs font-medium uppercase tracking-[0.35em] text-[#31583B] md:text-sm">
                How Xeuj Works
              </p>
              <span className="h-px w-16 bg-[#31583B]/40" />
            </div>

            <h2 className="font-serif text-5xl font-light leading-[1.1] text-[#202923] md:text-6xl">
              Four simple steps
              <br />
              to make a <span className="text-[#31583B]">change.</span>
            </h2>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-[#7C857C]">
              From a local problem to a resolved issue — it only takes a few clicks.
              <br />
              Here's how Xeuj works.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.2}>
          <div className="relative mx-auto mb-12 h-[380px] w-full max-w-6xl">
            {steps.map((step, index) => (
              <div
                key={step.id}
                ref={(el) => {
                  cardsRef.current[index] = el;
                }}
                onClick={() => handleCardClick(index)}
                className="absolute left-1/2 top-1/2 flex h-[340px] w-[560px] cursor-pointer overflow-hidden rounded-3xl border border-white bg-[#FAF9F4] shadow-[0_30px_60px_-25px_rgba(38,61,48,0.35)]"
                style={{ willChange: "transform" }}
              >
                <div className="flex flex-1 flex-col justify-center p-10">
                  <span className="self-start rounded-full bg-[#E8EBDF] px-3 py-1 text-xs font-semibold tracking-wider text-[#31583B]">
                    STEP {String(step.id).padStart(2, "0")}
                  </span>

                  <h3 className="mt-5 font-serif text-3xl font-light text-[#202923]">
                    {step.title}
                  </h3>

                  <p className="mt-3 leading-relaxed text-[#7C857C]">
                    {step.description}
                  </p>

                  <span className="mt-6 inline-flex items-center gap-3 text-sm text-[#7C857C]">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#31583B] text-white">
                      <ArrowRight size={14} />
                    </span>
                    Learn more
                  </span>
                </div>

                <div className="w-[46%] p-4">
                  <div className="h-full w-full overflow-hidden rounded-2xl bg-[#E8EBDF]">
                    <img
                      src={step.image}
                      alt={step.alt}
                      loading="lazy"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="flex items-center justify-center gap-6">
          <button
            onClick={() => goToStep("prev")}
            aria-label="Previous step"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#31583B] transition hover:bg-[#E8EBDF]"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="relative flex w-[540px] items-center justify-between">
            <div className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-[#C9CFC0]" />
            <div
              className="absolute left-0 top-1/2 h-px -translate-y-1/2 bg-[#31583B] transition-all duration-500"
              style={{ width: progressWidth }}
            />

            {steps.map((step, index) => (
              <button
                key={step.id}
                onClick={() => handleCardClick(index)}
                aria-label={`Go to step ${step.id}`}
                className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border text-xs font-medium transition ${
                  activeStep === index
                    ? "border-[#31583B] bg-[#31583B] text-white"
                    : "border-[#C9CFC0] bg-[#F5F3EC] text-[#7C857C] hover:border-[#31583B]"
                }`}
              >
                {String(step.id).padStart(2, "0")}
              </button>
            ))}
          </div>

          <button
            onClick={() => goToStep("next")}
            aria-label="Next step"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#31583B] transition hover:bg-[#E8EBDF]"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="mx-auto mt-20 flex max-w-4xl flex-col items-start gap-8 md:flex-row md:items-start md:justify-between">
          {hints.map((hint, index) => {
            const Icon = hint.icon;
            return (
              <div key={hint.title} className="flex items-start gap-4 md:w-1/3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8EBDF]/70 text-[#3B6FD0]">
                  <Icon size={20} />
                </div>
                <div>
                  <p className="font-medium text-[#202923]">{hint.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#7C857C]">
                    {hint.text}
                  </p>
                </div>
                {index < hints.length - 1 && (
                  <ArrowRight
                    size={16}
                    className="ml-auto mt-4 hidden shrink-0 text-[#B5BCB0] md:block"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;