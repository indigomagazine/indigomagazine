import { useId, useState } from "react";
import Photobooth from "./Photobooth";

const POEM = [
  "Locusts leaching oceans bellow",
  "Deep plunges into echo",
  "Swirling twirling magicko ebenome",
  "Magimus mumble into the treble",
  "Silent as loud cherry tops",
  "Prum di pop prum di pop",
];

const PLATES = [
  { numeral: "I", src: "/images/plate-i.png", alt: "Two figures recline amid curling turquoise flourishes and layers of mottled earth-toned collage." },
  { numeral: "II", src: "/images/plate-ii.png", alt: "Two figures sit together in a textured collage of glittering wings, flowers, and winding vines." },
  { numeral: "VI", src: "/images/primeval-shell-cutout.webp", width: 1000, height: 951, alt: "Two reclining figures nestled inside an iridescent shell." },
  { numeral: "VII", src: "/images/primeval-subject-cutout.webp", width: 1229, height: 890, alt: "Two figures in patterned clothes reclining amid scattered flecks of glitter." },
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

function PrimevalBackdrop({ poem = false, booth = false }) {
  const [failed, setFailed] = useState(false);
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden bg-[#e7dcc2] ${poem ? "bottom-0" : "-bottom-16 [mask-image:linear-gradient(to_bottom,transparent,black_8rem,black_calc(100%_-_7rem),#000c_calc(100%_-_3rem),transparent)] sm:-bottom-28"}`}>
      {!failed && <img src="/images/primeval-texture.webp" alt="" width="1350" height="1080" loading="lazy" onError={() => setFailed(true)} className={`h-full w-full object-cover ${poem ? "object-[center_64%]" : booth ? "object-[center_58%]" : "object-[center_43%]"}`} />}
      <div className={`absolute inset-0 ${poem ? "bg-[linear-gradient(180deg,#e7dcc2_0%,transparent_20%,transparent_80%,#e7dcc2_100%),radial-gradient(ellipse_at_center,#f1e8d4f7_0%,#f1e8d4e8_52%,#f1e8d46b_100%)]" : booth ? "bg-[radial-gradient(ellipse_at_center,#f1e8d4e8_10%,#f1e8d4bd_57%,#e7dcc28c_100%)]" : "bg-[linear-gradient(180deg,#f1e8d46b_0%,#f1e8d424_42%,#e7dcc253_84%,#e7dcc292_100%)]"}`} />
    </div>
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
  const [titleFailed, setTitleFailed] = useState(false);
  return (
    <div id="top" className="min-h-screen bg-[#e7dcc2] text-ink">
      <main className="mx-auto max-w-[1512px] px-5 sm:px-10 lg:px-14">
        <Cover />
        <section id="photographs" aria-labelledby="photo-title" className="relative isolate -mx-5 scroll-mt-5 overflow-hidden font-primeval text-ink sm:-mx-10 lg:-mx-14">
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-[0.16] mix-blend-soft-light [mask-image:linear-gradient(to_bottom,transparent,black_8rem)]"><defs><filter id="primeval-grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch" /></filter><pattern id="primeval-grain-tile" width="160" height="160" patternUnits="userSpaceOnUse"><rect width="160" height="160" filter="url(#primeval-grain)" /></pattern></defs><rect width="100%" height="100%" fill="url(#primeval-grain-tile)" /></svg>
          <div className="relative isolate z-10 pt-12 sm:pt-20">
            <PrimevalBackdrop />
            <h2 id="photo-title" className="mx-auto mb-3 w-[min(78%,34rem)] text-center">
              {titleFailed ? <span className="font-primeval text-5xl italic sm:text-7xl">Primeval</span> : <img src="/images/primeval-lettering.png" alt="Primeval" width="918" height="282" onError={() => setTitleFailed(true)} className="mx-auto block h-auto w-full drop-shadow-[0_1px_9px_#f1e8d4cc]" />}
            </h2>
            <p className="mb-8 text-center text-base italic text-[#5c3e2e] sm:mb-12 sm:text-lg">an issue about beginnings, nature, and the wild</p>
            <div className="mx-auto grid max-w-[68rem] items-center gap-4 px-6 sm:grid-cols-[.8fr_1.2fr] sm:gap-2 sm:px-10">
              <Plate index={3} blend className="sm:order-2 sm:mt-10 sm:translate-y-6" /><Plate index={2} className="w-3/4 translate-y-2 justify-self-center sm:w-full sm:translate-y-0" />
            </div>
          </div>
          <div className="relative isolate z-20">
            <PrimevalBackdrop booth />
            <Photobooth />
          </div>
          <section id="the-issue" aria-labelledby="poem-title" className="relative isolate mt-8 scroll-mt-5 px-5 pt-12 pb-14 text-center sm:mt-16 sm:pt-16 sm:pb-20">
            <PrimevalBackdrop poem /><h3 id="poem-title" className="sr-only">The poem</h3><p aria-hidden="true" className="mb-5 text-xl tracking-[0.3em] text-[#5c3e2e]">✦ ✧ ✦</p>
            <div className="mx-auto max-w-[40rem] text-[clamp(1.25rem,3.5vw,2rem)] leading-[1.7] italic sm:leading-[1.9]">{POEM.map((line) => <p key={line}>{line}</p>)}</div><p aria-hidden="true" className="mt-6 text-xl tracking-[0.3em] text-[#5c3e2e]">✦ ✧ ✦</p>
          </section>
        </section>
      </main>
      <footer className="bg-cover bg-[center_68%] [background-image:linear-gradient(to_bottom,#e7dcc2,#e7dcc2d9),url(/images/primeval-texture.webp)]">
        <div className="mx-auto flex max-w-[1512px] flex-wrap items-center justify-between gap-x-4 px-5 py-6 sm:px-10 lg:px-14"><a href="https://indigomagazinetx.com/" className="inline-flex min-h-11 items-center font-display text-2xl font-semibold hover:underline">Indigo Magazine</a></div>
      </footer>
    </div>
  );
}
