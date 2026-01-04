/**
 * Ensure TypeScript accepts the <model-viewer> custom element in TSX.
 * This performs a global augmentation for JSX.IntrinsicElements.
 */

declare global {
  namespace JSX {
    interface IntrinsicElements {
      // Using `any` keeps the declaration small and flexible for this prototype.
      "model-viewer": any;
    }
  }
}

export {};