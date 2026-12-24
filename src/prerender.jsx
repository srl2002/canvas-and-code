import { renderToStaticMarkup } from 'react-dom/server';
import { App } from './app.jsx';

export const prerender = (words) => renderToStaticMarkup(<App {...words} />);
