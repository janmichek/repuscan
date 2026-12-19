import { EmptyState } from './explorer/EmptyState';

type Props = {
  title: string;
  note?: string | undefined;
};

export function PlaceholderState({ title, note }: Props) {
  return (
    <EmptyState
      titleLevel={1}
      title={title}
      hint={note ?? 'Porting the classic explorer onto the template — this view is next.'}
    />
  );
}
