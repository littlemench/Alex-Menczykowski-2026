import ReviewFlowGif from "@/components/kosign-onboarding/ReviewFlowGif";

/** Export-only page (not linked, not merged): the GIF version of the KOSIGN
 *  review animation, centred on white for capture. */
export default function ExportKosignReview() {
  return (
    <div style={{ background: "#fff", minHeight: "100vh", display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
      <div id="kg-stage" style={{ width: 480, padding: "44px 60px 64px", background: "#fff" }}>
        <ReviewFlowGif />
      </div>
    </div>
  );
}
