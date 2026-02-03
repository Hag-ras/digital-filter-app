import React, { useState, useEffect } from "react";
import { MainLayout } from "./components/layout/MainLayout";
import { getFilterResponse } from "./api/dspApi";

function App() {
  // Define the initial state for the filter
  const initialState = {
    poles: [
      { real: 0.8, imag: 0.3 },
      { real: 0.8, imag: -0.3 },
    ],
    zeros: [],
  };

  // State now manages the history of designs and the current position in that history
  const [history, setHistory] = useState([initialState]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Other states remain the same
  const [frequencyData, setFrequencyData] = useState(null);
  const [conjugate, setConjugate] = useState(true);

  // Derive current state and capabilities from history
  const currentFilterState = history[historyIndex];
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  // This is the new, centralized function for updating the filter's state
  const setFilterState = (newState) => {
    // Erase the "future" history if we make a new change after undoing
    const newHistory = history.slice(0, historyIndex + 1);
    setHistory([...newHistory, newState]);
    setHistoryIndex(newHistory.length); // Move the pointer to the new latest state
  };

  // Handler for the Undo action
  const handleUndo = () => {
    if (canUndo) {
      setHistoryIndex(historyIndex - 1);
    }
  };

  // Handler for the Redo action
  const handleRedo = () => {
    if (canRedo) {
      setHistoryIndex(historyIndex + 1);
    }
  };

  // This effect now triggers whenever the user moves through history
  useEffect(() => {
    const fetchResponse = async () => {
      // Check the current state from history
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
  }, [currentFilterState]); // The dependency is the current state object itself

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
    />
  );
}

export default App;
