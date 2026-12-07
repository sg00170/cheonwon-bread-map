import { useEffect, useRef } from "react";

let pendingBack: number | undefined;
const stack: symbol[] = [];

/** 검색 결과에서 상세로 바로 전환할 때는 같은 히스토리 항목을 이어 쓴다. */
export function useModalBack(isOpen: boolean, onClose: () => void) {
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const id = Symbol();
    stack.push(id);
    if (pendingBack !== undefined) {
      window.clearTimeout(pendingBack);
      pendingBack = undefined;
    } else {
      history.pushState({ ...history.state, demoModal: true }, "");
    }
    let popped = false;
    function back() {
      if (stack[stack.length-1] !== id) return;
      popped = true;
      closeRef.current();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && stack[stack.length-1] === id) closeRef.current();
    }
    window.addEventListener("popstate", back);
    window.addEventListener("keydown", escape);
    return () => {
      stack.splice(stack.indexOf(id),1);
      window.removeEventListener("popstate",back);
      window.removeEventListener("keydown",escape);
      if (!popped && history.state?.demoModal) {
        pendingBack = window.setTimeout(() => { pendingBack = undefined; history.back(); },0);
      }
    };
  }, [isOpen]);
}
