import { useState, useRef, useCallback } from "react";
import { message } from "antd";
import { getFilterCoefficients } from "../api/dspApi";
import { applyFilter } from "../utils/simulationEngine";

export function useSimulation() {
  const [inputSignal, setInputSignal] = useState([]);
  const [outputSignal, setOutputSignal] = useState([]);
  const [phaseCorrectedSignal, setPhaseCorrectedSignal] = useState([]);
  const [simulationStatus, setSimulationStatus] = useState("idle");
  const [simulationProgress, setSimulationProgress] = useState(0);
  const [simulationSpeed, setSimulationSpeed] = useState(5);
  const [numSamples, setNumSamples] = useState(10000);
  const animationFrameId = useRef(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [drawnSignal, setDrawnSignal] = useState([]);

  const handleResetSimulation = useCallback(() => {
    cancelAnimationFrame(animationFrameId.current);
    setSimulationStatus("idle");
    setSimulationProgress(0);
    setOutputSignal([]);
    setPhaseCorrectedSignal([]); // Reset the new signal
  }, []);

  const handlePrepareSimulation = useCallback(() => {
    handleResetSimulation();
    const signal = new Float32Array(numSamples);
    for (let i = 0; i < numSamples; i++) {
      const lowFreq = Math.sin(2 * Math.PI * 20 * (i / numSamples));
      const highFreq = 0.5 * Math.sin(2 * Math.PI * 250 * (i / numSamples));
      signal[i] = lowFreq + highFreq;
    }
    setInputSignal(Array.from(signal));
    message.success(
      `${numSamples.toLocaleString()} point test signal generated.`,
    );
  }, [handleResetSimulation, numSamples]);

  // The main run function now takes both the main filter and the combined filter state
  const runSimulation = useCallback(
    async (mainFilterState, combinedFilterState) => {
      if (inputSignal.length === 0)
        return message.warning("Please prepare a signal first.");
      if (
        mainFilterState.poles.length === 0 &&
        mainFilterState.zeros.length === 0
      )
        return message.warning("Please design a filter first.");

      setSimulationStatus("running");

      // --- Get Coefficients for BOTH filters ---
      const mainCoeffs = await getFilterCoefficients(mainFilterState);
      const combinedCoeffs = await getFilterCoefficients(combinedFilterState);

      if (!mainCoeffs || !combinedCoeffs) {
        setSimulationStatus("idle");
        return message.error("Could not get filter coefficients.");
      }

      // --- Calculate BOTH output signals ---
      const regularFilteredSignal = applyFilter(
        inputSignal,
        mainCoeffs.b,
        mainCoeffs.a,
      );
      const phaseCorrectedFilteredSignal = applyFilter(
        inputSignal,
        combinedCoeffs.b,
        combinedCoeffs.a,
      );

      setOutputSignal(Array.from(regularFilteredSignal));
      setPhaseCorrectedSignal(Array.from(phaseCorrectedFilteredSignal));

      let startTime = null;
      const animate = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const duration = simulationSpeed * 1000;
        const progress = Math.min(
          Math.floor((elapsed / duration) * inputSignal.length),
          inputSignal.length,
        );
        setSimulationProgress(progress);

        if (progress < inputSignal.length) {
          animationFrameId.current = requestAnimationFrame(animate);
        } else {
          setSimulationStatus("finished");
        }
      };
      animationFrameId.current = requestAnimationFrame(animate);
    },
    [inputSignal, simulationSpeed],
  );

  const handleDrawStart = useCallback(() => {
    handleResetSimulation();
    setIsDrawing(true);
    setDrawnSignal([]);
  }, [handleResetSimulation]);
  const handleDraw = useCallback(
    (amplitude) => {
      if (isDrawing) setDrawnSignal((prev) => [...prev, amplitude]);
    },
    [isDrawing],
  );
  const handleDrawEnd = useCallback(() => {
    if (isDrawing) {
      setIsDrawing(false);
      if (drawnSignal.length > 10) {
        setInputSignal(drawnSignal);
        message.success(
          `Generated a signal with ${drawnSignal.length} points.`,
        );
      }
    }
  }, [isDrawing, drawnSignal]);

  return {
    inputSignal,
    outputSignal,
    phaseCorrectedSignal, // Return new signal
    simulationStatus,
    simulationProgress,
    simulationSpeed,
    setSimulationSpeed,
    numSamples,
    setNumSamples,
    isDrawing,
    handlePrepareSimulation,
    runSimulation,
    handleResetSimulation,
    handleDrawStart,
    handleDraw,
    handleDrawEnd,
  };
}
