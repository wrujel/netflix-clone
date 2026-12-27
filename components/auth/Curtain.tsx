/** The stage behind the ticket. It parts when an ancestor has data-torn="true". */
const Curtain = () => (
  <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden bg-black">
    <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,#f5efe0,#4a4438_60%,#000)]" />
    <div
      data-side="left"
      className="curtain-half absolute inset-y-0 left-0 w-[50.5%] shadow-[0.5rem_0_2rem_rgb(0_0_0/0.6)]"
    />
    <div
      data-side="right"
      className="curtain-half absolute inset-y-0 right-0 w-[50.5%] -scale-x-100"
    />
  </div>
);

export default Curtain;
