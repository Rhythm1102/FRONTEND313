import './App.css';
import Header from './components/Header';
import Banner from './components/banner';
import About from './components/About';
import Work from './components/Work';
import Gallery from './components/Gallery';
import FeaturedTutorials from './components/FeaturedTutorials';
import FeaturedArticles from './components/FeaturedArticles';
import Footer from './components/Footer';

function App() {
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

export default App;