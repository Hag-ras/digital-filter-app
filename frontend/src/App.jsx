import React, { useState, useEffect } from "react";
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
  const [conjugate, setConjugate] = useState(true);

  const {
    inputSignal,
    outputSignal,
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

  useEffect(() => {
    handleResetSimulation();
    const fetchResponse = async () => {
      if (
        currentFilterState.poles.length === 0 &&
        currentFilterState.zeros.length === 0
      ) {
        setFrequencyData(null);
        return;
      }
      const data = {
        poles: currentFilterState.poles,
        zeros: currentFilterState.zeros,
      };
      const responseData = await getFilterResponse(data);
      setFrequencyData(responseData);
    };
    fetchResponse();
  }, [currentFilterState, handleResetSimulation]);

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
      onPrepareSimulation={handlePrepareSimulation}
      onRunSimulation={() => runSimulation(currentFilterState)}
      onResetSimulation={handleResetSimulation}
      simulationStatus={simulationStatus}
      simulationProgress={simulationProgress}
      simulationSpeed={simulationSpeed}
      setSimulationSpeed={setSimulationSpeed}
      numSamples={numSamples}
      setNumSamples={setNumSamples}
      isDrawing={isDrawing}
      onDrawStart={handleDrawStart}
      onDraw={handleDraw} // THIS IS THE CORRECTED LINE
      onDrawEnd={handleDrawEnd}
    />
  );
}

export default App;
