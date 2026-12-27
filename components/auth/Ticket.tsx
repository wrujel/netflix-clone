import type { ReactNode } from "react";
import seatFor from "../../libs/seat";

interface TicketProps {
  /** Whose ticket it is; printed on the stub as it is typed. */
  holder: string;
  /** Stamps the ticket when the sign-in was refused. */
  isVoid: boolean;
  children: ReactNode;
}

const Ticket: React.FC<TicketProps> = ({ holder, isVoid, children }) => (
  <div className="w-full max-w-104 text-ticket-ink drop-shadow-[0_1.5rem_2rem_rgb(0_0_0/0.55)] md:flex md:max-w-176">
    <div className="ticket-body relative p-6 pb-8 sm:p-8 md:flex-1">
      {children}
      {isVoid && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-5 -rotate-14 animate-stamp rounded-md border-4 border-brand-dark px-3 text-3xl font-black text-brand-dark font-stretch-condensed"
        >
          Void
        </span>
      )}
    </div>

    {/* Decorative: it only repeats what the form already says. */}
    <div
      aria-hidden="true"
      className="ticket-stub flex items-end justify-between gap-4 p-6 md:w-52 md:flex-col md:items-stretch"
    >
      <p className="text-4xl font-black leading-[0.85] tracking-tight font-stretch-condensed md:text-6xl">
        Admit
        <br />
        one
      </p>
      <div className="min-w-0 flex-1 font-print leading-tight md:flex-none">
        <p className="truncate text-sm">{holder || "Your name here"}</p>
        <p className="text-3xl">{seatFor(holder)}</p>
      </div>
      <div className="ticket-barcode hidden h-10 md:block" />
    </div>
  </div>
);

export default Ticket;
