import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Megaphone, MessageCircle, SendHorizontal, SmilePlus, Trash2 } from "lucide-react";
import { usePostThread } from "../hooks/usePostThread.js";
import { commentInput, LIMITS, newestFirst, oldestFirst, REACTIONS, relativeTime, summarizeReactions, timeOf } from "../lib/core.js";
import { addComment, deleteComment, setReaction } from "../lib/coreStore.js";
import { Logo } from "./Logo.jsx";
import { LinkButton } from "./ui.jsx";

const LONG_POST = 320;

function fullDate(value) {
  const time = timeOf(value);
  if (!time) return "";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "full", timeStyle: "short" }).format(time);
}

function Initial({ name }) {
  return (
    <span
      className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent-700/90 text-[11px] font-semibold text-white dark:bg-accent-500/80"
      aria-hidden="true"
    >
      {String(name || "?").slice(0, 1).toUpperCase()}
    </span>
  );
}

/**
 * The tapback bar: a pill of emoji that opens above the react button.
 * anchorRef wraps the button and the bar, so pressing the button again toggles instead of reopening.
 */
function ReactionPicker({ anchorRef, mine, onPick, onClose }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const onPointer = (event) => {
      if (!anchorRef.current?.contains(event.target)) closeRef.current();
    };
    const onKey = (event) => {
      if (event.key === "Escape") closeRef.current();
    };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    ref.current?.querySelector("button")?.focus();
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [anchorRef]);

  return (
    <div
      ref={ref}
      role="menu"
      aria-label="Chọn cảm xúc"
      className="motion-pop panel absolute bottom-full left-0 z-20 mb-2 flex gap-0.5 rounded-full border border-surface-line bg-surface-card p-1 shadow-pop"
    >
      {REACTIONS.map((item) => (
        <button
          key={item.id}
          type="button"
          role="menuitemradio"
          aria-checked={mine === item.id}
          title={item.label}
          onClick={() => onPick(mine === item.id ? null : item.id)}
          className={`grid h-9 w-9 place-items-center rounded-full text-xl transition-transform duration-150 ease-out hover:-translate-y-0.5 hover:scale-125 active:scale-95 motion-reduce:transform-none ${
            mine === item.id ? "bg-accent-500/20" : ""
          }`}
        >
          <span aria-hidden="true">{item.emoji}</span>
          <span className="sr-only">{item.label}</span>
        </button>
      ))}
    </div>
  );
}

function CommentRow({ comment, canDelete, onDelete }) {
  return (
    <li className="group flex gap-2.5">
      <Initial name={comment.createdByName} />
      <div className="min-w-0 flex-1">
        <div className="inline-block max-w-full rounded-2xl bg-black/[0.04] px-3 py-1.5 dark:bg-white/[0.06]">
          <p className="text-xs font-semibold">{comment.createdByName || "Thành viên"}</p>
          <p className="whitespace-pre-line break-words text-sm leading-5 text-slate-700 dark:text-slate-200">{comment.body}</p>
        </div>
        <p className="mt-0.5 flex items-center gap-2 px-3 text-[11px] text-slate-400">
          <time title={fullDate(comment.createdAt)}>{relativeTime(comment.createdAt)}</time>
          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center gap-1 font-medium opacity-0 transition-opacity duration-150 hover:text-rose-600 focus-visible:opacity-100 group-hover:opacity-100 dark:hover:text-rose-300 [@media(hover:none)]:opacity-100"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              Xóa
            </button>
          )}
        </p>
      </div>
    </li>
  );
}

function Composer({ user, postId, onError }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const inputId = useId();

  const send = async (event) => {
    event?.preventDefault();
    if (sending) return;
    let data;
    try {
      data = commentInput({ body: text });
    } catch (reason) {
      onError(reason.message);
      return;
    }
    setSending(true);
    onError("");
    try {
      await addComment(postId, user, data.body);
      setText("");
    } catch (reason) {
      onError(reason?.code === "permission-denied" ? "Không gửi được: tài khoản chưa có quyền bình luận." : "Không gửi được bình luận. Thử lại sau.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form className="flex items-end gap-2" onSubmit={send}>
      <Initial name={user.displayName || user.email} />
      <label htmlFor={inputId} className="sr-only">
        Viết bình luận
      </label>
      <textarea
        id={inputId}
        rows={1}
        value={text}
        maxLength={LIMITS.comment}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) send(event);
        }}
        placeholder="Viết bình luận…"
        className="max-h-32 min-h-[2.25rem] flex-1 resize-none rounded-2xl border border-surface-line bg-surface-card px-3 py-1.5 text-sm leading-5 [field-sizing:content]"
      />
      <button type="submit" className="btn-primary h-9 w-9 shrink-0 rounded-full px-0" disabled={sending || !text.trim()} aria-label="Gửi bình luận">
        <SendHorizontal className="h-4 w-4" />
      </button>
    </form>
  );
}

function PostItem({ post, auth, canModerate, live }) {
  const [open, setOpen] = useState(false);
  const [threadOpen, setThreadOpen] = useState(false);
  const [picker, setPicker] = useState(false);
  const [error, setError] = useState("");
  const pickerAnchor = useRef(null);
  const { comments, reactions } = usePostThread(post.id, live);
  const user = auth?.user || null;
  const summary = useMemo(() => summarizeReactions(reactions.items, user?.uid), [reactions.items, user?.uid]);
  const thread = useMemo(() => oldestFirst(comments.items), [comments.items]);
  const long = post.body.length > LONG_POST;
  const threadId = useId();

  const react = async (reaction) => {
    setPicker(false);
    if (!user) return;
    setError("");
    try {
      await setReaction(post.id, user, reaction);
    } catch {
      setError("Không lưu được cảm xúc. Thử lại sau.");
    }
  };

  const removeComment = async (comment) => {
    if (!window.confirm("Xóa bình luận này?")) return;
    try {
      await deleteComment(post.id, comment.id);
    } catch {
      setError("Không xóa được bình luận.");
    }
  };

  const mine = REACTIONS.find((item) => item.id === summary.mine);

  return (
    <article className="panel rounded-2xl border border-surface-line bg-surface-card p-4 shadow-card sm:px-5">
      <header className="flex items-center gap-2">
        <Logo className="h-5 w-5 rounded-[6px]" />
        <p className="min-w-0 flex-1 truncate text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          RCUET · {post.createdByName || "Ban core"}
        </p>
        <time className="shrink-0 text-[11px] text-slate-400" title={fullDate(post.createdAt)}>
          {relativeTime(post.createdAt)}
        </time>
      </header>

      <h3 className="mt-2 text-[15px] font-semibold leading-snug">{post.title}</h3>
      <p className={`mt-1 whitespace-pre-line text-sm leading-6 text-slate-700 dark:text-slate-300 ${long && !open ? "line-clamp-4" : ""}`}>{post.body}</p>
      {long && (
        <button
          type="button"
          className="mt-1 text-sm font-semibold text-accent-700 hover:underline dark:text-accent-300"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
        >
          {open ? "Thu gọn" : "Đọc tiếp"}
        </button>
      )}

      {live && (
        <footer className="mt-3 flex flex-wrap items-center gap-1.5">
          {summary.counts.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={!user}
              onClick={() => react(summary.mine === item.id ? null : item.id)}
              aria-pressed={summary.mine === item.id}
              title={`${item.label}: ${item.count}`}
              className={`inline-flex h-7 items-center gap-1 rounded-full border px-2 text-xs font-medium tabular-nums transition-colors duration-150 ease-out disabled:cursor-default ${
                summary.mine === item.id
                  ? "border-accent-500/40 bg-accent-500/15 text-accent-800 dark:border-accent-300/30 dark:text-accent-300"
                  : "border-surface-line bg-black/[0.03] text-slate-600 hover:border-accent-400 dark:bg-white/[0.05] dark:text-slate-300"
              }`}
            >
              <span aria-hidden="true">{item.emoji}</span>
              {item.count}
              <span className="sr-only">{item.label}</span>
            </button>
          ))}

          {user && (
            <div ref={pickerAnchor} className="relative">
              <button
                type="button"
                onClick={() => setPicker((value) => !value)}
                aria-expanded={picker}
                aria-haspopup="menu"
                title={mine ? `Bạn đã chọn ${mine.label}` : "Bày tỏ cảm xúc"}
                className="inline-flex h-7 items-center gap-1 rounded-full px-2 text-xs font-medium text-slate-500 transition-colors duration-150 ease-out hover:bg-black/[0.05] hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-white"
              >
                <SmilePlus className="h-4 w-4" aria-hidden="true" />
                <span className={summary.total ? "sr-only" : ""}>Cảm xúc</span>
              </button>
              {picker && <ReactionPicker anchorRef={pickerAnchor} mine={summary.mine} onPick={react} onClose={() => setPicker(false)} />}
            </div>
          )}

          <button
            type="button"
            onClick={() => setThreadOpen((value) => !value)}
            aria-expanded={threadOpen}
            aria-controls={threadId}
            className="ml-auto inline-flex h-7 items-center gap-1.5 rounded-full px-2 text-xs font-medium text-slate-500 transition-colors duration-150 ease-out hover:bg-black/[0.05] hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-white"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            {thread.length > 0 ? `${thread.length} bình luận` : "Bình luận"}
          </button>
        </footer>
      )}

      {error && <p className="mt-2 text-xs text-rose-600 dark:text-rose-300">{error}</p>}

      {live && threadOpen && (
        <div id={threadId} className="motion-pop mt-3 space-y-3 border-t border-surface-line pt-3">
          {comments.error ? (
            <p className="text-xs text-rose-600 dark:text-rose-300">{comments.error}</p>
          ) : comments.loading && thread.length === 0 ? (
            <div className="skeleton h-9 w-2/3 rounded-2xl" />
          ) : thread.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">Chưa có bình luận. {user ? "Mở đầu nhé!" : ""}</p>
          ) : (
            <ul className="space-y-2.5">
              {thread.map((comment) => (
                <CommentRow
                  key={comment.id}
                  comment={comment}
                  canDelete={Boolean(user) && (comment.createdBy === user.uid || canModerate)}
                  onDelete={() => removeComment(comment)}
                />
              ))}
            </ul>
          )}
          {user ? (
            <Composer user={user} postId={post.id} onError={setError} />
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              <LinkButton onClick={auth?.signIn} disabled={!auth?.ready || auth?.busy}>
                Đăng nhập
              </LinkButton>{" "}
              để bày tỏ cảm xúc và bình luận.
            </p>
          )}
        </div>
      )}
    </article>
  );
}

export function PostFeed({ posts, auth, canModerate = false, limit = 5 }) {
  const [showAll, setShowAll] = useState(false);
  const items = useMemo(() => (posts.error ? [] : newestFirst(posts.items)), [posts.items, posts.error]);
  const visible = showAll ? items : items.slice(0, limit);
  const live = Boolean(auth?.configured);

  return (
    <section aria-labelledby="post-feed-title">
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <h2 id="post-feed-title" className="on-backdrop text-sm font-semibold">
          Thông báo
        </h2>
        {items.length > limit && <LinkButton onClick={() => setShowAll((value) => !value)}>{showAll ? "Ẩn bớt" : `Xem tất cả (${items.length})`}</LinkButton>}
      </div>
      {posts.loading && items.length === 0 ? (
        <div className="panel space-y-3 rounded-2xl border border-surface-line bg-surface-card p-5 shadow-card">
          <div className="skeleton h-4 w-1/3 rounded" />
          <div className="skeleton h-4 w-2/3 rounded" />
          <div className="skeleton h-4 w-1/2 rounded" />
        </div>
      ) : items.length === 0 ? (
        <div className="panel flex flex-col items-center rounded-2xl border border-surface-line bg-surface-card px-5 py-12 text-center shadow-card">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-400 dark:bg-white/5">
            <Megaphone className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-medium">Chưa có thông báo mới</p>
          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">Thông báo của ban core sẽ hiện ở đây.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((post) => (
            <PostItem key={post.id} post={post} auth={auth} canModerate={canModerate} live={live} />
          ))}
        </div>
      )}
    </section>
  );
}
