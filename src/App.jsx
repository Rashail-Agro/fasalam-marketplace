import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import Home from "./Home.jsx";
import CommodityDetailPage from "./pages/CommodityDetailPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import EnquiriesPage from "./pages/EnquiriesPage.jsx";
import { ToastContainer } from "react-toastify";
import { AuthProvider } from "./contexts/AuthContext";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
// import FasalamAIPromotion from "./components/FasalamAIPromotion.jsx";

function App() {
  return (
    <AuthProvider>
      <ToastContainer stacked={true} />
      <Router>
        <ScrollToTop />
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/commodity/:id" element={<CommodityDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/enquiries" element={<EnquiriesPage />} />
          <Route path="/enquiry" element={<EnquiriesPage />} />
        </Routes>
        <Footer />
        {/* <FasalamAIPromotion /> */}
      </Router>
    </AuthProvider>
  );
}

export default App;
