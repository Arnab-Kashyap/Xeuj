import { ArrowLeft, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal";

const contactItems = [
  { icon: Mail, label: "Email", value: "hello@xeuj.example" },
  { icon: Phone, label: "Phone", value: "+91 93951 85129" },
  { icon: MapPin, label: "Office", value: "Guwahati, Assam" },
];

function Contact() {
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
              Contact
            </p>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-light text-[#31583B] mb-4">
            Get in touch.
          </h1>

          <p className="text-[#31583B]/80 text-base md:text-lg mb-10 md:mb-12">
            Questions, feedback, or a problem with the platform? We'd like to hear from you.
          </p>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
            {contactItems.map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="bg-[#FAF9F4] border border-[#E8EBDF] rounded-2xl p-6"
              >
                <div className="h-11 w-11 rounded-full bg-[#E8EBDF] flex items-center justify-center text-[#31583B] mb-4">
                  <Icon size={20} />
                </div>
                <p className="text-xs uppercase tracking-wide text-[#31583B]/60 mb-1">
                  {label}
                </p>
                <p className="text-[#31583B] break-words">{value}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </div>
  );
}

export default Contact;