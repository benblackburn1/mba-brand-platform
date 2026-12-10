'use client';

import Link from 'next/link';
import { useState } from 'react';
import Icon from '@/components/Icon';
import Tag from '@/components/Tag';
import { useEdits, goalIsSet, type GoalEdit, type MapEdit, type Player } from '@/lib/edits';
import { pillars } from '@/lib/brand';

// The editable half of Overview: positioning, audiences, goals and the market map. Defaults come from the demo
// file; edits stay in this browser (lib/edits.ts).

const pillarName = (id: string) => pillars.find((p) => p.id === id)?.name ?? '';

const Field = ({ label, value, onChange, placeholder, multiline, type = 'text', id }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean; type?: string; id: string }) => (
  <label className="fld" htmlFor={id}>
    <span className="fld-k">{label}</span>
    {multiline ? (
      <textarea id={id} value={value} placeholder={placeholder} rows={3} onChange={(e) => onChange(e.target.value)} />
    ) : (
      <input id={id} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    )}
  </label>
);

// ---------- positioning ----------
export const PositioningLine = ({ hint }: { hint: string }) => {
  const { positioning, save, ready } = useEdits();
  const [draft, setDraft] = useState<string | null>(null);
  if (draft !== null) {
    return (
      <form className="pos-edit" onSubmit={(e) => { e.preventDefault(); save({ positioning: draft.trim() }); setDraft(null); }}>
        <Field id="pos" label="One-line positioning" value={draft} onChange={setDraft} placeholder={hint} />
        <div className="edit-actions">
          <button className="btn solid" type="submit">Save</button>
          <button className="btn quiet" type="button" onClick={() => setDraft(null)}>Cancel</button>
        </div>
      </form>
    );
  }
  return (
    <div className="pos-line" data-testid="positioning">
      <span className="mono-k">Positioning</span>
      {positioning ? <span>{positioning}</span> : <span className="muted">{ready ? 'Not set yet.' : ''} <span className="pos-hint">{hint}</span></span>}
      <button className="btn quiet edit-btn" type="button" onClick={() => setDraft(positioning)} aria-label="Edit the positioning line"><Icon name="edit" />Edit</button>
    </div>
  );
};

// ---------- audiences ----------
export const Audiences = () => {
  const { audiences, goals, saveAudience } = useEdits();
  const [editing, setEditing] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [goal, setGoal] = useState('');
  const setGoals = goals.filter(goalIsSet);
  return (
    <div className="aud-grid">
      {audiences.map((a) => {
        const g = goals.find((x) => x.id === a.goal && goalIsSet(x));
        const open = editing === a.id;
        return (
          <article key={a.id} className="aud-card" data-testid="audience" data-audience={a.id}>
            <div className="aud-top">
              <span className="mono-k">{a.rank} audience</span>
              {!open ? <button className="btn quiet edit-btn" type="button" onClick={() => { setEditing(a.id); setMsg(a.message); setGoal(a.goal ?? ''); }} aria-label={`Edit ${a.name}`}><Icon name="edit" />Edit</button> : null}
            </div>
            <h3 className="aud-name">{a.name}</h3>
            <p className="aud-who">{a.who}</p>
            {open ? (
              <form className="aud-form" onSubmit={(e) => { e.preventDefault(); saveAudience(a.id, { message: msg.trim(), goal }); setEditing(null); }}>
                <Field id={`msg-${a.id}`} label="The one thing we say" value={msg} onChange={setMsg} multiline />
                <label className="fld" htmlFor={`goal-${a.id}`}>
                  <span className="fld-k">Goal it serves</span>
                  <select id={`goal-${a.id}`} value={goal} onChange={(e) => setGoal(e.target.value)}>
                    <option value="">No goal yet</option>
                    {setGoals.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </select>
                </label>
                <div className="edit-actions">
                  <button className="btn solid" type="submit">Save</button>
                  <button className="btn quiet" type="button" onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </form>
            ) : (
              <>
                <div className="aud-say">
                  <span className="mono-k">We say</span>
                  <p>{a.message}</p>
                </div>
                <div className="aud-foot">
                  <div className="aud-meta">
                    <span className="mono-k">Theme</span><span>{pillarName(a.pillar)}</span>
                    <span className="mono-k">Serves</span><span className={g ? '' : 'muted'}>{g ? g.name : 'No goal yet'}</span>
                  </div>
                  <Link className="btn" href={`/make?audience=${a.id}`}>Make for them<Icon name="arrow" /></Link>
                </div>
              </>
            )}
          </article>
        );
      })}
    </div>
  );
};

// ---------- goals ----------
const GoalCard = ({ goal, n }: { goal: GoalEdit; n: number }) => {
  const { saveGoal } = useEdits();
  const [draft, setDraft] = useState<GoalEdit | null>(null);
  const set = goalIsSet(goal);
  if (draft) {
    const upd = (k: keyof GoalEdit) => (v: string) => setDraft({ ...draft, [k]: k === 'progress' ? Math.max(0, Math.min(100, Number(v) || 0)) : v });
    return (
      <form className="goal-card is-editing" data-testid="goal" onSubmit={(e) => { e.preventDefault(); saveGoal(draft); setDraft(null); }}>
        <span className="goal-n">{String(n).padStart(2, '0')}</span>
        <Field id={`${goal.id}-name`} label="Goal" value={draft.name} onChange={upd('name')} placeholder="Win more work from property owners" />
        <div className="fld-row">
          <Field id={`${goal.id}-target`} label="Target" value={draft.target} onChange={upd('target')} placeholder="12 new owner clients" />
          <Field id={`${goal.id}-current`} label="Today" value={draft.current} onChange={upd('current')} placeholder="4" />
        </div>
        <div className="fld-row">
          <Field id={`${goal.id}-progress`} label="Progress %" type="number" value={String(draft.progress)} onChange={upd('progress')} />
          <Field id={`${goal.id}-due`} label="By" value={draft.due} onChange={upd('due')} placeholder="End of 2027" />
        </div>
        <Field id={`${goal.id}-note`} label="Notes" value={draft.note} onChange={upd('note')} multiline />
        <div className="edit-actions">
          <button className="btn solid" type="submit">Save goal</button>
          <button className="btn quiet" type="button" onClick={() => setDraft(null)}>Cancel</button>
        </div>
      </form>
    );
  }
  if (!set) {
    return (
      <article className="goal-card is-empty" data-testid="goal" data-empty="true">
        <span className="goal-n">{String(n).padStart(2, '0')}</span>
        <p className="goal-empty-h">No goal yet</p>
        <p className="muted">Name a business goal, its target and where it stands today.</p>
        <button className="btn red" type="button" onClick={() => setDraft({ ...goal })}><Icon name="plus" />Add a goal</button>
      </article>
    );
  }
  return (
    <article className="goal-card" data-testid="goal" data-empty="false">
      <div className="goal-top">
        <span className="goal-n">{String(n).padStart(2, '0')}</span>
        <button className="btn quiet edit-btn" type="button" onClick={() => setDraft({ ...goal })} aria-label={`Edit goal ${n}`}><Icon name="edit" />Edit</button>
      </div>
      <h3 className="goal-name">{goal.name}</h3>
      <div className="goal-nums">
        {goal.current ? <span><span className="mono-k">Today</span>{goal.current}</span> : null}
        {goal.target ? <span><span className="mono-k">Target</span>{goal.target}</span> : null}
        {goal.due ? <span><span className="mono-k">By</span>{goal.due}</span> : null}
      </div>
      <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={goal.progress} aria-label={`${goal.name} progress`}>
        <span style={{ width: `${goal.progress}%` }} />
      </div>
      <p className="goal-pct">{goal.progress}% of the way</p>
      {goal.note ? <p className="goal-note muted">{goal.note}</p> : null}
    </article>
  );
};

export const Goals = () => {
  const { goals } = useEdits();
  return (
    <div className="goal-grid">
      {goals.map((g, i) => <GoalCard key={g.id} goal={g} n={i + 1} />)}
    </div>
  );
};

// ---------- market map ----------
const clamp = (v: number) => Math.max(4, Math.min(96, v));
export const MarketMap = () => {
  const { map, save } = useEdits();
  const [draft, setDraft] = useState<MapEdit | null>(null);
  const view = draft ?? map;
  const players = view.players;
  const setPlayer = (id: string, p: Partial<Player>) => draft && setDraft({ ...draft, players: draft.players.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  return (
    <div className="map-wrap">
      <figure className="map" aria-label="Market map">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="map-grid" aria-hidden="true">
          <line x1="50" y1="0" x2="50" y2="100" />
          <line x1="0" y1="50" x2="100" y2="50" />
        </svg>
        <span className="map-ax map-y-high">{view.y.high}</span>
        <span className="map-ax map-y-low">{view.y.low}</span>
        <span className="map-ax map-x-low">{view.x.low}</span>
        <span className="map-ax map-x-high">{view.x.high}</span>
        {players.map((p) => (
          <span key={p.id} className={`map-dot${p.us ? ' is-us' : ''}${clamp(p.x) > 60 ? ' is-right' : ''}`} style={{ left: `${clamp(p.x)}%`, top: `${100 - clamp(p.y)}%` }}>
            <i aria-hidden="true" /><b>{p.name || 'Unnamed'}</b>
          </span>
        ))}
      </figure>
      <div className="map-side">
        {draft ? (
          <form className="map-form" onSubmit={(e) => { e.preventDefault(); save({ map: draft }); setDraft(null); }}>
            <div className="fld-row">
              <Field id="mx-low" label="Left" value={draft.x.low} onChange={(v) => setDraft({ ...draft, x: { ...draft.x, low: v } })} />
              <Field id="mx-high" label="Right" value={draft.x.high} onChange={(v) => setDraft({ ...draft, x: { ...draft.x, high: v } })} />
            </div>
            <div className="fld-row">
              <Field id="my-low" label="Bottom" value={draft.y.low} onChange={(v) => setDraft({ ...draft, y: { ...draft.y, low: v } })} />
              <Field id="my-high" label="Top" value={draft.y.high} onChange={(v) => setDraft({ ...draft, y: { ...draft.y, high: v } })} />
            </div>
            <ul className="player-list">
              {draft.players.map((p) => (
                <li key={p.id}>
                  <input aria-label="Firm name" value={p.name} placeholder="Firm name" onChange={(e) => setPlayer(p.id, { name: e.target.value })} />
                  <label><span className="sr-only">Left to right</span><input type="range" min={0} max={100} value={p.x} onChange={(e) => setPlayer(p.id, { x: Number(e.target.value) })} /></label>
                  <label><span className="sr-only">Bottom to top</span><input type="range" min={0} max={100} value={p.y} onChange={(e) => setPlayer(p.id, { y: Number(e.target.value) })} /></label>
                  {!p.us ? <button className="btn quiet" type="button" onClick={() => setDraft({ ...draft, players: draft.players.filter((x) => x.id !== p.id) })} aria-label={`Remove ${p.name || 'firm'}`}><Icon name="close" /></button> : <span className="mono-k">Us</span>}
                </li>
              ))}
            </ul>
            <button className="btn" type="button" onClick={() => setDraft({ ...draft, players: [...draft.players, { id: `p${Date.now()}`, name: '', x: 40, y: 40 }] })}><Icon name="plus" />Add a competitor</button>
            <Field id="ws" label="White space" value={draft.white_space} onChange={(v) => setDraft({ ...draft, white_space: v })} multiline placeholder="Where no one else stands, in one sentence." />
            <div className="edit-actions">
              <button className="btn solid" type="submit">Save map</button>
              <button className="btn quiet" type="button" onClick={() => setDraft(null)}>Cancel</button>
            </div>
          </form>
        ) : (
          <>
            <p className="map-ws">{map.white_space || <span className="muted">No white space noted yet. Add competitors to find it.</span>}</p>
            <button className="btn" type="button" onClick={() => setDraft(JSON.parse(JSON.stringify(map)))}><Icon name="edit" />Edit map</button>
          </>
        )}
      </div>
    </div>
  );
};

// ---------- toolbar ----------
export const EditBar = () => {
  const { exportJson, reset, hasEdits, ready } = useEdits();
  return (
    <div className="edit-bar" data-testid="edit-bar">
      <Tag kind="editable" />
      <span className="edit-bar-note">Edits save in this browser only.</span>
      <div className="edit-bar-actions">
        <button className="btn" type="button" onClick={exportJson}><Icon name="export" />Export</button>
        <button className="btn" type="button" disabled={ready && !hasEdits} onClick={() => { if (window.confirm('Reset every goal, message and map edit to the defaults?')) reset(); }}><Icon name="reset" />Reset to defaults</button>
      </div>
    </div>
  );
};
