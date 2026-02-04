import React from "react";
import Plot from "react-plotly.js";

export const SimulationPlot = ({
  inputSignal,
  outputSignal,
  phaseCorrectedSignal,
  progress,
}) => {
  if (!inputSignal || inputSignal.length === 0) {
    return (
      <div className="bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 h-full">
        Prepare a simulation to see the signal plot.
      </div>
    );
  }

  const x = Array.from({ length: progress }, (_, i) => i);
  const traces = [
    {
      x: x,
      y: inputSignal.slice(0, progress),
      type: "scatter",
      mode: "lines",
      name: "Input Signal",
      line: { color: "#60a5fa" },
    },
    {
      x: x,
      y: outputSignal.slice(0, progress),
      type: "scatter",
      mode: "lines",
      name: "Filtered Signal",
      line: { color: "#34d399" },
    },
  ];

  if (
    phaseCorrectedSignal &&
    phaseCorrectedSignal.length > 0 &&
    JSON.stringify(outputSignal) !== JSON.stringify(phaseCorrectedSignal)
  ) {
    traces.push({
      x: x,
      y: phaseCorrectedSignal.slice(0, progress),
      type: "scatter",
      mode: "lines",
      name: "Phase-Corrected",
      line: { color: "#facc15" }, // yellow-400
    });
  }

  return (
    <Plot
      data={traces}
      layout={{
        title: "Simulation Playback",
      }}
      useResizeHandler={true}
      className="w-full h-full"
    />
  );
};
