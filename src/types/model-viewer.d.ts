/**
 * Lightweight TypeScript declaration for the <model-viewer> web component.
 * Only includes the props we use in the app. This prevents TSX errors when
 * using the custom element in React + TypeScript.
 */

declare namespace JSX {
  interface IntrinsicElements {
    "model-viewer": any; // Use any to keep the prototype simple. If needed, expand with explicit props.
  }
}

export {};