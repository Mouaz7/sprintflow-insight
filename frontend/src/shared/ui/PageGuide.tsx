import { useState } from 'react';
import type { WorkspaceView } from '../../api/contracts';
import { useLanguage, useT } from '../i18n/LanguageProvider';
import { uiText } from './i18n';

type Guides = (typeof import('./pageGuides'))['pageGuides'];

/**
 * "How this page works": the text loads when the guide is opened, or earlier
 * when the pointer or keyboard focus reaches it.
 */
export function PageGuide({ view }: { view: WorkspaceView }) {
  const { language } = useLanguage();
  const t = useT(uiText);
  const [guides, setGuides] = useState<Guides>();
  function load() {
    if (!guides)
      void import('./pageGuides').then((module) =>
        setGuides(module.pageGuides),
      );
  }
  return (
    <details
      className="guidance page-guide"
      onToggle={(event) => {
        if (event.currentTarget.open) load();
      }}
    >
      <summary onPointerEnter={load} onFocus={load}>
        {t('howPageWorks')}
      </summary>
      {guides && <p>{guides[view][language === 'SV' ? 0 : 1]}</p>}
    </details>
  );
}
