import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ChooseRole from "./pages/ChooseRole";
import Rides from "./pages/Rides";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Passenger from "./pages/Passenger";
import "./App.css";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/choose-role" element={<ChooseRole />} />

        <Route path="/passenger" element={<Passenger />} />

        <Route
          path="/driver"
          element={
            <div className="temporary-page">
              <h1>Driver Dashboard</h1>
              <p>Coming soon...</p>
            </div>
          }
        />

        <Route path="/rides" element={<Rides />} />

        <Route path="/about" element={<About />} />

        <Route path="/contact" element={<Contact />} />

        <Route
          path="*"
          element={
            <div className="temporary-page">
              <h1>Page Not Found</h1>
            </div>
          }
        />
      </Routes>
    </>
  );
}

export default App;
