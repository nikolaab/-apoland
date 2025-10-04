// src/App.jsx
import Header from "./components/Header";
import Agent from "./components/Agent";
import { Outlet } from "react-router-dom";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-6xl mx-auto p-4">
        <Outlet />
      </main>
      <Agent />
    </div>
  );
}