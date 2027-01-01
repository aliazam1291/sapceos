import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** What the Aceternity components use to merge class names. */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
