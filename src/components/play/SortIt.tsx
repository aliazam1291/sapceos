"use client";

import { useState } from "react";
import MatrixBoard, { sampleIdeas } from "@/components/tools/MatrixBoard";

/** The matrix tool itself, working on the home page. */
export default function SortIt() {
  const [ideas, setIdeas] = useState(sampleIdeas);
  return <MatrixBoard ideas={ideas} onChange={setIdeas} />;
}
