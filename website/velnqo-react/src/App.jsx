import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import AnnouncementBar from "./components/layout/AnnouncementBar";
import Home from "./pages/Home";

export default function App() {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <Home />
      <Footer />
    </>
  );
}
