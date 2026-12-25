const basis = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21";
const modellPfad = "https://storage.googleapis.com/mediapipe-models/" +
    "pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

export async function ladePoseModell(modus) {
    const { FilesetResolver, PoseLandmarker } = await import(basis + "/vision_bundle.mjs");
    const vision = await FilesetResolver.forVisionTasks(basis + "/wasm");

    return PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: modellPfad },
        runningMode: modus,
        numPoses: 1,
    });
}

export function istSichtbar(punkt) {
    return punkt && punkt.visibility >= 0.6 &&
        punkt.x >= 0 && punkt.x <= 1 && punkt.y >= 0 && punkt.y <= 1;
}
