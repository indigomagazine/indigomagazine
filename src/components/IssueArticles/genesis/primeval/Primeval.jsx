import { useEffect, useId, useRef, useState } from "react";
import Photobooth from "./Photobooth";

const POEM = [
  "locusts leaching oceans bellow",
  "deep plunges into echo",
  "swirling twirling magicko ebenome",
  "magimus mumble into the treble",
  "silent as loud cherry tops",
  "prum di pop prum di pop",
];

const PLATES = [
  { numeral: "I", src: "/images/plate-i.png", alt: "Two figures recline amid curling turquoise flourishes and layers of mottled earth-toned collage." },
  { numeral: "II", src: "/images/plate-ii.png", alt: "Two figures sit together in a textured collage of glittering wings, flowers, and winding vines." },
  { numeral: "VI", src: "/images/primeval-shell-cutout.webp", width: 1000, height: 951, alt: "Two reclining figures nestled inside an iridescent shell." },
  { numeral: "VII", src: "/images/primeval-subject-cutout.webp", width: 1229, height: 890, alt: "Two figures in patterned clothes reclining amid scattered flecks of glitter." },
  { numeral: "VIII", src: "/images/primeval-group-2.png", width: 406, height: 318, alt: "Two figures posed together in a cutout graphic." },
];

function PlateImage({ plate, className = "", lazy = false }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div role="img" aria-label={plate.alt} className={`grid min-h-24 place-content-center bg-[#d8c9ad] px-4 text-center text-ink ${className}`}>Plate {plate.numeral} is unavailable.</div>;
  }
  return <img src={plate.src} alt={plate.alt} width={plate.width ?? 1350} height={plate.height ?? 1080} loading={lazy ? "lazy" : "eager"} onError={() => setFailed(true)} className={className} />;
}

function Plate({ index, className = "", blend = false }) {
  return (
    <figure className={`min-w-0 ${className} ${blend ? "[mask-image:radial-gradient(ellipse_68%_64%_at_48%_46%,black_54%,#000e_66%,#0004_90%,transparent)]" : ""}`}>
      <PlateImage plate={PLATES[index]} lazy className="block h-auto w-full" />
    </figure>
  );
}

function PrimevalBackdrop({ poem = false, booth = false, poster = false }) {
  const [failed, setFailed] = useState(false);
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden bg-[#e7dcc2] ${poster || poem ? "bottom-0" : booth ? "bottom-0 [mask-image:linear-gradient(to_bottom,transparent,black_12rem,black_calc(100%_-_7rem),#000c_calc(100%_-_3rem),transparent)]" : "-bottom-16 [mask-image:linear-gradient(to_bottom,transparent,black_12rem,black_calc(100%_-_7rem),#000c_calc(100%_-_3rem),transparent)] sm:-bottom-28"}`}>
      {!failed && <img src="/images/primeval-texture.webp" alt="" width="1350" height="1080" loading="lazy" onError={() => setFailed(true)} className={`h-full w-full object-cover ${poem ? "object-[center_64%]" : booth ? "object-[center_58%]" : poster ? "object-center" : "object-[center_43%]"}`} />}
      <div className={`absolute inset-0 ${poem ? "bg-[linear-gradient(180deg,#e7dcc2_0%,transparent_20%,transparent_76%,#e7dcc2a8_92%,#e7dcc2_100%),radial-gradient(ellipse_at_center,#f1e8d4f7_0%,#f1e8d4e8_52%,#f1e8d46b_100%)]" : booth ? "bg-[linear-gradient(180deg,#78978f36_0%,#78978f9c_58%,#78978f36_78%,#e7dcc2_100%)]" : poster ? "" : "bg-[linear-gradient(180deg,#f1e8d46b_0%,#f1e8d424_42%,#e7dcc253_84%,#e7dcc292_100%)]"}`} />
    </div>
  );
}

function WritingFlourish() {
  return (
    <img src="/images/primeval-writing-flourish.png" alt="" aria-hidden="true" className="mx-auto block h-auto w-[min(100%,48rem)] opacity-75" />
  );
}

function CoverArtwork({ narrow = false, onImageError }) {
  const id = useId();
  const width = narrow ? 560 : 1120;
  const seam = narrow ? 236 : 255;
  const photoY = narrow ? 95 : 30;
  const photoHeight = narrow ? 740 : 896;
  const height = photoY + photoHeight;
  const inset = narrow ? 13 : 23;
  const artworkShowThrough = 0.58;
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} className={`pointer-events-none absolute inset-x-0 top-0 w-full [mask-image:linear-gradient(to_bottom,black_76%,transparent)] sm:[mask-image:linear-gradient(to_bottom,black_72%,transparent)] ${narrow ? "visible sm:invisible" : "invisible sm:visible"}`}>
      <defs>
        <text id={`${id}-title`} x={inset} y={seam + (narrow ? 19 : 31)} fontSize={narrow ? 125 : 245} textLength={width - inset * 2} lengthAdjust="spacingAndGlyphs" className="font-cover font-black">Genesis</text>
        <path id={`${id}-star`} d="M0 -19C4 -8 8 -4 19 0C8 4 4 8 0 19C-4 8 -8 4 -19 0C-8 -4 -4 -8 0 -19Z" />
        <clipPath id={`${id}-lower`}><rect y={seam} width={width} height={height - seam} /></clipPath>
        <linearGradient id={`${id}-beige-fade`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={photoY} y2={seam}>
          <stop stopColor="white" stopOpacity="0" /><stop offset=".32" stopColor="white" stopOpacity=".3" /><stop offset="1" stopColor="white" stopOpacity={artworkShowThrough} />
        </linearGradient>
        <mask id={`${id}-beige`} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height} style={{ maskType: "alpha" }}>
          <rect y={photoY} width={width} height={seam - photoY} fill={`url(#${id}-beige-fade)`} /><use href={`#${id}-title`} fill="#fff" opacity={artworkShowThrough} clipPath={`url(#${id}-lower)`} />
        </mask>
        <mask id={`${id}-poster`} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height} style={{ maskType: "luminance" }}>
          <use href={`#${id}-title`} fill="#fff" />
          <use href={`#${id}-star`} x={width - (narrow ? 30 : 46)} y={narrow ? 41 : 42} fill="#fff" />
          <rect y={seam} width={width} height={height - seam} fill="#fff" />
          <use href={`#${id}-title`} fill="#000" clipPath={`url(#${id}-lower)`} />
        </mask>
        <pattern id={`${id}-dots`} width={narrow ? 4 : 5} height={narrow ? 4 : 5} patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r=".83" fill="#33251c" /></pattern>
      </defs>
      <image href={PLATES[1].src} y={photoY} width={width} height={photoHeight} preserveAspectRatio="xMidYMin slice" mask={`url(#${id}-beige)`} />
      <g mask={`url(#${id}-poster)`}>
        <rect width={width} height={height} fill="#6b5140" /><image href={PLATES[1].src} y={photoY} width={width} height={photoHeight} preserveAspectRatio="xMidYMin slice" onError={onImageError} /><rect width={width} height={height} fill={`url(#${id}-dots)`} opacity=".14" />
      </g>
    </svg>
  );
}

function Cover() {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <section aria-labelledby="issue-title" className="-mx-5 sm:-mx-10 lg:-mx-14">
      <h1 id="issue-title" className="sr-only">Genesis</h1>
      <div className="relative mx-auto aspect-[560/740] w-full text-[#36271c] sm:aspect-[1120/700]">
        <CoverArtwork narrow onImageError={() => setImageFailed(true)} />
        <CoverArtwork onImageError={() => setImageFailed(true)} />
        {imageFailed && <p className="absolute inset-x-0 bottom-20 mx-auto w-fit bg-paper px-3 py-2 text-sm text-ink">Cover photograph unavailable</p>}
      </div>
    </section>
  );
}

export default function Primeval() {
  const welcomeDialog = useRef(null);
  const [welcomeOpen, setWelcomeOpen] = useState(true);
  const [titleFailed, setTitleFailed] = useState(false);

  useEffect(() => {
    if (welcomeOpen && welcomeDialog.current && !welcomeDialog.current.open) {
      welcomeDialog.current.showModal();
    }
  }, [welcomeOpen]);

  function closeWelcome() {
    if (welcomeDialog.current?.open) welcomeDialog.current.close();
    setWelcomeOpen(false);
  }

  return (
    <div id="top" className="min-h-screen bg-[#e7dcc2] text-ink">
      <dialog
        ref={welcomeDialog}
        aria-labelledby="welcome-title"
        onCancel={(event) => { event.preventDefault(); closeWelcome(); }}
        onClose={() => setWelcomeOpen(false)}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-[36rem] overflow-y-auto border-0 bg-transparent p-0 text-[#36271c] backdrop:bg-[#211b17]/75"
      >
        <div className="border-[3px] border-double border-[#5c3e2e]/60 bg-[#f1e8d4]/82 px-6 py-7 text-center font-primeval sm:px-10 sm:py-9">
          <div className="mx-auto mb-2 max-w-[20rem]"><WritingFlourish /></div>
          <h2 id="welcome-title" className="text-4xl italic sm:text-5xl">primeval</h2>
          <div className="mx-auto my-5 max-w-[27rem] space-y-1 text-lg italic leading-relaxed sm:text-xl">
            {POEM.map((line) => <p key={line}>{line}</p>)}
          </div>
          <p className="mb-5 italic leading-relaxed text-[#5c3e2e]">
            <span className="block text-base sm:text-lg">writing by</span>
            <span className="block text-xl sm:text-2xl">zenah itani</span>
          </p>
          <div className="mx-auto mb-4 max-w-[20rem]"><WritingFlourish /></div>
          <div className="mt-4 flex justify-center">
            <button type="button" onClick={closeWelcome} className="min-h-11 bg-[#5c3e2e]/40 px-5 py-2 text-sm text-[#36271c] transition-colors hover:bg-[#5c3e2e]/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5c3e2e]">
              enter
            </button>
          </div>
        </div>
      </dialog>
      <main className="mx-auto max-w-[1512px] px-5 sm:px-10 lg:px-14">
        <Cover />
        <section id="photographs" aria-labelledby="photo-title" className="relative isolate -mx-5 scroll-mt-5 overflow-hidden font-primeval text-[#36271c] sm:-mx-10 lg:-mx-14">
          <div className="relative isolate mx-auto min-h-[40rem] sm:min-h-[44rem]">
            <div className="pointer-events-none absolute inset-0 z-0 isolate [mask-image:linear-gradient(to_bottom,transparent_0%,black_12%,black_calc(100%_-_12rem),transparent_100%)]">
              <PrimevalBackdrop poster />
              <div className="absolute inset-0 mx-auto grid max-w-[82rem] grid-cols-3 items-center gap-1 px-1 pt-28 sm:gap-4 sm:px-2 sm:pt-36 md:gap-5">
                <Plate index={3} blend className="relative z-10 w-full drop-shadow-[0_8px_14px_#36271c38] md:translate-y-7 md:-rotate-2" />
                <Plate index={2} className="relative z-20 w-full drop-shadow-[0_12px_20px_#36271c40]" />
                <Plate index={4} className="relative z-10 w-full drop-shadow-[0_8px_14px_#36271c38] md:translate-y-7 md:rotate-2" />
              </div>
              <div aria-hidden="true" className="absolute inset-0 z-30 opacity-15 mix-blend-multiply [mask-image:linear-gradient(to_bottom,transparent_18%,black_48%,black_100%)] [background-image:radial-gradient(circle,#5c3e2e_0.75px,transparent_0.9px)] [background-size:5px_5px]" />
            </div>
            <div className="relative z-10 px-8 pb-8 pt-12 sm:px-14 sm:pb-10 sm:pt-16">
              <h2 id="photo-title" className="mx-auto mb-5 w-[min(65%,28rem)] text-center">
                {titleFailed ? <span className="font-primeval text-4xl italic sm:text-6xl">Primeval</span> : <img src="/images/primeval-lettering.png" alt="Primeval" width="918" height="282" onError={() => setTitleFailed(true)} className="block h-auto w-full" />}
              </h2>
              <div aria-hidden="true" className="pointer-events-none absolute right-8 top-8 hidden h-40 w-2 bg-[#241b16] md:block" />
            </div>
          </div>
          <div className="relative isolate z-20 -mt-48 pt-48">
            <PrimevalBackdrop booth />
            <div className="-mt-12 sm:-mt-16">
              <Photobooth />
            </div>
            <footer>
              <div className="mx-auto flex max-w-[1512px] flex-wrap items-center justify-between gap-x-4 px-5 py-6 sm:px-10 lg:px-14"><a href="https://indigomagazinetx.com/" className="inline-flex min-h-11 items-center font-display text-2xl font-semibold hover:underline">Indigo Magazine</a></div>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
