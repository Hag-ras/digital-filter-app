import React from "react";
import Plot from "react-plotly.js";

// The key is this line: "export const" makes it a named export.
export const FrequencyResponsePlot = ({ data }) => {
  if (!data) {
    return (
      <div className="bg-gray-800 rounded-lg flex items-center justify-center text-gray-400">
        Design a filter to see its frequency response.
      </div>
    );
  }

  return (
    <Plot
      data={[
        {
          x: data.frequencies,
          y: data.magnitude,
          type: "scatter",
          mode: "lines",
          name: "Magnitude",
          line: { color: "#2dd4bf" }, // Tailwind's teal-400
          yaxis: "y1",
        },
        {
          x: data.frequencies,
          y: data.phase,
          type: "scatter",
          mode: "lines",
          name: "Phase",
          line: { color: "#f87171" }, // Tailwind's red-400
          yaxis: "y2",
        },
      ]}
      layout={{
        autosize: true,
        margin: { l: 50, r: 50, b: 40, t: 40, pad: 4 },
        plot_bgcolor: "#1f2937", // gray-800
        paper_bgcolor: "#1f2937", // gray-800
        font: { color: "#d1d5db" }, // gray-300
        xaxis: {
          title: "Normalized Frequency (x π rad/sample)",
          gridcolor: "#374151", // gray-700
        },
        yaxis: {
          title: "Magnitude (dB)",
          titlefont: { color: "#2dd4bf" },
          tickfont: { color: "#2dd4bf" },
          gridcolor: "#374151",
        },
        yaxis2: {
          title: "Phase (radians)",
          titlefont: { color: "#f87171" },
          tickfont: { color: "#f87171" },
          overlaying: "y",
          side: "right",
          gridcolor: "#374151",
          zeroline: false,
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
