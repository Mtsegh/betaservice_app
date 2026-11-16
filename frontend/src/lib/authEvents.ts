type UnauthorizedHandler = () => void;

let handler: UnauthorizedHandler | null = null;

/** Registers the handler invoked when the session is confirmed to be over (refresh failed). */
export function onUnauthorized(next: UnauthorizedHandler): () => void {
    handler = next;
    return () => {
        if (handler === next) handler = null;
    };
}

/** Notifies the app that the current session can no longer be renewed. */
export function notifyUnauthorized(): void {
    handler?.();
}
