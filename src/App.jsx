import { Routes, Route } from "react-router-dom";
import ThemeProvider from "./context/ThemeProvider";
import PublicLayout from "./layouts/PublicLayout";
import WorkspaceLayout from "./layouts/WorkspaceLayout";
import Driver from "./pages/Driver";
import { Landing, CorridorStory, DemoRole } from "./pages/PublicV2";
import Rides from "./pages/Rides";
import Contact from "./pages/Contact";
import Passenger from "./pages/Passenger";
import "./App.css";

function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/choose-role" element={<DemoRole />} />
          <Route path="/rides" element={<Rides />} />
          <Route path="/about" element={<CorridorStory />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<main className="temporary-page"><h1>Page Not Found</h1></main>} />
        </Route>
        <Route path="/passenger" element={<WorkspaceLayout key="passenger" role="passenger" />}>
          <Route index element={<Passenger />} />
        </Route>
        <Route path="/driver" element={<WorkspaceLayout key="captain" role="captain" />}>
          <Route index element={<Driver />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}

export default App;
