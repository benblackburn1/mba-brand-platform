// Marks content by its status. "editable" marks areas a viewer can fill in; "placeholder" marks stand-in material
// (stock photos, unset values) that is not MBA's own.
interface TagProps {
  kind?: 'placeholder' | 'editable';
  title?: string;
  children?: React.ReactNode;
}

const Tag = ({ kind = 'placeholder', title, children }: TagProps) => (
  <span className={`ptag ptag-${kind}`} data-tag={kind} title={title ?? (kind === 'editable' ? 'You can edit this. Changes stay in this browser.' : 'Stand-in material, not final.')}>
    {children ?? (kind === 'editable' ? 'Editable' : 'Placeholder')}
  </span>
);

export default Tag;
