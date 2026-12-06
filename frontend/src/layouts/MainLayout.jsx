import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CareerAssistantWidget from "../components/CareerAssistantWidget";

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0F172A] text-white">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CareerAssistantWidget />
    </div>
  );
}
