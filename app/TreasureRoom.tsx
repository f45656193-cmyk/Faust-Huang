/* dev-expert · anti-slop: P5 H5 E4 S5 R4 V5 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement } from "react";
import { supplies, treasureAchievements } from "./treasure.ts";
import { TreasureIcon } from "./TreasureIcon";

type Discoveries = {
  note: string;
  lastItem?: string;
  legacyText?: string;
  legacyItem?: string;
  finds: readonly string[];
  found: readonly string[];
};

type TreasureRoomProps = Discoveries & {
  desks: readonly { status: "covered" | "searched" | "taken" | "reserved"; hint: string; item?: string }[];
  remaining: number;
  onSearch: (index: number) => void;
  onFinish: () => void;
  timing: string;
  motion?: boolean;
};

function ClassroomWall(): ReactElement {
  return (
    <svg className="treasure-room-wall" viewBox="0 0 192 62" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="var(--tr-plaster)" d="M0 0h192v50H0z" />
      <path fill="var(--tr-sage)" d="M0 34h192v16H0z" />
      <path fill="var(--tr-shadow)" d="M0 0h192v2H0zM0 32h192v2H0zM0 47h192v4H0z" />

      <path fill="var(--tr-bark)" d="M0 5h29v32H0z" />
      <path fill="var(--tr-sky)" d="M0 7h27v28H0z" />
      <path fill="var(--tr-light)" d="M0 17h5v-3h9v2h4v2H0zM20 9h7v2h-7z" />
      <path fill="var(--tr-leaf)" d="M0 20h5v3h6v3h3v5h3v-4h3v-3h7v11H0z" />
      <path fill="var(--tr-sage)" d="M0 26h6v4h5v3h9v-3h4v-2h3v7H0z" />
      <path fill="var(--tr-light)" d="M11 7h2v28h-2zM0 19h27v2H0zM0 35h30v2H0z" />
      <path fill="var(--tr-board)" d="M0 4h31v2H0zM21 6h8v18h-3v-5h-3v-7h-2zM26 24h3v11h-5v-6h2z" />
      <path fill="var(--tr-shadow)" d="M0 37h30v2H0zM28 6h6v40h-3v-6h-3z" />
      <path fill="var(--tr-sun)" d="M0 37h11l19 13H16zm14 0h9l20 13H33z" />

      <path fill="var(--tr-bark)" d="M34 5h120v34H34zM32 38h124v2H32z" />
      <path fill="var(--tr-wood)" d="M35 6h118v31H35zM32 37h124v2H32z" />
      <path fill="var(--tr-board)" d="M36 7h116v30H36z" />
      <path fill="var(--tr-shadow)" d="M36 7h116v2H38v27h-2zM32 40h124v2H32z" />
      <path fill="var(--tr-sun)" d="M36 9h13L36 26zm0 24L54 9h4L37 37h-1z" />
      <path fill="var(--tr-light)" d="M46 36h6v1h-6zM53 36h3v1h-3zM137 35h9v2h-9z" />
      <path fill="var(--tr-rust)" d="M137 33h9v2h-9z" />

      <path fill="var(--tr-bark)" d="M162 6h28v45h-28z" />
      <path fill="var(--tr-wood)" d="M164 8h24v41h-24z" />
      <path fill="var(--tr-bark)" d="M167 11h18v16h-18zM167 36h18v11h-18zM165 29h3v6h-3z" />
      <path fill="var(--tr-sky)" d="M168 12h16v14h-16z" />
      <path fill="var(--tr-sun)" d="M168 12h11l-11 12zm3 14l13-14v4l-9 10z" />
      <path fill="var(--tr-honey)" d="M168 37h16v1h-16zM168 38h1v8h-1zM165 31h6v1h-6z" />
      <path fill="var(--tr-wood)" d="M169 38h15v8h-15z" />
      <path fill="var(--tr-paper)" d="M158 22h3v4h-3z" />

      <path fill="var(--tr-shadow)" d="M64 51h70v6H64z" />
      <path fill="var(--tr-bark)" d="M64 39h60v6h-3v10H67V45h-3z" />
      <path fill="var(--tr-wood)" d="M69 45h50v8H69z" />
      <path fill="var(--tr-honey)" d="M65 40h58v3H65zM71 47h46v1H71z" />
      <path fill="var(--tr-bark)" d="M73 35h10v6H73z" />
      <path fill="var(--tr-rust)" d="M74 36h8v4h-8z" />
      <path fill="var(--tr-paper)" d="M74 33h1v3h-1zM76 32h1v4h-1zM78 34h1v2h-1zM80 33h1v3h-1zM75 37h6v1h-6z" />
    </svg>
  );
}

const statusLabels = { covered: "翻找", searched: "找过了", taken: "同学拿走", reserved: "留给本人" };

function Discovery({ item, name, description, large = false }: {
  item?: string; name?: string; description?: string; large?: boolean;
}): ReactElement {
  const achievement = treasureAchievements.find(book => book.item === item);
  return (
    <div className="treasure-room-note">
      {item && <TreasureIcon key={item} item={item} size={large ? 144 : 96} />}
      {name && <strong>{name}</strong>}
      {description && <p>{description}</p>}
      {achievement && <aside className="treasure-book-award" role="status">
        <strong>◇ {large ? "已解锁成就" : "书籍成就"} · {achievement.title}</strong>
        {achievement.description}
      </aside>}
    </div>
  );
}

function Bag({ note, lastItem, legacyText, legacyItem, found, finds }: Discoveries): ReactElement {
  const [review, setReview] = useState<number | null>(null);
  const current = review ?? found.lastIndexOf(lastItem ?? "");
  const item = found[current] ?? lastItem;
  const description = review === null ? note : item === legacyItem ? legacyText : item && supplies[item]?.text;
  return (
    <div>
      <div role="status" aria-atomic="true">
        <Discovery item={item} name={finds[current]} description={description} />
      </div>
      {found.length > 0 && (
        <div className="treasure-room-bag" role="group" aria-label="书包里的东西">
          <strong>翻书包</strong>
          {found.map((key, index) => (
            <button key={index} type="button" aria-label={finds[index]} title={finds[index]}
              aria-pressed={current === index} onClick={() => setReview(review === index ? null : index)}>
              <TreasureIcon item={key} size={40} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const searchMs = 900;
type Pickup = {
  index: number;
  x: number;
  y: number;
  animate: boolean;
  before?: TreasureRoomProps;
};

function PickupDialog({ pickup, board, dismiss }: {
  pickup: Pickup; board: TreasureRoomProps; dismiss: () => void;
}): ReactElement {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const searching = Boolean(pickup.before);
  const empty = board.lastItem === "empty";
  const title = empty ? "空袋子" : board.finds.at(-1);

  useLayoutEffect(() => {
    const layer = dialog.current!;
    layer.showModal();
    return () => layer.close();
  }, []);
  useLayoutEffect(() => {
    if (!searching) button.current?.focus({ preventScroll: true });
  }, [searching]);

  return (
    <dialog className="treasure-pickup" ref={dialog}
      aria-label={searching ? "正在寻宝中" : title}
      onCancel={e => { e.preventDefault(); if (!searching) dismiss(); }}
      style={{ "--tr-x": pickup.x + "px", "--tr-y": pickup.y + "px", "--tr-time": searchMs + "ms" } as CSSProperties}>
      {searching ? (
        <div className="treasure-search" role="status">
          正在寻宝中
          <span aria-hidden="true" />
        </div>
      ) : (
        <div className="treasure-prize" data-fly={pickup.animate}>
          <span className="treasure-prize-number">{String(pickup.index + 1).padStart(2, "0")} 号桌</span>
          <Discovery item={board.lastItem} name={title} description={board.note} large />
          <button ref={button} type="button" onClick={dismiss}>{empty ? "知道了" : "收好"}</button>
        </div>
      )}
    </dialog>
  );
}

export function TreasureRoom(props: TreasureRoomProps): ReactElement {
  return <SearchableRoom {...props} />;
}

function SearchableRoom(props: TreasureRoomProps): ReactElement {
  const [move, setMove] = useState<Pickup | null>(null);
  const locked = useRef(false);
  const room = useRef<HTMLElement>(null);
  const { motion = true, onSearch, onFinish } = props;
  // Commit the search once, at the click. The delay hides the new board but
  // never writes to the save or calls a handler from a previous room.
  const pickup = move && props.desks[move.index]?.status === "searched" &&
    props.desks[move.index].item === props.lastItem ? move : null;
  if (move && !pickup) setMove(null);
  const { desks, remaining, note, timing, finds, found, lastItem, legacyText, legacyItem } = pickup?.before ?? props;
  const done = remaining <= 0 || !desks.some(desk => desk.status === "covered");
  const progress = done ? "该下楼了" : "还能翻 " + remaining + " 张桌子";

  useEffect(() => {
    if (!pickup?.before) return;
    const timer = window.setTimeout(() => {
      setMove(active => active === pickup ? { ...pickup, before: undefined } : active);
    }, searchMs);
    return () => window.clearTimeout(timer);
  }, [pickup]);

  useLayoutEffect(() => {
    if (pickup || !locked.current) return;
    locked.current = false;
    room.current?.querySelector<HTMLButtonElement>(".treasure-room-seat:enabled, .treasure-room-exit:enabled")
      ?.focus({ preventScroll: true });
  });

  function search(index: number, seat: HTMLButtonElement) {
    if (locked.current || done || desks[index]?.status !== "covered") return;
    locked.current = true;
    const rect = seat.getBoundingClientRect();
    const animate = motion && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    setMove({ index, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2,
      animate, before: animate ? props : undefined });
    onSearch(index);
  }

  return (
    <section ref={room} className="treasure-room" aria-label="教室寻宝" data-motion={motion}>
      <div className="treasure-room-scene" inert={!!pickup}>
        <div className="treasure-room-front">
          <ClassroomWall />
          <div className="treasure-room-board">
            <span>{timing}</span>
            <strong aria-live="polite">{progress}</strong>
          </div>
        </div>
        <div className="treasure-room-seats" role="group" aria-label="选择一张课桌">
          {desks.map(({ status, hint, item }, index) => {
            const label = hint || statusLabels[status];
            const disabled = done || status !== "covered";
            const action = disabled ? "" : "翻找";
            const revealed = status === "searched" && item;
            const name = revealed && (item === "empty" ? "空袋子" : finds[found.indexOf(item)]);
            return (
              <button key={index} type="button" className="treasure-room-seat" data-status={status}
                disabled={disabled} onClick={disabled ? undefined : e => search(index, e.currentTarget)}
                aria-label={action + (index + 1) + " 号课桌，" + label + (name ? "，" + name : "")}>
                <span className="treasure-room-desk" aria-hidden="true">
                  <span className="treasure-room-mark">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {revealed ? <TreasureIcon item={item} size={32} /> : <span className="treasure-room-prop" />}
                  </span>
                  <span className="treasure-room-hint">{label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="treasure-room-ledger" inert={!!pickup}>
        <Bag key={remaining} note={note} lastItem={lastItem} legacyText={legacyText} legacyItem={legacyItem} found={found} finds={finds} />
        <button type="button" className="treasure-room-exit" disabled={!!pickup} onClick={() => {
          if (locked.current) return;
          locked.current = true;
          onFinish();
        }}>
          {done && finds.length > 0 ? "背上书包下楼" : "下楼"}
          <span aria-hidden="true" />
        </button>
      </div>
      {pickup && <PickupDialog pickup={pickup} board={props} dismiss={() => setMove(null)} />}
    </section>
  );
}
