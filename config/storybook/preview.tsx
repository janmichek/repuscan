import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Preview } from '@storybook/react-vite';
import '../../src/shared/lib/explorer/classic.css';
import '../../src/shared/lib/explorer/styles/chrome.css';
import '../../src/shared/lib/explorer/styles/data.css';
import '../../src/shared/lib/explorer/styles/content.css';
import '../../src/shared/lib/explorer/styles/theme.css';
import '../../stories/storybook.css';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: Infinity } },
});

const preview: Preview = {
  parameters: {
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
  },
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <div className="story-stage">
          <Story />
        </div>
      </QueryClientProvider>
    ),
  ],
};

export default preview;
