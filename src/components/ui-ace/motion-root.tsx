"use client";

import { MotionConfig } from "motion/react";

/** Honours the visitor's reduced-motion setting for every component inside. */
export const MotionRoot = ({ children }: { children: React.ReactNode }) => <MotionConfig reducedMotion="user">{children}</MotionConfig>;
