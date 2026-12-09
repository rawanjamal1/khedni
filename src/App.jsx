import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import ThemeProvider from "./context/ThemeProvider";
import DemoProvider from "./context/DemoProvider";
import PublicLayout from "./layouts/PublicLayout";
import WorkspaceLayout from "./layouts/WorkspaceLayout";
import { Landing, CorridorStory, DemoRole } from "./pages/PublicV2";
import "./pages/WorkspaceV2.css";
import "./App.css";

function screen(load, name) {
  return lazy(() => load().then((module) => ({ default: module[name] })));
}

const loadPassenger = () => import("./pages/PassengerV2");
const loadBookings = () => import("./pages/BookingsV2");
const loadCaptain = () => import("./pages/CaptainV2");
const loadAccount = () => import("./pages/AccountV2");
const PassengerDashboard = screen(loadPassenger, "PassengerDashboard");
const RideDetail = screen(loadPassenger, "RideDetail");
const SeatSelection = screen(loadPassenger, "SeatSelection");
const MyBookings = screen(loadBookings, "MyBookings");
const BookingDetail = screen(loadBookings, "BookingDetail");
const Checkout = screen(loadBookings, "Checkout");
const DigitalTicket = screen(loadBookings, "DigitalTicket");
const Tracking = screen(loadBookings, "Tracking");
const Wallet = screen(loadBookings, "Wallet");
const CaptainDashboard = screen(loadCaptain, "CaptainDashboard");
const CreateRide = screen(loadCaptain, "CreateRide");
const CaptainRequests = screen(loadCaptain, "CaptainRequests");
const CaptainEarnings = screen(loadCaptain, "CaptainEarnings");
const ProfileSettings = screen(loadAccount, "ProfileSettings");
const Support = screen(loadAccount, "Support");
const PassengerPreview = lazy(() => import("./pages/Passenger"));

function App() {
  return (
    <ThemeProvider>
      <DemoProvider>
      <Suspense fallback={<p className="trip-page" role="status">Loading Khedni…</p>}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/choose-role" element={<DemoRole />} />
          <Route path="/rides" element={<PassengerDashboard />} />
          <Route path="/about" element={<CorridorStory />} />
          <Route path="/contact" element={<Support />} />
          <Route path="*" element={<main className="temporary-page"><h1>Page Not Found</h1></main>} />
        </Route>
        <Route path="/passenger" element={<WorkspaceLayout key="passenger" role="passenger" />}>
          <Route index element={<PassengerDashboard />} />
          <Route path="rides/:rideId" element={<RideDetail />} />
          <Route path="rides/:rideId/seats" element={<SeatSelection />} />
          <Route path="bookings" element={<MyBookings />} />
          <Route path="bookings/:bookingId" element={<BookingDetail />} />
          <Route path="bookings/:bookingId/checkout" element={<Checkout />} />
          <Route path="bookings/:bookingId/ticket" element={<DigitalTicket />} />
          <Route path="bookings/:bookingId/tracking" element={<Tracking />} />
          <Route path="wallet" element={<Wallet />} />
          <Route path="settings" element={<ProfileSettings key="passenger" role="Passenger" />} />
          <Route path="support" element={<Support />} />
          <Route path="preview" element={<PassengerPreview />} />
        </Route>
        <Route path="/driver" element={<WorkspaceLayout key="captain" role="captain" />}>
          <Route index element={<CaptainDashboard />} />
          <Route path="rides/new" element={<CreateRide />} />
          <Route path="requests" element={<CaptainRequests />} />
          <Route path="requests/:bookingId" element={<CaptainRequests />} />
          <Route path="earnings" element={<CaptainEarnings />} />
          <Route path="settings" element={<ProfileSettings key="captain" role="Captain" />} />
          <Route path="support" element={<Support />} />
        </Route>
      </Routes>
      </Suspense>
      </DemoProvider>
    </ThemeProvider>
  );
}

export default App;
