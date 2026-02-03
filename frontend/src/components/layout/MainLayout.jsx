import React from "react";
import { Layout } from "antd";
import { ZPlanePlot } from "../visualization/ZPlanePlot";
import { FrequencyResponsePlot } from "../visualization/FrequencyResponsePlot";
import { ControlPanel } from "../controls/ControlPanel";

const { Header, Content, Sider } = Layout;

export const MainLayout = (props) => {
  // Destructure all the new props passed down from App.jsx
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
  } = props;

  return (
    <Layout className="h-screen bg-gray-900">
      <Header className="flex items-center justify-center bg-gray-900 border-b border-gray-700">
        <h1 className="text-2xl font-bold text-cyan-400">
          Real-Time Filter Designer
        </h1>
      </Header>
      <Layout hasSider>
        <Sider width={300} className="bg-gray-800 p-4 border-r border-gray-700">
          {/* Pass all the necessary props to the ControlPanel */}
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
        </Sider>
        <Content className="p-4 grid grid-cols-1 grid-rows-2 gap-4 bg-gray-900">
          {/* Pass the relevant props to the ZPlanePlot */}
          <ZPlanePlot
            filterState={filterState}
            setFilterState={setFilterState}
            conjugate={conjugate}
          />
          <FrequencyResponsePlot data={frequencyData} />
        </Content>
      </Layout>
    </Layout>
  );
};
