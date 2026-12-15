import { useMemo, useState } from "react";
import { Megaphone } from "lucide-react";
import { newestFirst, timeOf } from "../lib/core.js";
import { Card, LinkButton } from "./ui.jsx";

const LONG_POST = 320;

function formatPostDate(value) {
  const time = timeOf(value);
  if (!time) return "";
  return new Intl.DateTimeFormat("vi-VN", { day: "numeric", month: "long", year: "numeric" }).format(time);
}

function PostItem({ post }) {
  const [open, setOpen] = useState(false);
  const long = post.body.length > LONG_POST;
  const date = formatPostDate(post.createdAt);
  return (
    <article className="px-4 py-5 sm:px-5">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        <span className="font-medium text-slate-700 dark:text-slate-300">{post.createdByName || "Ban core"}</span>
        {date && (
          <>
            {" · "}
            <time>{date}</time>
          </>
        )}
      </p>
      <h3 className="mt-1.5 text-base font-semibold leading-snug">{post.title}</h3>
      <p className={`mt-2 whitespace-pre-line text-sm leading-6 text-slate-700 dark:text-slate-300 ${long && !open ? "line-clamp-4" : ""}`}>{post.body}</p>
      {long && (
        <button
          type="button"
          className="mt-2 text-sm font-semibold text-accent-700 hover:underline dark:text-accent-300"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
        >
          {open ? "Thu gọn" : "Đọc tiếp"}
        </button>
      )}
    </article>
  );
}

export function PostFeed({ posts, limit = 5 }) {
  const [showAll, setShowAll] = useState(false);
  const items = useMemo(() => (posts.error ? [] : newestFirst(posts.items)), [posts.items, posts.error]);
  const visible = showAll ? items : items.slice(0, limit);

  return (
    <Card
      title="Thông báo"
      action={items.length > limit && <LinkButton onClick={() => setShowAll((value) => !value)}>{showAll ? "Ẩn bớt" : `Xem tất cả (${items.length})`}</LinkButton>}
    >
      {posts.loading && items.length === 0 ? (
        <div className="space-y-3 p-5">
          <div className="skeleton h-4 w-1/3 rounded" />
          <div className="skeleton h-4 w-2/3 rounded" />
          <div className="skeleton h-4 w-1/2 rounded" />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center px-5 py-12 text-center">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-400 dark:bg-white/5">
            <Megaphone className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-medium">Chưa có thông báo mới</p>
          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">Thông báo của ban core sẽ hiện ở đây.</p>
        </div>
      ) : (
        <div className="divide-y divide-surface-line">
          {visible.map((post) => (
            <PostItem key={post.id} post={post} />
          ))}
        </div>
      )}
    </Card>
  );
}
