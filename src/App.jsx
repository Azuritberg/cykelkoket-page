import { Routes, Route } from "react-router"
import ScrollToTop from "./components/ScrollToTop"

import Home from "./pages/Home"
import About from "./pages/About"
import FindUs from "./pages/FindUs"
import BecomeMember from "./pages/BecomeMember"
import GiftMembership from "./pages/GiftMembership"
import MobileWorkshopPage from "./pages/MobileWorkshopPage"
import Foreningar from "./pages/Foreningar"
import EventsPage from "./pages/EventsPage"
import EventDetailsPage from "./pages/EventDetailsPage"
import FAQPage from "./pages/FAQPage"

function App() {
  return (
    <>
      <ScrollToTop />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/om-oss" element={<About />} />
        <Route path="/hitta-hit" element={<FindUs />} />
        <Route path="/bli-medlem" element={<BecomeMember />} />
        <Route path="/ge-bort-medlemskap" element={<GiftMembership />} />
        <Route path="/mobila-verkstaden" element={<MobileWorkshopPage />} />
        <Route path="/foreningar" element={<Foreningar />} />
        <Route path="/event" element={<EventsPage />} />
        <Route path="/event/:slug" element={<EventDetailsPage />} />
        <Route path="/faq" element={<FAQPage />} />
      </Routes>
    </>
  )
}

export default App


