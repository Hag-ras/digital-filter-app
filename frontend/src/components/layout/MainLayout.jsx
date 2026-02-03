import React from "react";
import { Layout, Divider } from "antd";
import { ZPlanePlot } from "../visualization/ZPlanePlot";
import { FrequencyResponsePlot } from "../visualization/FrequencyResponsePlot";
import { ControlPanel } from "../controls/ControlPanel";
import { SimulationPlot } from "../visualization/SimulationPlot";
import { SimulationControls } from "../controls/SimulationControls";

const { Header, Content, Sider } = Layout;

export const MainLayout = (props) => {
  const {
    filterState,
    setFilterState,
    frequencyData,
    conjugate,
    setConjugate,
    handleUndo,
    handleRedo,
    canUndo,
    canRedo,
    inputSignal,
    outputSignal,
    onPrepareSimulation,
    onRunSimulation,
    onResetSimulation,
    simulationStatus,
    simulationProgress,
    simulationSpeed,
    setSimulationSpeed,
    numSamples,
    setNumSamples,
    isDrawing,
    onDrawStart,
    onDraw,
    onDrawEnd,
  } = props;

  return (
    <Layout className="h-screen bg-gray-900">
      <Header className="flex items-center justify-center bg-gray-900 border-b border-gray-700">
        <h1 className="text-2xl font-bold text-cyan-400">
          Real-Time Filter Designer
        </h1>
      </Header>
      <Layout hasSider>
        <Sider
          width={300}
          className="bg-gray-800 p-4 border-r border-gray-700 flex flex-col overflow-y-auto"
        >
          <ControlPanel
            filterState={filterState}
            setFilterState={setFilterState}
            conjugate={conjugate}
            setConjugate={setConjugate}
            handleUndo={handleUndo}
            handleRedo={handleRedo}
            canUndo={canUndo}
            canRedo={canRedo}
          />
          <Divider className="border-cyan-700 my-6">
            Simulation Controls
          </Divider>
          <SimulationControls
            onPrepare={onPrepareSimulation}
            onRun={onRunSimulation}
            onReset={onResetSimulation}
            status={simulationStatus}
            speed={simulationSpeed}
            setSpeed={setSimulationSpeed}
            numSamples={numSamples}
            setNumSamples={setNumSamples}
            isDrawing={isDrawing}
            onDrawStart={onDrawStart}
            onDraw={onDraw}
            onDrawEnd={onDrawEnd}
          />
        </Sider>
        <Content className="p-4 grid grid-cols-2 grid-rows-2 gap-4 bg-gray-900">
          <div className="col-span-1 row-span-2">
            <ZPlanePlot
              filterState={filterState}
              setFilterState={setFilterState}
              conjugate={conjugate}
            />
          </div>
          <div className="col-span-1 row-span-1">
            <FrequencyResponsePlot data={frequencyData} />
          </div>
          <div className="col-span-1 row-span-1">
            <SimulationPlot
              inputSignal={inputSignal}
              outputSignal={outputSignal}
              progress={simulationProgress}
            />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};
