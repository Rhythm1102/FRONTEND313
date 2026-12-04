
import './App.css';

import Header from './components/Header';
import Banner from './components/banner';
import About from './components/About';
import Work from './components/Work';
import Gallery from './components/Gallery';
import FeaturedTutorials from './components/FeaturedTutorials';
import FeaturedArticles from './components/FeaturedArticles';
import Footer from './components/Footer';

import Pricing from './pages/Pricing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Post from './pages/Post';
import BrowsePosts from './pages/BrowsePosts';

import ProtectedRoute from './ProtectedRoute';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './AuthContext';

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
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/pricing" element={<Pricing />} />

        <Route path="/post"
          element={
            <ProtectedRoute>
              <Post />
            </ProtectedRoute>
          }
        />

        <Route path="/browse" element={<BrowsePosts />} />

      </Routes>
    </AuthProvider>
  );
}

export default App;
