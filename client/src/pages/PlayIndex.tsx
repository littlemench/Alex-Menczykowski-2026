import Layout from "@/components/Layout";
import ShotsBurst from "@/components/shots-burst/ShotsBurst";
import LJEqualiser from "@/components/lj-equaliser/LJEqualiser";
import AnimatedThumbnail from "@/components/animated-thumbnail/AnimatedThumbnail";
import PeelSticker from "@/components/peel-sticker/PeelSticker";

export default function PlayIndex() {
  return (
    <Layout>
      <section className="layout-grid">
        <div className="space-y-16">
          {/* Shots: film photos hard-cutting behind the logo on hover */}
          <div className="content-width">
            <AnimatedThumbnail href="http://shots.photography/" label="Shots" tooltip="Shots Photography" touchMode="whileVisible">
              {({ active, reducedMotion }) => <ShotsBurst active={active} reducedMotion={reducedMotion} />}
            </AnimatedThumbnail>
          </div>

          {/* Kobalt25: peeling clear-vinyl sticker */}
          <div className="content-width">
            <AnimatedThumbnail href="/play/kobalt25" label="Kobalt25" tooltip="Kobalt 25">
              {({ active }) => (
                <PeelSticker
                  src="/kobalt25/sticker-25-years.png"
                  dieCutSrc="/kobalt25/sticker-25-years-diecut.png"
                  alt="Kobalt 25 years sticker"
                  active={active}
                  style={{ width: "62%" }}
                />
              )}
            </AnimatedThumbnail>
          </div>

          {/* List Jockey: the wordmark's pixels become an equaliser on hover */}
          <div className="content-width">
            <AnimatedThumbnail href="/play/listjockey" label="List Jockey" touchMode="whileVisible">
              {({ active, reducedMotion }) => <LJEqualiser active={active} reducedMotion={reducedMotion} />}
            </AnimatedThumbnail>
          </div>
        </div>

        <div className="content-width space-y-6 mt-24">
          <p>
            A place to store the work and projects on the periphery. Examples of where i've explored new technologies, side hustles, and ideas across the Design spectrum.
          </p>
        </div>
      </section>
    </Layout>
  );
}
