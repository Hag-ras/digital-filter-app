import React from "react";
import { Button, Space, Slider } from "antd";
import {
  ExperimentOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { MouseInputPad } from "./MouseInputPad";

export const SimulationControls = (props) => {
  const {
    onPrepare,
    onRun,
    onReset,
    status,
    speed,
    setSpeed,
    numSamples,
    setNumSamples,
    isDrawing,
    onDrawStart,
    onDraw,
    onDrawEnd,
  } = props;

  return (
    <Space direction="vertical" className="w-full">
      <div>
        <label className="text-gray-400 text-sm">Number of Points</label>
        <Slider
          min={1000}
          max={50000}
          step={1000}
          value={numSamples}
          onChange={setNumSamples}
          tooltip={{
            formatter: (value) => `${value.toLocaleString()}`,
          }}
          marks={{
            1000: "1k",
            10000: "10k",
            50000: "50k",
          }}
          disabled={status === "running" || isDrawing}
        />
      </div>

      <Button
        type="dashed"
        block
        icon={<ExperimentOutlined />}
        onClick={onPrepare}
        disabled={status === "running" || isDrawing}
      >
        Prepare Test Signal
      </Button>

      <MouseInputPad
        isDrawing={isDrawing}
        onDrawStart={onDrawStart}
        onDraw={onDraw}
        onDrawEnd={onDrawEnd}
      />

      <div className="mt-2">
        <label className="text-gray-400 text-sm">Playback Speed</label>
        <Slider
          min={1}
          max={20}
          value={speed}
          onChange={setSpeed}
          tooltip={{ formatter: (value) => `${value}s` }}
          marks={{ 1: "1s", 10: "10s", 20: "20s" }}
          disabled={status === "running"}
        />
      </div>

      <Space className="w-full mt-2">
        <Button
          type="primary"
          block
          icon={<PlayCircleOutlined />}
          onClick={onRun}
          disabled={status !== "idle" || isDrawing}
          loading={status === "running"}
        >
          {status === "running" ? "Running..." : "Run Simulation"}
        </Button>
        <Button block icon={<ReloadOutlined />} onClick={onReset}>
          Reset
        </Button>
      </Space>
    </Space>
  );
};
