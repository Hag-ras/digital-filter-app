import React, { useState, useRef } from "react";
import { Button, Space, Divider, Modal, message, Checkbox } from "antd";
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

  // Destructure poles and zeros from the current filter state for easier access
  const { poles, zeros } = filterState;

  // --- Handlers now use the new setFilterState function ---
  const handleClearAll = () => setFilterState({ poles: [], zeros: [] });
  const handleClearPoles = () => setFilterState({ ...filterState, poles: [] });
  const handleClearZeros = () => setFilterState({ ...filterState, zeros: [] });
  const handleSwap = () => setFilterState({ poles: zeros, zeros: poles });

  const handleSave = () => {
    if (poles.length === 0 && zeros.length === 0) {
      return message.warning("There is nothing to save!");
    }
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
          setFilterState(data); // This now correctly adds the loaded state to history
          message.success("Filter loaded successfully!");
        } else {
          throw new Error("Invalid file format.");
        }
      } catch (error) {
        message.error("Failed to load or parse the file.");
      }
    };
    reader.readAsText(file);
    event.target.value = null;
  };

  const showCodeModal = async () => {
    if (poles.length === 0 && zeros.length === 0) {
      return message.warning("Please design a filter first!");
    }
    const codeData = await getGeneratedCode(filterState);
    if (codeData) {
      setGeneratedCode(codeData.code);
      setIsModalVisible(true);
    } else {
      message.error("Failed to generate code.");
    }
  };

  return (
    <>
      <Space direction="vertical" className="w-full">
        {/* Undo/Redo Buttons */}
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

        {/* File Management */}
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

      {/* Hidden file input for the load functionality */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleLoad}
        accept=".json"
        className="hidden"
      />

      {/* Code Generation Modal */}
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
