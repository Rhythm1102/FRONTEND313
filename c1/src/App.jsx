import './App.css';
import Header from './components/Header';
import Banner from './components/banner';
import About from './components/About';
import Work from './components/Work';
import Gallery from './components/Gallery';
import FeaturedTutorials from './components/FeaturedTutorials';
import FeaturedArticles from './components/FeaturedArticles';
import Footer from './components/Footer';
import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Post from './pages/Post';




function Home() {
  return (
    <div>
      <Header />
      <Banner />
      <About />
      <Work />
      <Gallery />
      <FeaturedArticles />
      <FeaturedTutorials />
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/post" element={<Post />} />

    </Routes>
  );
}

export default App;