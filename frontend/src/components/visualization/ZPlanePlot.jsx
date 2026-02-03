import React, { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";

export const ZPlanePlot = ({ filterState, setFilterState, conjugate }) => {
  // Destructure poles and zeros from the filterState prop
  const { poles, zeros } = filterState;

  const containerRef = useRef(null);
  const [size, setSize] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const containerHeight = containerRef.current.clientHeight;
        setSize(Math.min(containerWidth, containerHeight));
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const pixelToZ = (x, y) => ({
    real: (x / size) * 2 - 1,
    imag: -((y / size) * 2 - 1),
  });
  const zToPixel = (real, imag) => ({
    x: ((real + 1) / 2) * size,
    y: ((-imag + 1) / 2) * size,
  });

  const handleAddElement = (event) => {
    if (event.target.dataset.elementType) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const newZ = pixelToZ(x, y);
    const isZero = event.ctrlKey;
    let elementsToAdd = [newZ];
    if (conjugate && Math.abs(newZ.imag) > 0.01) {
      elementsToAdd.push({ real: newZ.real, imag: -newZ.imag });
    }
    if (isZero) {
      setFilterState({ ...filterState, zeros: [...zeros, ...elementsToAdd] });
    } else {
      setFilterState({ ...filterState, poles: [...poles, ...elementsToAdd] });
    }
  };

  const handleDeleteElement = (e, index, type) => {
    e.preventDefault();
    if (type === "pole") {
      const newPoles = poles.filter((_, i) => i !== index);
      setFilterState({ ...filterState, poles: newPoles });
    } else {
      const newZeros = zeros.filter((_, i) => i !== index);
      setFilterState({ ...filterState, zeros: newZeros });
    }
  };

  const handleDragEnd = (event, info, index, type) => {
    const rect = info.point.target.offsetParent.getBoundingClientRect();
    const x = info.point.x - rect.left;
    const y = info.point.y - rect.top;
    const newZ = pixelToZ(x, y);

    if (type === "pole") {
      const newPoles = [...poles];
      newPoles[index] = newZ;
      if (conjugate) {
        const conjugateIndex = newPoles.findIndex(
          (p) => p.real === poles[index].real && p.imag === -poles[index].imag,
        );
        if (conjugateIndex !== -1 && conjugateIndex !== index) {
          newPoles[conjugateIndex] = { real: newZ.real, imag: -newZ.imag };
        }
      }
      setFilterState({ ...filterState, poles: newPoles });
    } else {
      const newZeros = [...zeros];
      newZeros[index] = newZ;
      if (conjugate) {
        const conjugateIndex = newZeros.findIndex(
          (z) => z.real === zeros[index].real && z.imag === -zeros[index].imag,
        );
        if (conjugateIndex !== -1 && conjugateIndex !== index) {
          newZeros[conjugateIndex] = { real: newZ.real, imag: -newZ.imag };
        }
      }
      setFilterState({ ...filterState, zeros: newZeros });
    }
  };

  return (
    <div
      ref={containerRef}
      className="bg-gray-800 rounded-lg flex items-center justify-center p-4 w-full h-full"
    >
      <div
        className="relative bg-black cursor-crosshair"
        style={{ width: size, height: size }}
        onClick={handleAddElement}
      >
        <div className="absolute top-1/2 w-full h-px bg-gray-600" />
        <div className="absolute left-1/2 h-full w-px bg-gray-600" />
        <div className="absolute top-0 left-0 w-full h-full border-2 border-dashed border-cyan-500 rounded-full" />

        {poles.map((pole, i) => {
          const { x, y } = zToPixel(pole.real, pole.imag);
          return (
            <motion.div
              key={`pole-${i}`}
              data-element-type="pole"
              onContextMenu={(e) => handleDeleteElement(e, i, "pole")}
              className="absolute w-6 h-6 text-red-500 text-3xl font-bold flex items-center justify-center cursor-grab select-none"
              style={{ top: y - 12, left: x - 12, touchAction: "none" }}
              drag
              dragConstraints={{ top: 0, left: 0, right: size, bottom: size }}
              dragElastic={0}
              whileDrag={{ cursor: "grabbing" }}
              onDragEnd={(e, info) => handleDragEnd(e, info, i, "pole")}
            >
              ×
            </motion.div>
          );
        })}

        {zeros.map((zero, i) => {
          const { x, y } = zToPixel(zero.real, zero.imag);
          return (
            <motion.div
              key={`zero-${i}`}
              data-element-type="zero"
              onContextMenu={(e) => handleDeleteElement(e, i, "zero")}
              className="absolute w-6 h-6 text-green-400 text-2xl font-bold border-2 border-green-400 rounded-full flex items-center justify-center cursor-grab select-none"
              style={{ top: y - 12, left: x - 12, touchAction: "none" }}
              drag
              dragConstraints={{ top: 0, left: 0, right: size, bottom: size }}
              dragElastic={0}
              whileDrag={{ cursor: "grabbing" }}
              onDragEnd={(e, info) => handleDragEnd(e, info, i, "zero")}
            >
              ○
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
