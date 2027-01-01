import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal";

function About() {
  return (
    <div className="min-h-screen bg-[#F5F3EC] pt-28 pb-16 md:pt-32 md:pb-20 px-6">
      <div className="max-w-4xl 2xl:max-w-5xl mx-auto">
        <Reveal>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#31583B] hover:text-[#202923] transition mb-8 md:mb-10"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-10 bg-[#31583B]" />
            <p className="text-xs font-semibold tracking-[0.25em] uppercase text-[#31583B]">
              About Xeuj
            </p>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-light text-[#31583B] mb-6">
            A cleaner, safer city starts with us.
          </h1>

          <p className="text-[#31583B]/80 text-base md:text-lg leading-relaxed">
            Xeuj is a civic complaint platform for Assam. It helps residents report road
            damage, waste, and drainage problems, and track each complaint until it is resolved.
          </p>
        </Reveal>
      </div>
    </div>
  );
}

export default About;