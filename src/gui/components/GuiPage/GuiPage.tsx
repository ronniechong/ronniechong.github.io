import { getPage } from '../../../terminal/data/content';
import { renderMarkdownHtml } from '../../lib/markdown';
import { GuiScreen } from '../GuiScreen/GuiScreen';
import styles from '../../styles/Gui.module.css';

export function GuiPage({ slug }: { slug: string }) {
  const page = getPage(slug);
  return (
    <GuiScreen screenName={slug}>
      <div
        className={styles.content}
        dangerouslySetInnerHTML={{
          __html: page
            ? renderMarkdownHtml(page.body)
            : '<p>Content not found.</p>',
        }}
      />
    </GuiScreen>
  );
}
