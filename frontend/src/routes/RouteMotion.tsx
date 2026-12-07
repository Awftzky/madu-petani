import { useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router";
import { enableSmoothWheelScroll } from "./smoothWheelScroll";

export default function RouteMotion() {
  const { pathname, search } = useLocation();
  const previousPath = useRef(pathname);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    return enableSmoothWheelScroll();
  }, [pathname, search]);

  useLayoutEffect(() => {
    const pageChanged = previousPath.current !== pathname;
    previousPath.current = pathname;
    if (!pageChanged || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animation = document.querySelector("main")?.animate?.(
      [{ opacity: 0.6 }, { opacity: 1 }],
      { duration: 180, easing: "ease-out" },
    );
    return () => animation?.cancel();
  }, [pathname]);

  return <Outlet />;
}
