import type { StorybookConfig } from '@storybook/react-vite';

// reuses config/vite.config.ts, so stories build with the same plugins as the app
const config: StorybookConfig = {
  stories: ['../../stories/**/*.stories.tsx'],
  staticDirs: ['../../public'],
  framework: {
    name: '@storybook/react-vite',
    options: { builder: { viteConfigPath: 'config/vite.config.ts' } },
  },
  storySorts: [
    {
      order: [
        'Brand',
        'Marks',
        'Badges',
        'Tables',
        'Cards',
        'Controls',
        'Actions',
        'Overlays',
        'Docs',
      ],
    },
  ],
};

export default config;
