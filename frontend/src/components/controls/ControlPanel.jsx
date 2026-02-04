import React, { useState, useRef } from "react";
import { Button, Space, Divider, Modal, message, Checkbox, Select } from "antd";
import {
  DeleteOutlined,
  SwapOutlined,
  CodeOutlined,
  SaveOutlined,
  FolderOpenOutlined,
  UndoOutlined,
  RedoOutlined,
} from "@ant-design/icons";
import { getGeneratedCode } from "../../api/dspApi";

// THE FIX: The 10-filter library data is now moved DIRECTLY into this file.
// This completely eliminates the import/export error for the main library.
const filterLibrary = [
  {
    name: "Butterworth LPF (2nd Order)",
    poles: [
      { real: 0.577, imag: 0.421 },
      { real: 0.577, imag: -0.421 },
    ],
    zeros: [
      { real: -1.0, imag: 0.0 },
      { real: -1.0, imag: 0.0 },
    ],
  },
  {
    name: "Butterworth HPF (2nd Order)",
    poles: [
      { real: 0.289, imag: 0.354 },
      { real: 0.289, imag: -0.354 },
    ],
    zeros: [
      { real: 1.0, imag: 0.0 },
      { real: 1.0, imag: 0.0 },
    ],
  },
  {
    name: "Butterworth BPF (4th Order)",
    poles: [
      { real: 0.85, imag: 0.4 },
      { real: 0.85, imag: -0.4 },
      { real: 0.25, imag: 0.7 },
      { real: 0.25, imag: -0.7 },
    ],
    zeros: [
      { real: 1.0, imag: 0.0 },
      { real: 1.0, imag: 0.0 },
      { real: -1.0, imag: 0.0 },
      { real: -1.0, imag: 0.0 },
    ],
  },
  {
    name: "Chebyshev LPF (2nd Order)",
    poles: [
      { real: 0.45, imag: 0.6 },
      { real: 0.45, imag: -0.6 },
    ],
    zeros: [
      { real: -1.0, imag: 0.0 },
      { real: -1.0, imag: 0.0 },
    ],
  },
  {
    name: "Simple Notch Filter",
    poles: [
      { real: 0.85, imag: 0.5 },
      { real: 0.85, imag: -0.5 },
    ],
    zeros: [
      { real: 0.0, imag: 0.9 },
      { real: 0.0, imag: -0.9 },
    ],
  },
  {
    name: "Peak Filter",
    poles: [
      { real: 0.8, imag: 0.5 },
      { real: 0.8, imag: -0.5 },
    ],
    zeros: [
      { real: 0.95, imag: 0.25 },
      { real: 0.95, imag: -0.25 },
    ],
  },
  {
    name: "Simple High-Shelf",
    poles: [{ real: 0.5, imag: 0.0 }],
    zeros: [{ real: 0.8, imag: 0.0 }],
  },
  {
    name: "Simple Low-Shelf",
    poles: [{ real: 0.8, imag: 0.0 }],
    zeros: [{ real: 0.5, imag: 0.0 }],
  },
  {
    name: "Elliptic LPF (2nd Order)",
    poles: [
      { real: 0.1, imag: 0.5 },
      { real: 0.1, imag: -0.5 },
    ],
    zeros: [
      { real: -0.2, imag: 0.9 },
      { real: -0.2, imag: -0.9 },
    ],
  },
  {
    name: "Bessel LPF (2nd Order)",
    poles: [
      { real: 0.4, imag: 0.3 },
      { real: 0.4, imag: -0.3 },
    ],
    zeros: [
      { real: -1.0, imag: 0.0 },
      { real: -1.0, imag: 0.0 },
    ],
  },
];

export const ControlPanel = (props) => {
  const {
    filterState,
    setFilterState,
    conjugate,
    setConjugate,
    handleUndo,
    handleRedo,
    canUndo,
    canRedo,
  } = props;

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [generatedCode, setGeneratedCode] = useState("");
  const fileInputRef = useRef(null);

  const { poles, zeros } = filterState;

  const handleClearAll = () => setFilterState({ poles: [], zeros: [] });
  const handleClearPoles = () => setFilterState({ ...filterState, poles: [] });
  const handleClearZeros = () => setFilterState({ ...filterState, zeros: [] });
  const handleSwap = () => setFilterState({ poles: zeros, zeros: poles });

  // This handler now uses the filterLibrary constant defined inside this file
  const handleLibraryChange = (value) => {
    const selectedFilter = filterLibrary.find((f) => f.name === value);
    if (selectedFilter) {
      setFilterState({
        poles: selectedFilter.poles,
        zeros: selectedFilter.zeros,
      });
      message.success(`Loaded "${value}"`);
    }
  };

  const handleSave = () => {
    if (poles.length === 0 && zeros.length === 0)
      return message.warning("Nothing to save!");
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(filterState, null, 2))}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = `filter-design-${Date.now()}.json`;
    link.click();
    message.success("Filter design saved!");
  };

  const handleLoad = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data && Array.isArray(data.poles) && Array.isArray(data.zeros)) {
          setFilterState(data);
          message.success("Filter loaded successfully!");
        } else throw new Error("Invalid file format.");
      } catch (error) {
        message.error("Failed to load file.");
      }
    };
    reader.readAsText(file);
    event.target.value = null;
  };

  const showCodeModal = async () => {
    if (poles.length === 0 && zeros.length === 0)
      return message.warning("Please design a filter first!");
    const codeData = await getGeneratedCode(filterState);
    if (codeData) {
      setGeneratedCode(codeData.code);
      setIsModalVisible(true);
    } else message.error("Failed to generate code.");
  };

  return (
    <>
      <Space direction="vertical" className="w-full">
        {/* This Select component now has access to the library data */}
        <Select
          placeholder="Load from Library..."
          className="w-full"
          onChange={handleLibraryChange}
          options={filterLibrary.map((f) => ({ value: f.name, label: f.name }))}
          value={null}
        />

        <Divider className="border-gray-600 my-2" />

        <Space className="w-full">
          <Button
            block
            icon={<UndoOutlined />}
            onClick={handleUndo}
            disabled={!canUndo}
          >
            Undo
          </Button>
          <Button
            block
            icon={<RedoOutlined />}
            onClick={handleRedo}
            disabled={!canRedo}
          >
            Redo
          </Button>
        </Space>

        <Divider className="border-gray-600 my-2" />

        <Space className="w-full">
          <Button block icon={<SaveOutlined />} onClick={handleSave}>
            Save
          </Button>
          <Button
            block
            icon={<FolderOpenOutlined />}
            onClick={() => fileInputRef.current.click()}
          >
            Load
          </Button>
        </Space>

        <Divider className="border-gray-600 my-2" />

        <Button
          type="primary"
          block
          icon={<CodeOutlined />}
          onClick={showCodeModal}
        >
          Generate C Code
        </Button>
        <Divider className="border-gray-600 my-2" />
        <Checkbox
          checked={conjugate}
          onChange={(e) => setConjugate(e.target.checked)}
          className="text-gray-300"
        >
          Add Conjugate Pair
        </Checkbox>
        <Divider className="border-gray-600 my-2" />
        <Button danger block onClick={handleClearAll}>
          Clear All
        </Button>
        <Space className="w-full mt-2">
          <Button block icon={<DeleteOutlined />} onClick={handleClearPoles}>
            Clear Poles
          </Button>
          <Button block icon={<DeleteOutlined />} onClick={handleClearZeros}>
            Clear Zeros
          </Button>
        </Space>
        <Divider className="border-gray-600 my-2" />
        <Button block icon={<SwapOutlined />} onClick={handleSwap}>
          Swap Poles/Zeros
        </Button>
      </Space>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleLoad}
        accept=".json"
        className="hidden"
      />

      <Modal
        title="Generated C Code (Direct Form II Transposed)"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button
            key="copy"
            type="primary"
            onClick={() => {
              navigator.clipboard.writeText(generatedCode);
              message.success("Code copied to clipboard!");
            }}
          >
            Copy Code
          </Button>,
        ]}
        width={600}
      >
        <pre className="bg-gray-900 text-white p-4 rounded-md overflow-x-auto">
          <code>{generatedCode}</code>
        </pre>
      </Modal>
    </>
  );
};
