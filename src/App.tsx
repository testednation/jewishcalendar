/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LanguageProvider } from './i18n/translations';
import { ThemeModeProvider } from './context/ThemeModeContext';
import { SimpleModeProvider } from './context/SimpleModeContext';
import { StudioView } from './components/StudioView';

export default function App() {
  return (
    <ThemeModeProvider>
      <SimpleModeProvider>
        <LanguageProvider>
          <StudioView />
        </LanguageProvider>
      </SimpleModeProvider>
    </ThemeModeProvider>
  );
}
