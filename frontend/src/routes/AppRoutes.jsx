import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import ResumeAnalyzer from "../pages/ResumeAnalyzer";
import MockInterview from "../pages/MockInterview";
import SkillGap from "../pages/SkillGap";
import CareerRoadmap from "../pages/CareerRoadmap";
import InternshipTracker from "../pages/InternshipTracker";
import NotFound from "../pages/NotFound";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />
        <Route path="/mock-interview" element={<MockInterview />} />
        <Route path="/skill-gap" element={<SkillGap />} />
        <Route path="/career-roadmap" element={<CareerRoadmap />} />
        <Route path="/internships" element={<InternshipTracker />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
