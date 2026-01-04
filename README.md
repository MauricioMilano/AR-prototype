# PWA AR Prototype (React + TypeScript)

Protótipo minimalista que exibe modelos 3D usando <model-viewer> e permite colocá-los no ambiente via AR (iOS Quick Look e Android Scene Viewer / WebXR).

Principais pontos:
- SPA React + TypeScript (Vite).
- Visualizador com <model-viewer>, troca entre 2 modelos (GLB + USDZ).
- Botões: Reset camera, Ver em AR, toggler de auto-rotate.
- PWA: manifest.json e service worker simples (caching do app shell e alguns modelos).

Como rodar em desenvolvimento:
1. Instale dependências:
   npm install

2. Inicie o servidor de desenvolvimento:
   npm run dev

   Abra http://localhost:8080 (ou a porta mostrada).

Build para produção:
1. npm run build
2. Sirva a pasta dist com qualquer servidor estático (ex.: serve, nginx, etc.)

Testando AR:
- Em iOS (Safari): ao clicar "Ver em AR" deverá abrir o Quick Look se o navegador suportar.
- Em Android (Chrome): deve abrir Scene Viewer / WebXR se suportado.
- Também é possível usar o botão "Ver em AR" em desktop para tentar abrir o GLB em nova aba (fallback).

Onde trocar modelos:
- Edite src/components/ModelViewer3D.tsx e substitua as URLs em MODELS.

Observações:
- O app registra um service worker simples em /sw.js (arquivo em public/). Para desenvolvimentos locais, limpe cache/registrations do SW ao testar mudanças.
- TypeScript: a declaração em src/types/model-viewer.d.ts evita erros TSX ao usar <model-viewer>.

Licença: protótipo para validação.