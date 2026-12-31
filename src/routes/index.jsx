import { createFileRoute } from "@tanstack/react-router";
import StaffDashboard from "@/components/solar/StaffDashboard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Solar Staff — Central de Operações" },
      { name: "description", content: "Central privada de operações da equipe Solar Trades." },
    ],
  }),
  component: StaffDashboard,
});