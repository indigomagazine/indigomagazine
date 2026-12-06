import { MEDIA } from "./media";
import movingGradient from "./movingGradiant.svg";
import "./Ultima.css";

export default function Ultima() {
  return (
    <main className="ultima-page">
      <article className="ultima-canvas">
        <header className="ultima-header">
          <h1 className="ultima-title">Ultima</h1>
          <p className="ultima-byline">By: Manogna Bedhu</p>
        </header>

        <section className="ultima-opening-pair" aria-label="Opening photography">
          <figure className="ultima-figure ultima-fig-grafiti">
            <img
              src={MEDIA.grafiti}
              alt="Model sitting on a rail in front of a graffiti-covered shutter"
              loading="eager"
            />
          </figure>

          <figure className="ultima-figure ultima-fig-green2">
            <img
              src={MEDIA.green2}
              alt="Back portrait of the model sitting on painted concrete"
              loading="eager"
            />
          </figure>
        </section>

        <section className="ultima-poem" aria-label="Ultima poem">
          <div className="ultima-split-couplet ultima-split-first">
            <p className="ultima-line ultima-line-left">
              Hands of metal, silt, and sympathy
            </p>
            <p className="ultima-line ultima-line-right">
              But sympathy overturns not duty
            </p>
          </div>

          <div className="ultima-stanza-center">
            <p className="ultima-line">Envelope me, carry me to your eternal</p>
            <p className="ultima-line">An ebb and flow, an action and consequence</p>
          </div>

          <div className="ultima-stanza-center">
            <p className="ultima-line">
              What is it that makes you believe in my birthplace?
            </p>
            <p className="ultima-line">
              It is darkened and stained, it is littered and worn.
            </p>
          </div>

          <div className="ultima-split-couplet ultima-split-second">
            <p className="ultima-line ultima-line-left">Take me anyhow</p>
            <p className="ultima-line ultima-line-right">I can become your pride</p>
          </div>

          <div className="ultima-stanza-center ultima-closing-stanza">
            <p className="ultima-line">Heal me, Ultima.</p>
            <p className="ultima-line">Hold me close.</p>
          </div>
        </section>

        <section className="ultima-mid-spread" aria-label="Mid-article photography">
          <figure className="ultima-figure ultima-fig-green1">
            <img
              src={MEDIA.green1}
              alt="Model seen through chain-link fence and foliage"
              loading="lazy"
            />
          </figure>

          <figure className="ultima-figure ultima-fig-pink3">
            <img
              src={MEDIA.pink3}
              alt="Close-up of white corset and bracelet beside a pink metal fence"
              loading="lazy"
            />
          </figure>
        </section>

        <section className="ultima-lower-gallery" aria-label="Closing photography">
          <div className="ultima-pink1-stage">
            <div className="ultima-gradient-frame" aria-hidden="true">
              <img
                src={movingGradient}
                alt=""
                className="ultima-gradient-img"
                loading="lazy"
              />
            </div>

            <figure className="ultima-figure ultima-fig-pink1">
              <img
                src={MEDIA.pink1}
                alt="Portrait of the model with gem tears in front of a pink fence at dusk"
                loading="lazy"
              />
            </figure>
          </div>

          <figure className="ultima-figure ultima-fig-pink2">
            <img
              src={MEDIA.pink2}
              alt="Wide shot of the model crouching in front of a pink fence"
              loading="lazy"
            />
          </figure>
        </section>
      </article>
    </main>
  );
}
