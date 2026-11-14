import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ChooseRole from "./pages/ChooseRole";
import Rides from "./pages/Rides";
import About from "./pages/About";
import "./App.css";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/choose-role" element={<ChooseRole />} />

        <Route
          path="/passenger"
          element={
            <div className="temporary-page">
              <h1>Passenger Dashboard</h1>
              <p>Coming soon...</p>
            </div>
          }
        />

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

        <Route
          path="/contact"
          element={
            <div className="temporary-page">
              <h1>Contact Us</h1>
              <p>Contact page coming soon...</p>
            </div>
          }
        />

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
