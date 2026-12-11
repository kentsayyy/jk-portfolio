"use client";

import { useRef, useState } from "react";
import { DemoShell } from "./DemoShell";

export function CameraDemo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState("Tap start to use your webcam");

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setStatus("Camera on — capture when ready");
    } catch {
      setStatus("Camera permission denied or unavailable");
    }
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    const data = canvas.toDataURL("image/jpeg", 0.85);
    setPreview(data);
    setStatus("Captured — on Android the Cordova app saves to Gallery");

    const stream = video.srcObject as MediaStream | null;
    stream?.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
  };

  const download = () => {
    if (!preview) return;
    const a = document.createElement("a");
    a.href = preview;
    a.download = `capture-${Date.now()}.jpg`;
    a.click();
  };

  return (
    <DemoShell
      title="Camera Capture App"
      subtitle="Browser version of the Cordova camera flow — uses your webcam here instead of the phone lens."
      note="On Android the real app uses navigator.camera.getPicture and saves to the Pictures folder."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-white/8 bg-black/40">
          {!preview ? (
            <video ref={videoRef} className="aspect-[4/3] w-full bg-black object-cover" playsInline muted />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Captured" className="aspect-[4/3] w-full object-cover" />
          )}
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-sm text-[#c3d1b4]">{status}</p>
          <button
            type="button"
            onClick={startCamera}
            className="rounded-lg bg-[#d9f27a] py-2.5 text-sm font-medium text-[#14290f]"
          >
            Start camera
          </button>
          <button type="button" onClick={capture} className="rounded-lg bg-white/10 py-2.5 text-sm text-white">
            Take photo
          </button>
          {preview ? (
            <button type="button" onClick={download} className="rounded-lg border border-white/10 py-2.5 text-sm text-white">
              Download JPEG
            </button>
          ) : null}
        </div>
      </div>
    </DemoShell>
  );
}
