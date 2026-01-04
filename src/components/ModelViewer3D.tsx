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

  const model = MODELS[modelIndex];

  const resetCamera = () => {
    const el = ref.current;
    if (!el) return;
    try {
      // set camera-orbit to the initial value and jump camera to the goal
      el.setAttribute("camera-orbit", initialCameraOrbit);
      // jumpCameraToGoal is part of the model-viewer API; use any cast to avoid TS errors
      (el as any).jumpCameraToGoal();
    } catch (e) {
      // If the method is not available for some reason, fallback by setting the attribute
      el.cameraOrbit = initialCameraOrbit;
    }
  };

  const openAR = async () => {
    const el = ref.current;
    if (!el) return;

    const ua = navigator.userAgent || "";
    const isIOS = /iPhone|iPad|iPod/.test(ua) && !("MSStream" in window);
    const isAndroid = /Android/.test(ua);

    // 1) Try model-viewer's enterAR() first (works for WebXR / integrated flows)
    try {
      if (typeof (el as any).enterAR === "function") {
        await (el as any).enterAR();
        return;
      }
    } catch (err) {
      // ignore and continue to fallbacks
    }

    // 2) iOS Quick Look fallback: open the .usdz with rel="ar"
    if (isIOS && model.usdz) {
      const a = document.createElement("a");
      a.setAttribute("rel", "ar");
      a.setAttribute("href", model.usdz);
      // target _blank to ensure Quick Look is invoked
      a.setAttribute("target", "_blank");
      // append/click then remove
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }

    // 3) Android Scene Viewer fallback: open the Scene Viewer URL (preferred for Android)
    if (isAndroid && model.glb) {
      const sceneViewerUrl = `https://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(
        model.glb
      )}&mode=ar_preferred`;
      window.open(sceneViewerUrl, "_blank");
      return;
    }

    // 4) Generic fallback: try Scene Viewer URL (may download on desktop, but best-effort)
    if (model.glb) {
      const sceneViewerUrl = `https://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(
        model.glb
      )}&mode=ar_preferred`;
      window.open(sceneViewerUrl, "_blank");
      return;
    }
  };

  // When model changes, pause auto-rotate briefly then reapply setting to ensure a smooth switch.
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // small timeout to let model load
    const t = setTimeout(() => {
      if (autoRotate) {
        el.setAttribute("auto-rotate", "");
      } else {
        el.removeAttribute("auto-rotate");
      }
    }, 100);
    return () => clearTimeout(t);
  }, [modelIndex, autoRotate]);

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 bg-white rounded-lg shadow p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Visualizador 3D</h2>
            <div className="text-sm text-gray-500">{MODELS[modelIndex].name}</div>
          </div>

          <div className="w-full aspect-[16/10] bg-gray-200 rounded overflow-hidden">
            {/* model-viewer element */}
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
                  onClick={() => setModelIndex(idx)}
                  className={`text-left px-3 py-2 rounded ${
                    idx === modelIndex
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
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