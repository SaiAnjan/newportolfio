import type { Metadata } from "next";

import { HighwaysExplorer } from "./highways-explorer";

export const metadata: Metadata = {
  title: "India, by highway number — Interactive experiment",
  description: "An interactive schematic of India's primary National Highway numbering system.",
};

export default function HighwaysPage() {
  return <HighwaysExplorer />;
}
