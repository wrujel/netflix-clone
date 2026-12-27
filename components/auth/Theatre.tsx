import WhosWatching from "../WhosWatching";

/** How far behind the curtain each row of seats stands, nearest last. */
const ROWS = [-1400, -1160, -840, -520, -200];

interface TheatreProps {
  /** Starts the film: the profile picker needs a signed-in visitor. */
  isOpen: boolean;
}

/**
 * The cinema behind the ticket. When an ancestor has data-torn="true" the curtain
 * gathers to the sides and the room moves past until the screen fills the window.
 * By then the screen shows the page that opens next, so the change can't be seen.
 */
const Theatre: React.FC<TheatreProps> = ({ isOpen }) => (
  <div aria-hidden="true" inert className="theatre">
    <div className="theatre-view">
      <div className="theatre-room">
        <div className="theatre-wall" />
        <div className="theatre-screen">
          {isOpen && <WhosWatching />}
          <div className="theatre-light" />
        </div>
        {ROWS.map((z) => (
          <div
            key={z}
            className="theatre-row"
            style={{ transform: `translateZ(${z}px)` }}
          />
        ))}
        <div data-side="left" className="curtain-half" />
        <div data-side="right" className="curtain-half" />
      </div>
    </div>
  </div>
);

export default Theatre;
