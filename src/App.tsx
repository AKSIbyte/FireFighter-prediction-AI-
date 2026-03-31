import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import FireCommandApp from "./components/FireCommandApp";

function App() {
  return (
    <Suspense fallback={
      <div className="w-full h-screen flex items-center justify-center" style={{ background: '#0f1923' }}>
        <div className="text-cyan-400 font-mono text-sm animate-pulse">INITIALIZING FIRECOMMAND AI...</div>
      </div>
    }>
      <>
        <Routes>
          <Route path="/" element={<FireCommandApp />} />
        </Routes>
      </>
    </Suspense>
  );
}

export default App;
