import { createRoot } from 'react-dom/client';
import { App } from './app.jsx';

// SITE comes from js/content.js and BLOGS from js/blog-data.js.
createRoot(document.getElementById('root')).render(<App site={SITE} posts={BLOGS} />);
