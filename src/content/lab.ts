import type { LabEntry } from "./types";

// Experiments and independent builds. Facts from PROFILE.md only.

export const labEntries: LabEntry[] = [
  {
    title: "D3 Advanced Visuals",
    cover: "/posters/d3-advanced-visuals.webp",
    premise:
      "An enterprise analytics platform built in the open: reusable chart components that survive contact with real data and two themes.",
    stack: ["D3.js", "Next.js", "TypeScript"],
    status: "open-source",
  },
  {
    title: "Handwritten Text Recognition",
    cover: "/posters/handwritten-text-recognition.webp",
    premise:
      "An OCR pipeline where most of the work happens before the model does. Preprocessing decides what recognition even gets a chance at.",
    stack: ["OpenCV", "Tesseract", "Python"],
    status: "prototype",
  },
  {
    title: "PUJ Obstruction Detection",
    cover: "/posters/puj-obstruction-detection.webp",
    premise:
      "A deep-learning pipeline over ultrasound data. Medical imaging punishes confident models with thin evidence.",
    stack: ["Python", "TensorFlow", "Deep learning"],
    status: "prototype",
  },
  {
    title: "Carbon Footprint Calculator",
    cover: "/posters/carbon-footprint-calculator.webp",
    premise:
      "Electricity-based emissions estimation, with offsets visualised: a number nobody feels, made into something they can see.",
    stack: ["JavaScript", "Data visualisation"],
    status: "prototype",
  },
];
