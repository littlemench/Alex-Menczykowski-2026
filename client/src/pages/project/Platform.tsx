import Layout from "@/components/Layout";
import MediaFrame from "@/components/media-frame/MediaFrame";
import PodiumMerge from "@/components/podium-merge/PodiumMerge";
import PodiumMapping from "@/components/podium-mapping/PodiumMapping";
import ProofPoints from "@/components/ProofPoints";
import PodiumSkills from "@/components/podium-skills/PodiumSkills";
import PodiumLockup from "@/components/podium-lockup/PodiumLockup";
import PodiumAgreements from "@/components/podium-agreements/PodiumAgreements";
import { Link } from "wouter";
import { sections, proofPointSections } from "@/content/platform.content";

export default function PlatformProject() {
  return (
    <Layout>
      <article className="layout-grid">
        <div className="space-y-24">

          {/* Sub-header + hero image */}
          <div className="space-y-12">
            <div>
              <p className="sub-header">A new generation of data processing tools for the Kobalt music group</p>
            </div>
            <figure className="media-width mf-wrap">
              <MediaFrame>
                <img src="/platform/podium-components.webp" alt="Podium Components: KTech's design system and component registry, with a live example application" />
              </MediaFrame>
            </figure>
          </div>

          {/* Context */}
          <section className="space-y-6 content-width">
            <h2>Context</h2>
            {sections.context.map((p, i) => <p key={i}>{p}</p>)}
          </section>

          {/* One platform, two brands: the nav dissolves between amra and Kobalt */}
          <figure className="media-width">
            <PodiumLockup />
          </figure>

          {/* The real problem */}
          <section className="space-y-6 content-width">
            <h2>The real problem</h2>
            {sections.realProblem.map((p, i) => <p key={i}>{p}</p>)}
          </section>

          {/* The prototyping skills: structure, implement, refine, and the guides they read */}
          {/* wider than the other media so the diagram's labels stay legible */}
          <figure className="w-full lg:w-[62%] mx-auto">
            <PodiumSkills />
          </figure>

          {/* My role */}
          <section className="space-y-6 content-width">
            <h2>My role</h2>
            {sections.myRole.map((p, i) => <p key={i}>{p}</p>)}
          </section>

          {/* Reviewing an IP cluster: scroll, retain, merge */}
          <figure className="media-width">
            <PodiumMerge />
          </figure>

          {/* Strategy */}
          <section className="space-y-6 content-width">
            <h2>Strategy, tradeoffs and key decisions</h2>
            <p>{sections.strategyIntro}</p>
            <ul className="list-disc pl-5 space-y-4">
              {sections.strategyDecisions.map((d, i) => <li key={i}>{d}</li>)}
            </ul>
          </section>

          {/* Agreements: create from a template, then define a block's territories */}
          <figure className="media-width">
            <PodiumAgreements />
          </figure>

          {/* Proof points */}
          <section className="space-y-6 content-width">
            <h2>Results</h2>
            <ProofPoints sections={proofPointSections} />
          </section>

          {/* Work mapping: select versions, then drag writers into shared lanes */}
          <figure className="media-width">
            <PodiumMapping />
          </figure>

          {/* Reflection */}
          <section className="space-y-6 content-width">
            <h2>Reflection</h2>
            {sections.reflection.map((p, i) => <p key={i}>{p}</p>)}
          </section>

        </div>

        <footer className="mt-32 content-width">
          <Link href="/work">
            <a className="text-sm font-medium hover:underline">← Back to Work</a>
          </Link>
        </footer>
      </article>
    </Layout>
  );
}
