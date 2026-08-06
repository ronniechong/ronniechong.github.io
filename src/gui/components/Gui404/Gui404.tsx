import { notFound } from '../../../terminal/data/content';
import { renderMarkdownHtml } from '../../lib/markdown';
import { GuiScreen } from '../GuiScreen/GuiScreen';
import styles from '../../styles/Gui.module.css';

export function Gui404() {
  return (
    <GuiScreen screenName="404">
      <div
        className={styles.content}
        dangerouslySetInnerHTML={{ __html: renderMarkdownHtml(notFound.body) }}
      />
    </GuiScreen>
  );
}
