import { useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { StarButton } from '../src/shared/ui';
import { publishConnectedWallet } from '../src/shared/lib/explorer';

const meta = {
  title: 'Actions/StarButton',
  component: StarButton,
  args: {
    kind: 'agent',
    chainId: 8453,
    id: '1231529',
    label: 'Ililozjo',
    variant: 'icon',
  },
  decorators: [
    (Story) => {
      useEffect(() => {
        publishConnectedWallet('0x1111111111111111111111111111111111111111', 8453);
      }, []);

      return <Story />;
    },
  ],
} satisfies Meta<typeof StarButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Icon: Story = {};

export const Label: Story = {
  args: { variant: 'label' },
};
