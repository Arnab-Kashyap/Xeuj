import { useState, useRef, useEffect, useCallback } from "react";
import gsap from "gsap";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Reveal from "../components/Reveal";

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

// Horizontal distances depend on screen width, so read them at call time
function getOffsets() {
  const isDesktop = window.innerWidth >= 768;
  return isDesktop ? { near: 540, far: 960 } : { near: 290, far: 520 };
}

// Position of each card relative to the active one (pure function)
function getCardPosition(index, currentStep, offsets) {
  const total = steps.length;
  const position = (index - currentStep + total) % total;

  if (position === 0) return { x: 0, scale: 1, opacity: 1, zIndex: 30 };
  if (position === 1)
    return { x: offsets.near, scale: 0.8, opacity: 0.6, zIndex: 20 };
  if (position === total - 1)
    return { x: -offsets.near, scale: 0.8, opacity: 0.6, zIndex: 20 };

  return { x: offsets.far, scale: 0.6, opacity: 0.3, zIndex: 10 };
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
        ...getCardPosition(index, 0, getOffsets()),
      });
    });

    return () => {
      timelineRef.current?.kill();
      cards.forEach((card) => {
        if (card) gsap.killTweensOf(card);
      });
    };
  }, []);

  // Recalculate positions when the window is resized (skipped mid-animation)
  useEffect(() => {
    const handleResize = () => {
      if (animatingRef.current) return;
      cardsRef.current.forEach((card, index) => {
        if (!card) return;
        gsap.set(card, getCardPosition(index, activeStepRef.current, getOffsets()));
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const animateTo = useCallback((nextStep, direction) => {
    if (animatingRef.current) return;

    const total = steps.length;
    const previousStep = activeStepRef.current;
    const offsets = getOffsets();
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

      const { x, scale, opacity, zIndex } = getCardPosition(
        index,
        nextStep,
        offsets
      );

      if (direction !== "jump" && index === exitIndex) {
        // The card leaving on one side re-enters from the other
        const exitX = direction === "next" ? -offsets.far : offsets.far;
        const resetX = direction === "next" ? offsets.far : -offsets.far;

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
    <section className="relative z-10 w-full overflow-hidden bg-[#F5F3EC] py-16 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mb-8 text-center md:mb-10">
            <div className="mb-6 flex items-center justify-center gap-3 md:gap-5">
              <span className="h-px w-8 bg-[#31583B]/40 md:w-16" />
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-[#31583B] md:text-sm md:tracking-[0.35em]">
                How Xeuj Works
              </p>
              <span className="h-px w-8 bg-[#31583B]/40 md:w-16" />
            </div>

            <h2 className="font-serif text-4xl font-light leading-[1.1] text-[#202923] md:text-6xl">
              Four simple steps
              <br />
              to make a <span className="text-[#31583B]">change.</span>
            </h2>

            <p className="mx-auto mt-5 text-sm text-[#7C857C] md:text-lg">
              From a local problem to a resolved issue in a few clicks.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.2}>
          <div className="relative mx-auto mb-8 h-[420px] w-full max-w-6xl md:mb-10 md:h-[360px]">
            {steps.map((step, index) => (
              <div
                key={step.id}
                ref={(el) => {
                  cardsRef.current[index] = el;
                }}
                onClick={() => handleCardClick(index)}
                className="absolute left-1/2 top-1/2 flex h-[400px] w-[80vw] max-w-[560px] cursor-pointer flex-col-reverse overflow-hidden rounded-3xl border border-white bg-[#FAF9F4] shadow-[0_30px_60px_-25px_rgba(38,61,48,0.35)] md:h-[340px] md:w-[560px] md:flex-row"
                style={{ willChange: "transform" }}
              >
                <div className="flex flex-1 flex-col justify-center p-6 md:p-10">
                  <span className="self-start rounded-full bg-[#E8EBDF] px-3 py-1 text-xs font-semibold tracking-wider text-[#31583B]">
                    STEP {String(step.id).padStart(2, "0")}
                  </span>

                  <h3 className="mt-4 font-serif text-2xl font-light text-[#202923] md:mt-5 md:text-3xl">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#7C857C] md:mt-3 md:text-base">
                    {step.description}
                  </p>
                </div>

                <div className="h-44 p-3 md:h-auto md:w-[46%] md:p-4">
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

        <div className="flex items-center justify-center gap-2 md:gap-6">
          <button
            onClick={() => goToStep("prev")}
            aria-label="Previous step"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#31583B] transition hover:bg-[#E8EBDF] md:h-11 md:w-11"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="relative flex w-[200px] items-center justify-between md:w-[540px]">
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
                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-medium transition md:h-9 md:w-9 ${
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
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#31583B] transition hover:bg-[#E8EBDF] md:h-11 md:w-11"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;