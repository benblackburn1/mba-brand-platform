import type { Metadata } from 'next';
import MakeStudio from '@/components/make/MakeStudio';

export const metadata: Metadata = { title: 'Make' };

// Make: one social post maker, on brand by construction. ?audience=<id> preselects who the post is for.
const MakePage = async ({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) => {
  const a = (await searchParams).audience;
  return (
    <>
      <header className="page-head">
        <h1 className="page-h1">Make</h1>
        <p className="page-sub">Build a social post from MBA&apos;s templates, photos and words.</p>
      </header>
      <section className="band" aria-labelledby="maker-h">
        <h2 id="maker-h" className="band-h"><span className="num">01</span>Social post maker</h2>
        <MakeStudio initialAudience={typeof a === 'string' ? a : null} />
      </section>
    </>
  );
};

export default MakePage;
