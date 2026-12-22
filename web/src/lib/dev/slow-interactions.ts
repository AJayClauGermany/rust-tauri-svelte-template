import { onINP } from "web-vitals/attribution";

/** Warns when a click or key press takes long to show a result, and says where the time went. */
export const reportSlowInteractions = () => {
  onINP(
    ({ value, rating, attribution }) => {
      if (rating === "good") {
        return;
      }
      const { interactionTarget, inputDelay, processingDuration, presentationDelay } = attribution;
      console.warn(
        `Slow interaction: ${Math.round(value)} ms for ${interactionTarget ?? "a removed element"}`,
        `(${Math.round(inputDelay)} waiting, ${Math.round(processingDuration)} in event handlers,`,
        `${Math.round(presentationDelay)} until shown). Record it in the browser's Performance panel.`,
      );
    },
    {
      reportAllChanges: true,
      generateTarget: (node) =>
        node
          ? `${node.nodeName.toLowerCase()} "${node.textContent?.trim().slice(0, 40) ?? ""}"`
          : undefined,
    },
  );
};
