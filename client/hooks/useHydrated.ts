import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False on the server and while React is hydrating, true afterwards. Anything that depends on
 * the session must wait for it: a late Suspense boundary can hydrate after the session query
 * has resolved, and would then not match the server HTML.
 */
export default function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
