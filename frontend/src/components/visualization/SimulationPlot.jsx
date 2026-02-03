import React from "react";
import Plot from "react-plotly.js";

export const SimulationPlot = ({ inputSignal, outputSignal, progress }) => {
  if (!inputSignal || inputSignal.length === 0) {
    return (
      <div className="bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 h-full">
        Prepare a simulation to see the signal plot.
      </div>
    );
  }

  // Use slice to only show the part of the signal that has been "processed"
  const x = Array.from({ length: progress }, (_, i) => i);

  return (
    <Plot
      data={[
        {
          x: x,
          y: inputSignal.slice(0, progress),
          type: "scatter",
          mode: "lines",
          name: "Input Signal",
          line: { color: "#60a5fa" }, // blue-400
        },
        {
          x: x,
          y: outputSignal.slice(0, progress),
          type: "scatter",
          mode: "lines",
          name: "Filtered Signal",
          line: { color: "#34d399" }, // emerald-400
        },
      ]}
      layout={{
        title: "Simulation Playback",
        autosize: true,
        margin: { l: 50, r: 40, b: 40, t: 40, pad: 4 },
        plot_bgcolor: "#1f2937", // gray-800
        paper_bgcolor: "#1f2937", // gray-800
        font: { color: "#d1d5db" }, // gray-300
        xaxis: {
          title: "Sample Number",
          gridcolor: "#374151",
          range: [0, inputSignal.length], // Keep the x-axis static
        },
        yaxis: {
          title: "Amplitude",
          gridcolor: "#374151",
          zerolinecolor: "#4b5563",
          range: [-2, 2], // Keep y-axis static to prevent jumping
        },
        legend: {
          orientation: "h",
          yanchor: "bottom",
          y: 1.02,
          xanchor: "right",
          x: 1,
        },
      }}
      useResizeHandler={true}
      className="w-full h-full"
    />
  );
};
