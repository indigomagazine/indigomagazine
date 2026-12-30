import { useEffect, useRef, useState } from "react";

const PHOTO_COUNT = 3;
const PHOTO_WIDTH = 640;
const PHOTO_HEIGHT = 480;
const PRIMARY_STYLE = "inline-flex min-h-11 items-center justify-center px-5 py-2 text-base focus-visible:outline-ink disabled:cursor-wait";
const SECONDARY_STYLE = "inline-flex min-h-11 items-center justify-center bg-[#5c3e2e] px-3 py-2 text-base text-paper hover:bg-[#493022] focus-visible:outline-ink disabled:cursor-wait";

function releaseCamera(stream) {
  stream?.getTracks().forEach((track) => track.stop());
}

async function createStrip(photos) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");

  const margin = 36;
  const gap = 18;
  const header = 108;
  const footer = 108;
  canvas.width = PHOTO_WIDTH + margin * 2;
  canvas.height = header + PHOTO_HEIGHT * photos.length + gap * (photos.length - 1) + footer;
  await document.fonts.load('italic 52px "IM Fell English"');

  context.fillStyle = "#f1e8d4";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#383627";
  context.font = 'italic 52px "IM Fell English", Georgia, serif';
  context.fillText("primeval", canvas.width / 2, header / 2);

  for (const [index, src] of photos.entries()) {
    const image = new Image();
    image.src = src;
    await image.decode();
    context.drawImage(image, margin, header + index * (PHOTO_HEIGHT + gap), PHOTO_WIDTH, PHOTO_HEIGHT);
  }

  context.fillStyle = "#5c3e2e";
  context.font = 'italic 52px "IM Fell English", Georgia, serif';
  context.fillText("indigo magazine", canvas.width / 2, canvas.height - footer / 2);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Image export failed"))), "image/png");
  });
}

export default function Photobooth() {
  const video = useRef(null);
  const primary = useRef(null);
  const stream = useRef(null);
  const request = useRef(0);
  const [mode, setMode] = useState("off");
  const [photos, setPhotos] = useState([]);
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const complete = photos.length === PHOTO_COUNT;

  useEffect(() => () => {
    request.current += 1;
    releaseCamera(stream.current);
    stream.current = null;
  }, []);

  function stopCamera() {
    request.current += 1;
    releaseCamera(stream.current);
    stream.current = null;
    if (video.current) video.current.srcObject = null;
    setMode("off");
  }

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setNotice("Camera access isn’t available here. Try opening the published page in a browser.");
      return;
    }

    setMode("starting");
    setNotice("");
    const currentRequest = ++request.current;
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false,
      });
      const player = video.current;
      if (request.current !== currentRequest || !player) {
        releaseCamera(media);
        return;
      }

      stream.current = media;
      player.srcObject = media;
      media.getVideoTracks().forEach((track) => {
        track.addEventListener("ended", () => {
          if (stream.current !== media) return;
          stopCamera();
          setNotice("The camera disconnected. Start it again to continue.");
        }, { once: true });
      });
      await player.play();
      if (request.current === currentRequest) setMode("live");
    } catch (error) {
      if (request.current !== currentRequest) return;
      stopCamera();
      setNotice(error instanceof DOMException && error.name === "NotAllowedError"
        ? "Camera access was blocked. Allow camera access in your browser, then try again."
        : "The camera couldn’t start. Check that a camera is connected and try again.");
    }
  }

  function takePhoto() {
    const player = video.current;
    if (!player?.videoWidth || !player.videoHeight) {
      setNotice("The camera is still getting ready. Try again in a moment.");
      return;
    }

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) {
      setNotice("This browser couldn’t capture the photo.");
      return;
    }

    const ratio = PHOTO_WIDTH / PHOTO_HEIGHT;
    const width = Math.min(player.videoWidth, player.videoHeight * ratio);
    const height = width / ratio;
    canvas.width = PHOTO_WIDTH;
    canvas.height = PHOTO_HEIGHT;
    context.translate(PHOTO_WIDTH, 0);
    context.scale(-1, 1);
    context.drawImage(player, (player.videoWidth - width) / 2, (player.videoHeight - height) / 2, width, height, 0, 0, PHOTO_WIDTH, PHOTO_HEIGHT);
    const next = [...photos, canvas.toDataURL("image/jpeg", 0.92)];
    setPhotos(next);
    setNotice("");
    if (next.length === PHOTO_COUNT) stopCamera();
  }

  async function downloadStrip() {
    setSaving(true);
    setNotice("");
    try {
      const blob = await createStrip(photos);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "genesis-photo-strip.png";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice("Your strip is ready to save.");
    } catch {
      setNotice("The strip couldn’t be saved. Please try downloading it again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="photobooth-title" className="mx-auto max-w-[53rem] px-5 pt-18 pb-8 font-primeval text-ink sm:px-10 sm:pt-24 sm:pb-12">
      <header className="mb-6 text-center sm:mb-8">
        <h3 id="photobooth-title" className="text-[clamp(2.75rem,7vw,4.75rem)] leading-tight italic">photobooth</h3>
        <p className="mt-2 text-base leading-relaxed">take three photos and save your strip...</p>
      </header>

      <div className="grid items-start gap-5 sm:grid-cols-[minmax(0,1fr)_10rem] sm:gap-7">
        <div className="min-w-0">
          <div className={`relative isolate aspect-[4/3] overflow-hidden ${mode === "live" ? "bg-[#ded0b1]" : "[mask-image:url(/images/primeval-edge.svg)] [mask-repeat:no-repeat] [mask-size:100%_100%]"}`}>
            <video ref={video} muted playsInline aria-hidden="true" className={`absolute inset-0 size-full -scale-x-100 object-cover ${mode === "live" ? "" : "invisible"}`} />
            {mode !== "live" && (
              <div className="absolute inset-0 grid content-center justify-items-center gap-3 bg-cover bg-center p-5 text-center text-ink [background-image:radial-gradient(ellipse_at_center,#f1e8d4f0_14%,#e7dcc2c9_62%,#d9c9a893),url(/images/primeval-texture.webp)]">
                <svg aria-hidden="true" viewBox="0 0 96 76" fill="none" className="w-16 sm:w-20">
                  <path d="M12 9v12m0-12h12m60 0v12m0-12H72M12 67V55m0 12h12m60 0V55m0 12H72M32 24l5-7h22l5 7h8a5 5 0 0 1 5 5v25a5 5 0 0 1-5 5H24a5 5 0 0 1-5-5V29a5 5 0 0 1 5-5h8Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="48" cy="41" r="12" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="68" cy="31" r="2" fill="currentColor" />
                </svg>
                <p className="text-base italic">{mode === "starting" ? "Waiting for camera permission" : complete ? "Your strip is complete" : "Camera off"}</p>
              </div>
            )}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2">
            <button
              ref={primary}
              type="button"
              className={`${PRIMARY_STYLE} bg-[#5c3e2e] text-paper hover:bg-[#493022]`}
              disabled={mode === "starting" || saving}
              onClick={complete ? downloadStrip : mode === "live" ? takePhoto : startCamera}
            >
              {saving ? "preparing strip…" : complete ? "download strip" : mode === "live" ? `take photo ${photos.length + 1}` : mode === "starting" ? "starting camera…" : "start camera"}
            </button>
            {mode === "live" && <button type="button" className={SECONDARY_STYLE} onClick={() => { stopCamera(); primary.current?.focus(); }}>turn off camera</button>}
            {photos.length > 0 && <button type="button" className={SECONDARY_STYLE} disabled={saving || mode === "starting"} onClick={() => { setPhotos([]); setNotice(""); primary.current?.focus(); }}>clear photos</button>}
          </div>
          <p role="status" className="mt-2 min-h-5 text-sm leading-relaxed text-[#5c3e2e]">{notice || `${photos.length} of ${PHOTO_COUNT} photos taken`}</p>
        </div>

        <figure className="bg-paper p-3 text-center shadow-[0_5px_18px_#5946272b] sm:mt-3 sm:rotate-2">
          <figcaption className="mb-2 w-full text-center text-2xl leading-none italic">primeval</figcaption>
          <ol role="list" aria-label="Photo strip preview" className="grid grid-cols-3 gap-1.5 sm:grid-cols-1">
            {Array.from({ length: PHOTO_COUNT }, (_, index) => (
              <li key={index} className="grid aspect-[4/3] min-w-0 place-items-center overflow-hidden bg-[#e1d5b9] text-sm text-ink">
                {photos[index] ? <img src={photos[index]} alt={`Captured photo ${index + 1}`} className="size-full object-cover" /> : <span aria-label={`Empty photo ${index + 1}`}>0{index + 1}</span>}
              </li>
            ))}
          </ol>
          <p className="mt-2 text-2xl leading-none italic text-[#5c3e2e]">indigo magazine</p>
        </figure>
      </div>
    </section>
  );
}
