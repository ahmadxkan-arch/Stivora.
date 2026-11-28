import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { StivoraProvider } from './context/StivoraContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CreateStoryPage } from './pages/CreateStoryPage';
import { SearchPage } from './pages/SearchPage';
import { StoryPage } from './pages/StoryPage';
import { LibraryPage } from './pages/LibraryPage';
import { ExplorePage } from './pages/ExplorePage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

export function App() {
  return (
    <StivoraProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/create" element={<CreateStoryPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/story/:id" element={<StoryPage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </StivoraProvider>
  );
}

export default App;
