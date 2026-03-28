type Callback = () => void;
const callbacks: Callback[] = [];

/** Register a callback to be called when wallet disconnects */
export const registerDisconnectCallback = (cb: Callback): void => {
  if (!callbacks.includes(cb)) {
    callbacks.push(cb);
  }
};

/** Called internally by wallet store on disconnect */
export const runDisconnectCallbacks = (): void => {
  callbacks.forEach((cb) => {
    try { cb(); } catch { /* ignore */ }
  });
};
