import type { GameEvent } from "./game-data";
import { noGiftId, passFaustId, passOnId } from "./desk-gifts";
import { giftKey, type LeavingNote } from "./treasure";

type Draft = { id: string; words: string; result?: string };

export function LeavingDesk({ event, draft, dictionary, faust = false, edit, finish, storageKey = giftKey }: {
  storageKey?: string;
  event: GameEvent; draft: Draft; dictionary: boolean; faust?: boolean; edit: (gift: Draft) => void; finish: () => void;
}) {
  const options = event.choices.filter(c => (dictionary || c.id !== passOnId) && (faust || c.id !== passFaustId));
  const picked = options.find(c => c.id === draft.id);
  const handOver = () => {
    if (!picked) return;
    const words = draft.words.trim().slice(0, 80);
    let result = picked.result;
    if (picked.id !== noGiftId) {
      try {
        const note: LeavingNote = { gift: picked.title, words, book: null };
        if (picked.id === passOnId) note.book = "dictionary";
        if (picked.id === passFaustId) note.book = "faust";
        window.localStorage.setItem(storageKey, JSON.stringify(note));
      } catch { result += "（浏览器未能保存，下一局看不到这张纸条。）"; }
    }
    edit({ id: picked.id, words: picked.id === noGiftId ? "" : words, result });
  };
  return (
    <main className="shell week-shell">
      <article className="leaving-desk">
        <p className="kicker">高考后 · 返校</p>
        <h1>{event.title}</h1>
        {draft.result ? <>
          <p>{draft.result}</p>
          {draft.words && <blockquote>{draft.words}</blockquote>}
          <button className="primary-button" onClick={finish}>下楼，回家等成绩 →</button>
        </> : <>
          {event.body.map((line, i) => <p key={i}>{line}</p>)}
          <div className="leaving-objects">
            {options.map(c => <button type="button" key={c.id} aria-pressed={c.id === draft.id}
              onClick={() => edit({ ...draft, id: c.id })}>{c.title}</button>)}
          </div>
          {picked && picked.id !== noGiftId && <label>
            {picked.id === passOnId ? "扉页上的下一行：" : picked.id === passFaustId ? "夹在书里的纸条：" : "给学弟学妹留句话"}
            <textarea value={draft.words} placeholder="也可以空着" rows={2} maxLength={80}
              onChange={e => edit({ ...draft, words: e.target.value })} />
            <small>只留在此浏览器，下次开局寻宝时有机会捡到。</small>
          </label>}
          <button className="primary-button" disabled={!picked} onClick={handOver}>
            {picked?.id === noGiftId ? "拉好书包" : "放进纸箱"} →
          </button>
        </>}
      </article>
    </main>
  );
}
