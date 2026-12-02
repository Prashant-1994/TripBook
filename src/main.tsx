import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import './index.css';
import Home from './pages/Home';
import Guide from './pages/Guide';

function NotFound() {
  return (
    <div className="mx-auto max-w-3xl p-10">
      <h1 className="font-serif text-4xl">Page not found</h1>
      <p className="mt-3"><Link to="/">Back to the start</Link></p>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/guide" element={<Guide />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
