## Level 1 Data Flow Diagram — Tadasana Pose Correction

This document provides a Level-1 Data Flow Diagram (DFD) for the Tadasana Pose Correction project. The diagram shows the main processes, external entities, data stores, and data flows at a high level.

### Mermaid Diagram

```mermaid
flowchart TD
  subgraph Frontend
    A[User (Web Browser)] -->|Camera stream / Image| B(Frontend — Pose Detection & UI)
    B -->|Landmark vectors| C(Frontend — Pose Classifier)
    B -->|Preview/Video| D[Client Display]
    C -->|Pose feedback| D
  end

  subgraph Model
    E[Pretrained TFJS model + Scaler] -- loaded by --> C
  end

  subgraph OptionalBackend
    F[Python Backend (optional)]
    B -->|Image or landmarks| F
    F -->|Prediction / Additional processing| C
    F -->|Training data| G[Model Training Data Store]
  end

  subgraph Storage
    G[Model Training Data Store] ---|persist| H[Landmarks CSVs / Numpy Files]
    E ---|export/import| H
  end

  click E href "./public/model/model.json" "Open model manifest"
  click H href "../backend/temp/Landmarks" "Dataset landmarks folder"

  classDef ext fill:#f9f,stroke:#333,stroke-width:1px;
  class A ext;

  %% high-level flows labels
  B -->|Load model & scaler| E
  B -->|User settings (pose selection, thresholds)| C

  style B fill:#eef,stroke:#333
  style C fill:#efe,stroke:#333
  style E fill:#ffe,stroke:#333
  style F fill:#fee,stroke:#333
  style G fill:#fff3bf,stroke:#333

```

### Components (brief)
- User (Web Browser): Interacts via the UI; grants camera access or uploads images.
- Frontend — Pose Detection & UI: Uses Mediapipe (or similar) to detect body landmarks from camera frames or uploaded images. Runs in `projectwebapp/src` (pages `LiveCamera.tsx`, `UploadAnalyze.tsx`) and utilities in `src/utils/poseDetection.ts`.
- Frontend — Pose Classifier: Loads the TFJS model and scaler (`public/model/model.json` and `scaler.json`) and classifies incoming landmark vectors. Provides per-frame feedback and audio via `useSpeechSynthesis` hook.
- Pretrained TFJS model + Scaler: The inference artifact exported for the browser (found under `projectwebapp/public/model`).
- Optional Python Backend: The repository contains scripts for landmark extraction and model training under `backend/temp`. These are not required for inference in the browser but can provide server-side inference, more expensive models, or centralized training/collection of labeled landmarks.
- Model Training Data Store: CSVs and numpy files under `backend/temp/Landmarks` and other `Landmarks/` directories that store labeled landmark vectors used to train models offline.

### Data Flows
- Camera stream / Image -> Frontend Pose Detection: raw video frames or uploaded images are processed locally.
- Landmark vectors -> Frontend Classifier: normalized landmark arrays are passed to the TFJS classifier.
- Load model & scaler -> Frontend: model and scaler JSON are fetched from `public/model` at app startup or on-demand.
- Prediction / Additional processing -> Frontend: if an optional backend is used, the backend returns predictions or additional analytics to the frontend.
- Training data -> Model Training Data Store: landmarks extracted from images are persisted as CSV/NumPy files for offline training.

### Assumptions and Trust Boundaries
- Browser performs all sensitive processing (landmark extraction, inference) by default — no user video frames are sent to external servers unless the optional backend is configured.
- The optional backend (if deployed) introduces a trust boundary: sending images/landmarks to the server requires secure transport (HTTPS) and privacy considerations.
- Model files in `public/model` are static and trusted by the client; updating them requires deployment.

### Notes and Next Steps
- If you want a Level-0 context diagram or a detailed Level-2 showing exact data formats (shape of landmarks, scaler parameters, metadata fields), say so and I will add it.
- I can also generate a PNG/SVG export of the diagram or add it to the repo README.

---
Generated on 2025-10-17
