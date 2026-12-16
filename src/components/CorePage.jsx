import { useMemo, useState } from "react";
import { CalendarDays, ExternalLink, FolderLock, LogIn, Newspaper, Pencil, Plus, ShieldCheck, Trash2, Users, X } from "lucide-react";
import { useCollection } from "../hooks/useCore.js";
import {
  CORE_FILE_CATEGORIES,
  clubEventToEvent,
  coreErrorMessage,
  coreFileInput,
  eventInput,
  memberInput,
  newestFirst,
  normalizeEmail,
  postInput,
  timeOf,
} from "../lib/core.js";
import { CORE_COLLECTIONS, addCoreMember, createRecord, deletePostWithThread, deleteRecord, removeCoreMember, updateRecord } from "../lib/coreStore.js";
import { formatEventSchedule } from "../lib/events.js";
import { Notice, Page, PageHeader, Segmented } from "./ui.jsx";

const TABS = [
  { id: "posts", label: "Bài đăng", icon: Newspaper },
  { id: "events", label: "Sự kiện", icon: CalendarDays },
  { id: "files", label: "File nội bộ", icon: FolderLock },
  { id: "members", label: "Thành viên core", icon: Users },
];

const fieldClass = "mt-1 w-full rounded-xl border border-surface-line bg-surface-page px-3 py-2 text-sm";
const iconButton = "btn h-8 w-8 shrink-0 px-0";

const POST_FIELDS = [
  { key: "title", label: "Tiêu đề", required: true },
  { key: "body", label: "Nội dung", type: "textarea", rows: 8, required: true },
];

const EVENT_FIELDS = [
  { key: "title", label: "Tên sự kiện", required: true },
  { key: "date", label: "Ngày", type: "date", required: true, half: true },
  { key: "time", label: "Giờ (không bắt buộc)", type: "time", half: true },
  { key: "place", label: "Địa điểm" },
  { key: "description", label: "Mô tả", type: "textarea", rows: 3 },
];

const FILE_FIELDS = [
  { key: "name", label: "Tên file", required: true, placeholder: "Danh sách nhân sự 2026" },
  { key: "url", label: "Link (Google Drive, Sheet, Docs…)", type: "url", required: true, placeholder: "https://" },
  { key: "category", label: "Danh mục", type: "select", options: CORE_FILE_CATEGORIES },
  { key: "note", label: "Ghi chú", type: "textarea", rows: 2 },
];

function formatDate(value) {
  const time = timeOf(value);
  if (!time) return "";
  return new Intl.DateTimeFormat("vi-VN", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(time);
}

function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (task) => {
    setBusy(true);
    setError("");
    try {
      await task();
      return true;
    } catch (reason) {
      setError(coreErrorMessage(reason));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
}

function Field({ field, value, onChange }) {
  const common = { value: value ?? "", required: field.required, placeholder: field.placeholder, onChange: (event) => onChange(event.target.value) };
  return (
    <label className={`block text-sm ${field.half ? "" : "sm:col-span-2"}`}>
      <span className="font-medium">{field.label}</span>
      {field.type === "textarea" ? (
        <textarea rows={field.rows || 3} className={fieldClass} {...common} />
      ) : field.type === "select" ? (
        <select className={fieldClass} {...common}>
          {field.options.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      ) : (
        <input type={field.type || "text"} className={fieldClass} {...common} />
      )}
    </label>
  );
}

function blankFor(fields) {
  return Object.fromEntries(fields.map((field) => [field.key, field.type === "select" ? field.options[0] : ""]));
}

function RecordSection({ user, collectionName, fields, toInput, items, loading, loadError, title, note, emptyText, renderItem, newLabel }) {
  const [draft, setDraft] = useState(null);
  const action = useAction();

  const startNew = () => {
    action.setError("");
    setDraft({ id: null, values: blankFor(fields) });
  };
  const startEdit = (item) => {
    action.setError("");
    setDraft({ id: item.id, values: Object.fromEntries(fields.map((field) => [field.key, item[field.key] ?? ""])) });
  };
  const save = async (event) => {
    event.preventDefault();
    let data;
    try {
      data = toInput(draft.values);
    } catch (reason) {
      action.setError(reason.message);
      return;
    }
    const ok = await action.run(() =>
      draft.id ? updateRecord(collectionName, draft.id, user, data) : createRecord(collectionName, user, data),
    );
    if (ok) setDraft(null);
  };
  const remove = async (item, label) => {
    if (!window.confirm(`Xóa “${label}”? Không hoàn tác được.`)) return;
    const ok = await action.run(() =>
      collectionName === CORE_COLLECTIONS.posts ? deletePostWithThread(item.id) : deleteRecord(collectionName, item.id),
    );
    if (ok && draft?.id === item.id) setDraft(null);
  };

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {note && <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">{note}</p>}
        </div>
        {!draft && (
          <button type="button" className="btn-primary" onClick={startNew}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {newLabel}
          </button>
        )}
      </div>

      {draft && (
        <form onSubmit={save} className="motion-pop mb-5 grid gap-3 rounded-xl border border-accent-700/40 bg-surface-card p-4 shadow-card sm:grid-cols-2 sm:p-5">
          <div className="flex items-center justify-between sm:col-span-2">
            <p className="text-sm font-semibold">{draft.id ? "Sửa" : newLabel}</p>
            <button type="button" className={iconButton} onClick={() => setDraft(null)} aria-label="Đóng">
              <X className="h-4 w-4" />
            </button>
          </div>
          {fields.map((field) => (
            <Field
              key={field.key}
              field={field}
              value={draft.values[field.key]}
              onChange={(value) => setDraft((current) => ({ ...current, values: { ...current.values, [field.key]: value } }))}
            />
          ))}
          {action.error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300 sm:col-span-2">{action.error}</p>}
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="btn-primary" disabled={action.busy}>
              {action.busy ? "Đang lưu…" : draft.id ? "Lưu thay đổi" : "Đăng"}
            </button>
            <button type="button" className="btn" onClick={() => setDraft(null)}>Hủy</button>
          </div>
        </form>
      )}

      {!draft && action.error && <p role="alert" className="mb-3 text-sm text-rose-600 dark:text-rose-300">{action.error}</p>}
      {loadError ? (
        <p role="alert" className="rounded-xl border border-dashed border-surface-line px-4 py-6 text-sm text-rose-600 dark:text-rose-300">{loadError}</p>
      ) : loading ? (
        <p className="py-6 text-center text-sm text-slate-500">Đang tải…</p>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-surface-line px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">{emptyText}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-xl border border-surface-line bg-surface-card p-4 shadow-card">
              {renderItem(item, {
                edit: () => startEdit(item),
                remove: (label) => remove(item, label),
                busy: action.busy,
              })}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ItemActions({ actions, label }) {
  return (
    <div className="flex shrink-0 gap-1.5">
      <button type="button" className={iconButton} onClick={actions.edit} disabled={actions.busy} aria-label={`Sửa ${label}`} title="Sửa">
        <Pencil className="h-4 w-4" />
      </button>
      <button type="button" className={iconButton} onClick={() => actions.remove(label)} disabled={actions.busy} aria-label={`Xóa ${label}`} title="Xóa">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

function Meta({ item }) {
  const created = formatDate(item.createdAt);
  const edited = timeOf(item.updatedAt) - timeOf(item.createdAt) > 60000 ? formatDate(item.updatedAt) : "";
  return (
    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
      {item.createdByName || "Core"}
      {created ? ` · ${created}` : ""}
      {edited ? ` · sửa bởi ${item.updatedBy || "Core"} lúc ${edited}` : ""}
    </p>
  );
}

function PostsSection({ user, posts }) {
  const items = useMemo(() => newestFirst(posts.items), [posts.items]);
  return (
    <RecordSection
      user={user}
      collectionName={CORE_COLLECTIONS.posts}
      fields={POST_FIELDS}
      toInput={postInput}
      items={items}
      loading={posts.loading}
      loadError={posts.error}
      title="Bài đăng"
      note="Bài đăng hiện công khai ở trang chủ. Nội dung là văn bản thuần, xuống dòng được giữ nguyên."
      emptyText="Chưa có bài đăng nào."
      newLabel="Viết bài mới"
      renderItem={(item, actions) => (
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{item.title}</p>
            <p className="mt-1 line-clamp-3 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{item.body}</p>
            <Meta item={item} />
          </div>
          <ItemActions actions={actions} label={item.title} />
        </div>
      )}
    />
  );
}

function EventsSection({ user, clubEvents }) {
  const items = useMemo(
    () => clubEvents.items
      .map((item) => ({ ...item, event: clubEventToEvent(item) }))
      .sort((left, right) => (right.event?.startsAt || 0) - (left.event?.startsAt || 0)),
    [clubEvents.items],
  );
  return (
    <RecordSection
      user={user}
      collectionName={CORE_COLLECTIONS.events}
      fields={EVENT_FIELDS}
      toInput={eventInput}
      items={items}
      loading={clubEvents.loading}
      loadError={clubEvents.error}
      title="Sự kiện"
      note="Sự kiện thêm ở đây hiện trên lịch cùng với sự kiện từ Google Sheet. Sự kiện trong Sheet vẫn sửa trực tiếp trong Sheet."
      emptyText="Chưa có sự kiện nào được thêm từ web."
      newLabel="Thêm sự kiện"
      renderItem={(item, actions) => (
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{item.title}</p>
            <p className="mt-1 text-sm text-accent-700 dark:text-accent-300">{item.event ? formatEventSchedule(item.event) : item.date}</p>
            {item.place && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.place}</p>}
            {item.description && <p className="mt-1 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{item.description}</p>}
            <Meta item={item} />
          </div>
          <ItemActions actions={actions} label={item.title} />
        </div>
      )}
    />
  );
}

function FilesSection({ user, files }) {
  const [category, setCategory] = useState("");
  const items = useMemo(
    () => newestFirst(files.items).filter((item) => !category || item.category === category),
    [files.items, category],
  );
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2" aria-label="Lọc theo danh mục">
        {["", ...CORE_FILE_CATEGORIES].map((item) => (
          <button
            key={item || "all"}
            type="button"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
            className={`rounded-xl border px-3 py-1.5 text-sm ${
              category === item
                ? "border-accent-700 bg-accent-700/10 font-semibold text-accent-700 dark:border-accent-300 dark:text-accent-300"
                : "border-surface-line text-slate-700 dark:text-slate-200"
            }`}
          >
            {item || "Tất cả"}
          </button>
        ))}
      </div>
      <RecordSection
        user={user}
        collectionName={CORE_COLLECTIONS.files}
        fields={FILE_FIELDS}
        toInput={coreFileInput}
        items={items}
        loading={files.loading}
        loadError={files.error}
        title="File nội bộ"
        note="Chỉ core thấy danh sách này. File vẫn nằm trên Drive: hãy chia sẻ file trên Drive cho riêng ban core, vì ai có link và có quyền Drive mới mở được."
        emptyText={category ? `Chưa có file nào trong mục “${category}”.` : "Chưa có file nào."}
        newLabel="Thêm file"
        renderItem={(item, actions) => (
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent-700 dark:text-accent-300">{item.category}</p>
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex max-w-full items-center gap-1.5 font-semibold hover:text-accent-700 dark:hover:text-accent-300">
                <span className="truncate">{item.name}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
              {item.note && <p className="mt-1 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{item.note}</p>}
              <Meta item={item} />
            </div>
            <ItemActions actions={actions} label={item.name} />
          </div>
        )}
      />
    </>
  );
}

function MembersSection({ user, members }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const action = useAction();
  const self = normalizeEmail(user.email);
  const items = useMemo(() => [...members.items].sort((left, right) => left.id.localeCompare(right.id)), [members.items]);

  const add = async (event) => {
    event.preventDefault();
    let data;
    try {
      data = memberInput({ email, name });
    } catch (reason) {
      action.setError(reason.message);
      return;
    }
    if (members.items.some((item) => item.id === data.email)) {
      action.setError("Email này đã là core.");
      return;
    }
    if (await action.run(() => addCoreMember(user, data))) {
      setEmail("");
      setName("");
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Gỡ quyền core của ${item.id}?`)) return;
    await action.run(() => removeCoreMember(item.id));
  };

  return (
    <section>
      <h2 className="text-lg font-semibold">Thành viên core</h2>
      <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
        Người có email trong danh sách này được đăng bài, sửa sự kiện và xem file nội bộ sau khi đăng nhập Google bằng đúng email đó. Bạn không tự gỡ được chính mình.
      </p>
      <form onSubmit={add} className="mt-4 grid gap-3 rounded-xl border border-surface-line bg-surface-card p-4 shadow-card sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="block text-sm">
          <span className="font-medium">Email Google</span>
          <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className={fieldClass} placeholder="ten@vnu.edu.vn" />
        </label>
        <label className="block text-sm">
          <span className="font-medium">Tên / Chức vụ</span>
          <input value={name} onChange={(event) => setName(event.target.value)} className={fieldClass} placeholder="Trưởng ban Nhân sự" />
        </label>
        <button type="submit" className="btn-primary" disabled={action.busy}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Thêm core
        </button>
      </form>
      {action.error && <p role="alert" className="mt-3 text-sm text-rose-600 dark:text-rose-300">{action.error}</p>}
      {members.error ? (
        <p role="alert" className="mt-4 text-sm text-rose-600 dark:text-rose-300">{members.error}</p>
      ) : members.loading ? (
        <p className="py-6 text-center text-sm text-slate-500">Đang tải…</p>
      ) : (
        <ul className="mt-4 divide-y divide-surface-line rounded-xl border border-surface-line bg-surface-card">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.name || item.id}{item.id === self ? " (Bạn)" : ""}</p>
                {item.name && <p className="truncate text-xs text-slate-500 dark:text-slate-400">{item.id}</p>}
              </div>
              {item.id !== self && (
                <button type="button" className={iconButton} onClick={() => remove(item)} disabled={action.busy} aria-label={`Gỡ core ${item.id}`} title="Gỡ quyền core">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function CorePage({ auth, core, posts, clubEvents }) {
  const [tab, setTab] = useState("posts");
  const files = useCollection(CORE_COLLECTIONS.files, core.isCore && tab === "files");
  const members = useCollection(CORE_COLLECTIONS.members, core.isCore && tab === "members");

  if (!auth.ready || (auth.user && core.checking)) {
    return (
      <Notice icon={ShieldCheck} title="Khu core">
        {auth.ready ? "Đang kiểm tra quyền core…" : "Đang kiểm tra đăng nhập…"}
      </Notice>
    );
  }
  if (!auth.user) {
    return (
      <Notice
        icon={ShieldCheck}
        title="Khu core"
        actions={
          <>
            <button type="button" className="btn-primary h-11 w-full" onClick={auth.signIn} disabled={!auth.ready || auth.busy}>
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {auth.busy ? "Đang mở Google…" : "Đăng nhập bằng Google"}
            </button>
            {auth.error && (
              <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">
                {auth.error}
              </p>
            )}
          </>
        }
      >
        Đăng nhập bằng tài khoản Google đã được thêm vào ban core.
      </Notice>
    );
  }
  if (!core.isCore) {
    return (
      <Notice icon={ShieldCheck} title="Chỉ dành cho ban core">
        Tài khoản {auth.user.email} chưa có trong danh sách core. Nhờ một thành viên core thêm email này ở mục Thành viên core.
      </Notice>
    );
  }

  return (
    <Page>
      <PageHeader eyebrow="Ban điều hành" title="Khu core" description="Đăng bài, quản lý sự kiện và lưu file quan trọng của câu lạc bộ." />
      <Segmented items={TABS} value={tab} onChange={setTab} label="Mục quản lý" className="scroll-thin mb-6 overflow-x-auto [&>button]:shrink-0" />
      {tab === "posts" && <PostsSection user={auth.user} posts={posts} />}
      {tab === "events" && <EventsSection user={auth.user} clubEvents={clubEvents} />}
      {tab === "files" && <FilesSection user={auth.user} files={files} />}
      {tab === "members" && <MembersSection user={auth.user} members={members} />}
    </Page>
  );
}
