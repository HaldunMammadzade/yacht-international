import type { ModelId } from "./data";

export const CONFIGURE_EVENT = "yi:configure";

export function requestConfigure(model: ModelId) {
  window.dispatchEvent(new CustomEvent<ModelId>(CONFIGURE_EVENT, { detail: model }));
}
