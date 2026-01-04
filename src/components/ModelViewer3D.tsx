"use client";

import React from "react";
import "@google/model-viewer"; // registers the <model-viewer> custom element

type Model = {
  id: string;
  name: string;
  glb: string;
  usdz: string;
};

const MODELS: Model[] = [
  {
    id: "astronaut",
    name: "Astronaut",
    glb: "https://modelviewer.dev/shared-assets/models/Astronaut.glb",
    usdz: "https://modelviewer.dev/shared-assets/models/Astronaut.usdz",
  },
  {
    id: "damaged",
    name: "Damaged Helmet",
    glb: "https://modelviewer.dev/shared-assets/models/DamagedHelmet.glb",
    usdz: "https://modelviewer.dev/shared-assets/models/DamagedHelmet.usdz",
  },
];

const initialCameraOrbit = "0deg 75deg 2.5m";

const ModelViewer3D: React.FC = () => {
  const ref = React.useRef<any>(null);
  const [modelIndex, setModelIndex] = React.useState(0);
  const [autoRotate, setAutoRotate] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  // refs to manage listener and timeout so we can reliably clean them up
  const loadListenerRef = React.useRef<((e?: Event) => void) | null>(null);
  const fallbackTimeoutRef = React.useRef<number | null>(null);

  const model = MODELS[modelIndex];

  const resetCamera = () => {
    const el = ref.current;
    if (!el) return;
    try {
      el.setAttribute("camera-orbit", initialCameraOrbit);
      (el as any).jumpCameraToGoal();
    } catch (e) {
      el.cameraOrbit = initialCameraOrbit;
    }
  };

  const openAR = async () => {
    const el = ref.current;
    if (!el) return;

    const ua = navigator.userAgent || "";
    const isIOS = /iPhone|iPad|iPod/.test(ua) && !("MSStream" in window);
    const isAndroid = /Android/.test(ua);

    // Prefer model-viewer's enterAR()
    try {
      if (typeof (el as any).enterAR === "function") {
        await (el as any).enterAR();
        return;
      }
    } catch (err) {
      // ignore and continue to fallbacks
    }

    if (isIOS && model.usdz) {
      const a = document.createElement("a");
      a.setAttribute("rel", "ar");
      a.setAttribute("href", model.usdz);
      a.setAttribute("target", "_blank");
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }

    if (isAndroid && model.glb) {
      const sceneViewerUrl = `https://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(
        model.glb
      )}&mode=ar_preferred`;
      window.open(sceneViewerUrl, "_blank");
      return;
    }

    if (model.glb) {
      window.open(model.glb, "_blank");
    }
  };

  // Keep auto-rotate attribute in sync when modelIndex/autoRotate changes
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const t = setTimeout(() => {
      if (autoRotate) {
        el.setAttribute("auto-rotate", "");
      } else {
        el.removeAttribute("auto-rotate");
      }
    }, 100);
    return () => clearTimeout(t);
  }, [modelIndex, autoRotate]);

  const clearPending = () => {
    const el = ref.current;
    if (el && loadListenerRef.current) {
      try {
        el.removeEventListener("load", loadListenerRef.current);
      } catch {}
      loadListenerRef.current = null;
    }
    if (fallbackTimeoutRef.current) {
      window.clearTimeout(fallbackTimeoutRef.current);
      fallbackTimeoutRef.current = null;
    }
  };

  // Swap models imperatively on the existing <model-viewer> element to avoid remount hangs.
  const swapModel = (idx: number) => {
    if (idx === modelIndex) return;
    const el = ref.current;
    if (!el) {
      setModelIndex(idx);
      return;
    }

    if (loading) return;

    const next = MODELS[idx];

    // Pause auto-rotate during swap
    const hadAuto = autoRotate;
    if (hadAuto) {
      try {
        el.removeAttribute("auto-rotate");
      } catch {}
    }

    setLoading(true);

    // Clean previous listeners/timeouts
    clearPending();

    // Define a load handler and store it in a ref so we can remove it reliably
    const onLoaded = () => {
      clearPending();
      if (hadAuto) {
        try {
          el.setAttribute("auto-rotate", "");
        } catch {}
      }
      setLoading(false);
      setModelIndex(idx);
    };

    loadListenerRef.current = onLoaded;

    try {
      // Force a "clear" of the previous model to avoid model-viewer getting stuck.
      try {
        el.removeAttribute("src");
        el.removeAttribute("ios-src");
        // some browsers need a short delay to fully unload before loading a new src
      } catch {}

      // Attach listener before setting new src to catch the load event
      el.addEventListener("load", onLoaded);

      // Small delay to ensure the attribute removal takes effect in the element's internals
      window.setTimeout(() => {
        try {
          // Set the new model sources and try to trigger load()
          el.setAttribute("src", next.glb);
          el.setAttribute("ios-src", next.usdz);
          if (typeof (el as any).load === "function") {
            (el as any).load();
          }
        } catch (e) {
          // If this fails, fallback to directly updating state so the JSX re-renders the element
          try {
            clearPending();
            setLoading(false);
            setModelIndex(idx);
            if (hadAuto) {
              setTimeout(() => setAutoRotate(true), 50);
            }
          } catch {}
        }
      }, 50);
    } catch (e) {
      // On any error, fall back to state-based swap
      clearPending();
      setLoading(false);
      setModelIndex(idx);
      if (hadAuto) {
        setTimeout(() => setAutoRotate(true), 50);
      }
      return;
    }

    // Fallback: if load doesn't fire, unblock after timeout
    fallbackTimeoutRef.current = window.setTimeout(() => {
      if (loadListenerRef.current) {
        try {
          el.removeEventListener("load", loadListenerRef.current);
        } catch {}
        loadListenerRef.current = null;
      }
      if (hadAuto) {
        try {
          el.setAttribute("auto-rotate", "");
        } catch {}
      }
      setLoading(false);
      setModelIndex(idx);
      fallbackTimeoutRef.current = null;
    }, 15000);
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 bg-white rounded-lg shadow p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Visualizador 3D</h2>
            <div className="text-sm text-gray-500">
              {MODELS[modelIndex].name}
              {loading && <span className="ml-2 text-xs text-gray-400">Carregando…</span>}
            </div>
          </div>

          <div className="w-full aspect-[16/10] bg-gray-200 rounded overflow-hidden">
            {/* model-viewer element (kept mounted and updated imperatively for smooth swaps) */}
            <model-viewer
              ref={ref}
              src={model.glb}
              ios-src={model.usdz}
              alt={model.name}
              camera-controls
              ar
              ar-modes="webxr scene-viewer quick-look"
              environment-image="neutral"
              exposure="1"
              style={{ width: "100%", height: "100%" }}
              camera-orbit={initialCameraOrbit}
              auto-rotate={autoRotate ? "" : null}
            ></model-viewer>
          </div>

          <p className="mt-3 text-sm text-gray-600">
            Use toque/arraste para rotacionar, pinça para zoom e dois dedos para
            mover (gestos padrão do model-viewer). Em dispositivos compatíveis,
            use "Ver em AR" para colocar o modelo no ambiente (Quick Look / Scene Viewer / WebXR).
          </p>
        </div>

        <aside className="w-full md:w-64 bg-white rounded-lg shadow p-4 flex flex-col gap-3">
          <div className="space-y-2">
            <div className="text-sm font-medium">Modelos</div>
            <div className="flex flex-col gap-2">
              {MODELS.map((m, idx) => (
                <button
                  key={m.id}
                  onClick={() => swapModel(idx)}
                  disabled={loading}
                  className={`text-left px-3 py-2 rounded transition ${
                    idx === modelIndex
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  } ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-2">
            <div className="text-sm font-medium mb-2">Ações</div>
            <button
              onClick={resetCamera}
              className="w-full mb-2 px-3 py-2 rounded bg-gray-100 hover:bg-gray-200"
              title="Reset camera"
            >
              Reset Camera
            </button>
            <button
              onClick={openAR}
              className="w-full mb-2 px-3 py-2 rounded bg-green-600 text-white hover:bg-green-700"
              title="Open AR"
            >
              Ver em AR
            </button>
            <button
              onClick={() => setAutoRotate((v) => !v)}
              className="w-full px-3 py-2 rounded bg-gray-100 hover:bg-gray-200"
            >
              {autoRotate ? "Parar auto-rotate" : "Iniciar auto-rotate"}
            </button>
          </div>

          <div className="mt-auto text-xs text-gray-500">
            Dica: em iOS o Quick Look usa o arquivo .usdz (ios-src). Em Android,
            o Scene Viewer/WebXR deve ser acionado automaticamente.
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ModelViewer3D;