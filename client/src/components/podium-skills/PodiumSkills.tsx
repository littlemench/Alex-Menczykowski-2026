import svg from "./podium-skills.svg?raw";

/**
 * PodiumSkills: line illustration of the three Podium prototyping skills
 * (structure, implement, refine) and their file handoffs. Inlined so it takes the page's type and text colour, on a
 * transparent background. Generated from a script; edit the SVG directly.
 */
export default function PodiumSkills() {
  return <div className="podium-skills" dangerouslySetInnerHTML={{ __html: svg }} />;
}
