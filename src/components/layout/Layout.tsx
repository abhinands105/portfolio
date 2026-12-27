import { useLocation, useOutlet } from "react-router-dom";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";

import "./Layout.css";

import Navbar from "./Navbar";
import Sidebar, { menuItems } from "./Sidebar";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import "./Depth.css";

// Freeze the outgoing viewport before the new route resets window scroll.
// Only the visible part of a long page should turn away.
function TabPanel({ children, direction }: { children: ReactNode; direction: number }) {
  const present = useIsPresent();
  const offset = useRef(0);
  useLayoutEffect(() => {
    if (!present) return;
    const record = () => { offset.current = window.scrollY; };
    record();
    window.addEventListener("scroll", record, { passive: true });
    return () => window.removeEventListener("scroll", record);
  }, [present]);
  return (
    <motion.div
      className="tab-panel"
      inert={!present}
      custom={direction}
      initial="enter"
      animate="center"
      exit="leave"
      variants={{
        enter: (d: number) => ({ opacity: 0, y: d * 92, z: -310, rotateY: -14 * d }),
        center: {
          opacity: 1, y: 0, z: 0, rotateY: 0,
          transition: { delay: .2, duration: .52, ease: [.18,.82,.22,1] },
        },
        leave: (d: number) => ({
          opacity: 0, y: -d * 90, z: -340, rotateY: 16 * d,
          transition: { duration: .31, ease: [.42,0,.78,.5] },
        }),
      }}
      transformTemplate={(_, transform) => transform === "none" ? "none" : "perspective(1250px) " + transform}
    >
      <div className="page-container page-transition" style={present ? undefined : { marginTop: -offset.current }}>
        {children}
      </div>
    </motion.div>
  );
}

export default function Layout() {
  const reduced = useReducedMotion();
  const location = useLocation();
  const outlet = useOutlet();
  const index = menuItems.findIndex(item => item.path === "/" + location.pathname.split("/")[1]);
  const previous = useRef(index);
  const direction = index < previous.current ? -1 : 1;
  useLayoutEffect(() => { previous.current = index; }, [index]);

  return (
    <>


      <Sidebar />

      <main className="layout-main">
        <Navbar />

        {reduced ? <div className="page-container">{outlet}</div> : (
          <AnimatePresence initial={false} custom={direction}>
            <TabPanel key={location.pathname} direction={direction}>{outlet}</TabPanel>
          </AnimatePresence>
        )}
      </main>
    </>
  );
}
