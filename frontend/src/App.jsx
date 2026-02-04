import React, { useState, useEffect, useCallback } from "react";
import { MainLayout } from "./components/layout/MainLayout";
import { getFilterResponse } from "./api/dspApi";
import { useSimulation } from "./hooks/useSimulation";

function App() {
  const initialState = {
    poles: [
      { real: 0.8, imag: 0.3 },
      { real: 0.8, imag: -0.3 },
    ],
    zeros: [],
  };
  const [history, setHistory] = useState([initialState]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [frequencyData, setFrequencyData] = useState(null);
  const [conjugate, setConjugate] = useState(false);
  const [phaseCorrectionEnabled, setPhaseCorrectionEnabled] = useState(false);
  const [selectedAPFs, setSelectedAPFs] = useState([]);

  const {
    inputSignal,
    outputSignal,
    phaseCorrectedSignal, // Get new signal from hook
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
  } = useSimulation();

  const currentFilterState = history[historyIndex];
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const setFilterState = (newState) => {
    const newHistory = history.slice(0, historyIndex + 1);
    setHistory([...newHistory, newState]);
    setHistoryIndex(newHistory.length);
  };

  const handleUndo = () => canUndo && setHistoryIndex(historyIndex - 1);
  const handleRedo = () => canRedo && setHistoryIndex(historyIndex + 1);

  const getCombinedFilterState = useCallback(() => {
    const activeAPFs = selectedAPFs.filter((f) => f.enabled);
    if (!phaseCorrectionEnabled || activeAPFs.length === 0) {
      return currentFilterState;
    }
    const apfPoles = activeAPFs.flatMap((f) => f.poles);
    const apfZeros = activeAPFs.flatMap((f) => f.zeros);
    return {
      poles: [...currentFilterState.poles, ...apfPoles],
      zeros: [...currentFilterState.zeros, ...apfZeros],
    };
  }, [currentFilterState, phaseCorrectionEnabled, selectedAPFs]);

  useEffect(() => {
    handleResetSimulation();
    const combinedState = getCombinedFilterState();
    const fetchResponse = async () => {
      if (
        combinedState.poles.length === 0 &&
        combinedState.zeros.length === 0
      ) {
        setFrequencyData(null);
        return;
      }
      const responseData = await getFilterResponse(combinedState);
      setFrequencyData(responseData);
    };
    fetchResponse();
  }, [currentFilterState, getCombinedFilterState, handleResetSimulation]);

  return (
    <MainLayout
      filterState={currentFilterState}
      setFilterState={setFilterState}
      frequencyData={frequencyData}
      conjugate={conjugate}
      setConjugate={setConjugate}
      handleUndo={handleUndo}
      handleRedo={handleRedo}
      canUndo={canUndo}
      canRedo={canRedo}
      inputSignal={inputSignal}
      outputSignal={outputSignal}
      phaseCorrectedSignal={phaseCorrectedSignal}
      onPrepareSimulation={handlePrepareSimulation}
      onRunSimulation={() =>
        runSimulation(currentFilterState, getCombinedFilterState())
      } // Pass both states
      onResetSimulation={handleResetSimulation}
      simulationStatus={simulationStatus}
      simulationProgress={simulationProgress}
      simulationSpeed={simulationSpeed}
      setSimulationSpeed={setSimulationSpeed}
      numSamples={numSamples}
      setNumSamples={setNumSamples}
      isDrawing={isDrawing}
      onDrawStart={handleDrawStart}
      onDraw={handleDraw}
      onDrawEnd={handleDrawEnd}
      phaseCorrectionEnabled={phaseCorrectionEnabled}
      setPhaseCorrectionEnabled={setPhaseCorrectionEnabled}
      selectedAPFs={selectedAPFs}
      setSelectedAPFs={setSelectedAPFs}
    />
  );
}

export default App;
