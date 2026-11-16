import { useEffect, useRef } from "react";

export function useClickOutside<T extends HTMLElement>(
    onOutsideClick: () => void,
    enabled = true,
) {
    const ref = useRef<T | null>(null);

    useEffect(() => {
        if (!enabled) return;

        function handlePointerDown(event: MouseEvent) {
            const target = event.target;

            if (target instanceof Node && !ref.current?.contains(target)) {
                onOutsideClick();
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onOutsideClick();
            }
        }

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [enabled, onOutsideClick]);

    return ref;
}
