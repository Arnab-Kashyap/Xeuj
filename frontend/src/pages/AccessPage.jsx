
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SignIn, SignUp, useAuth } from "@clerk/clerk-react";
import { ArrowLeft, Lock } from "lucide-react";
import { setAdminToken } from "../utils/adminAuth";

const API_BASE = "http://localhost:5000/api/admin";
const CITIZEN_HOME = "/track";

const clerkAppearance = {
  variables: {
    colorPrimary: "#31583B",
    colorBackground: "#FFFFFF",
    colorText: "#202923",
    colorTextSecondary: "#5F6B63",
    colorInputBackground: "#FFFFFF",
    colorInputText: "#202923",
    borderRadius: "0.625rem",
    fontSize: "0.95rem",
  },
  elements: {
    rootBox: "w-full overflow-visible",
    cardBox: "!shadow-none !border-0 !bg-transparent !rounded-none w-full overflow-visible",
    card: "!shadow-none !border-0 !bg-transparent !p-0 w-full overflow-visible",
    header: "!hidden",
    footer: "!hidden",
    main: "w-full overflow-visible",
    form: "w-full overflow-visible",
    formField: "w-full",
    formFieldInput:
      "h-11 w-full !box-border rounded-lg border border-[#D9DDD0] bg-white px-3 text-[#202923] shadow-none focus:border-[#31583B] focus:ring-0",
    formFieldLabel: "text-[#31583B] font-medium text-sm",
    formFieldAction: "text-[#31583B]",
    socialButtonsBlockButton:
      "h-11 w-full !box-border rounded-lg border border-[#D9DDD0] bg-white text-[#31583B] font-medium shadow-none hover:bg-[#F5F3EC] hover:border-[#31583B]",
    socialButtonsBlockButtonText: "font-medium text-[#31583B]",
    dividerRow: "w-full",
    dividerLine: "bg-[#E8EBDF]",
    dividerText: "text-[#31583B]/60 text-xs uppercase tracking-wider",
    formButtonPrimary:
      "h-11 w-full !box-border rounded-lg bg-[#31583B] hover:bg-[#263D30] normal-case text-sm font-medium shadow-none",
    lastAuthenticationStrategyBadge: "!hidden",
  },
};

const authTabs = [
  { key: "signin", label: "Sign In" },
  { key: "signup", label: "Sign Up" },
];

const cardHeadings = {
  signin: {
    title: "Welcome Back",
    subtitle: "Sign in to continue to the Civic Portal",
  },
  signup: {
    title: "Create your account",
    subtitle: "Join the Civic Portal to report issues and track progress",
  },
};

function AccessPage({ initialTab = "signin" }) {
  const navigate = useNavigate();
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [tab, setTab] = useState(initialTab);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    let cancelled = false;

    const routeSignedInUser = async () => {
      try {
        const sessionToken = await getToken();

        const res = await fetch(`${API_BASE}/session`, {
          method: "POST",
          headers: { Authorization: `Bearer ${sessionToken}` },
        });

        if (res.ok) {
          const data = await res.json();
          if (cancelled) return;

          setAdminToken(data.token);
          navigate("/admin/dashboard", { replace: true });
          return;
        }
      } catch (error) {
        console.error("Session check failed:", error);
      }

      if (!cancelled) navigate(CITIZEN_HOME, { replace: true });
    };

    routeSignedInUser();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, getToken, navigate]);

  const heading = cardHeadings[tab];

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#F5F3EC]">
      <img
        src="/images/xeuj-hero-bg.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-bottom opacity-70"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#F5F3EC] via-[#F5F3EC]/40 to-transparent" />

      <div className="relative z-10 flex flex-1 flex-col px-6 py-8 md:px-12">
        <header className="flex items-center justify-between">
          <img
            src="/images/xeuj-logo-navbar-transparent.png"
            alt="Xeuj"
            className="h-14 w-auto"
          />

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#31583B] hover:text-[#202923] transition"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </header>

        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-2">
          <div className="max-w-xl">
            <div className="mb-6 flex items-center gap-4">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#31583B]">
                Civic Portal
              </p>
              <span className="h-px w-16 bg-[#31583B]/40" />
            </div>

            <h1 className="text-5xl md:text-6xl font-serif font-light leading-tight text-[#31583B]">
              Together for
              <br />
              a Cleaner, Greener City
            </h1>

            <p className="mt-6 text-lg text-[#31583B]/80">
              Report issues, track progress,
              <br />
              and help build a better community.
            </p>
          </div>

          <div className="w-full max-w-md justify-self-center rounded-2xl bg-white shadow-[0_20px_60px_-15px_rgba(49,88,59,0.25)] ring-1 ring-[#E8EBDF]">
            <div className="p-8 md:p-10">
              <div className="text-center">
                <h2 className="text-4xl font-serif font-light text-[#31583B]">
                  {heading.title}
                </h2>

                <p className="mt-2 text-[#31583B]/70">
                  {heading.subtitle}
                </p>
              </div>

              {isSignedIn ? (
                <p className="mt-10 text-center text-[#31583B]/80">
                  Signing you in...
                </p>
              ) : (
                <div className="mt-8">
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F5F3EC] p-1">
                    {authTabs.map((item) => (
                      <button
                        key={item.key}
                        onClick={() => setTab(item.key)}
                        className={`rounded-lg py-2 text-sm font-medium transition ${
                          tab === item.key
                            ? "bg-white text-[#31583B] shadow-sm"
                            : "text-[#31583B]/60 hover:text-[#31583B]"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <div className="mt-6">
                    {tab === "signin" ? (
                      <SignIn
                        key="signin"
                        routing="virtual"
                        forceRedirectUrl="/login"
                        appearance={clerkAppearance}
                      />
                    ) : (
                      <SignUp
                        key="signup"
                        routing="virtual"
                        forceRedirectUrl="/login"
                        appearance={clerkAppearance}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 rounded-b-2xl border-t border-[#E8EBDF] bg-[#FAF9F4] px-8 py-4 text-xs text-[#31583B]/70">
              <Lock size={13} />
              Your data is secure with Clerk
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AccessPage;
