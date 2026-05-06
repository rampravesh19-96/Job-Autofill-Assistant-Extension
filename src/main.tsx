import React from 'react';
import ReactDOM from 'react-dom/client';
import Popup from './popup/Popup';
import OptionsPage from './options/OptionsPage';
import './styles/index.css';
import { initializeDefaultsIfMissing } from './utils/storage';

async function bootstrap() {
  await initializeDefaultsIfMissing();

  const params = new URLSearchParams(window.location.search);
  const isOptionsView = params.get('view') === 'options';

  ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>{isOptionsView ? <OptionsPage /> : <Popup />}</React.StrictMode>,
  );
}

void bootstrap();
