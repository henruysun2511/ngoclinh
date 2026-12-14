'use client';
/* eslint-disable @next/next/no-img-element -- Photos use storage URLs and imported compressed data URLs. */
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import {
  ArrowUpRight,
  Bell,
  BellRing,
  Calendar,
  CalendarCheck2,
  CalendarDays,
  Check,
  Circle,
  Download,
  Eraser,
  Flower2,
  Highlighter,
  ImagePlus,
  Link2,
  ListTodo,
  Mail,
  Maximize,
  MousePointer,
  Music,
  Pencil,
  Plus,
  Quote,
  Redo2,
  Save,
  SlidersHorizontal,
  Sparkles,
  Spline,
  Square,
  Stamp,
  Target,
  Trash2,
  Undo2,
  Upload,
  UserRound,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/page-header';
import { StateArt } from '@/components/common/state-art';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { SelectDropdown } from '@/components/ui/select';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/common/states';
import { extractErrorMessage } from '@/lib/api-error';
import {
  usePinboardQuery,
  usePinboardBoardsQuery,
  usePinboardContextQuery,
  usePinboardAutosave,
  useCreateBoardMutation,
  useRenameBoardMutation,
  useDeleteBoardMutation,
} from '../queries/usePinboard';
import {
  pinboardService,
  type BoardSnapshot,
  type BoardSummary,
  type PinboardContext,
} from '../services/pinboard.service';
import { useProfile } from '@/features/users/queries/useProfileQuery';
import {
  ConnectionInspector,
  PinboardConnectionsLayer,
} from './pinboard-connections';
import { EnvelopeLetterModal } from './pinboard-envelope';
import { BotanicalSvg } from './pinboard-botanical';
import { MusicDeviceSvg } from './pinboard-music';
import { StampSvg } from './pinboard-stamp';
import { shiftCalendarYmd } from './pinboard-calendar';
import {
  hitTestStroke,
  renderStrokeElement,
  type DrawTool,
} from './pinboard-drawing';
import { getStringYAt } from './pinboard-hanging-string';
import { PinboardItemContent } from './pinboard-item-content';
import {
  backgrounds,
  botanicals,
  BOARD_MAX_H,
  BOARD_MAX_W,
  BOARD_MIN_H,
  BOARD_MIN_W,
  clamp,
  loadPhoto,
  makeItem,
  musicStyles,
  parseBoard,
  stamps,
  stateArts,
  strokeColors,
  type Board,
  type BoardConnection,
  type BoardItem,
  type BoardStroke,
  type BotanicalId,
  type MusicStyleId,
  type StampId,
  type StateArtId,
} from '../lib/board';
import { HABIT_DAYS } from '../constant/pinboard.constant';
import { PinboardBoardsList } from './pinboard-boards-list';
import { Decoration, PinboardEditor } from './pinboard-editor';
import './pinboard.css';

export function PinboardView() {
  const { data: user } = useProfile();
  const isTutor = user?.role === 'tutor';
  const [selectedBoardId, setSelectedBoardId] = useState<string | undefined>(
    undefined,
  );
  const query = usePinboardQuery(user?.id, selectedBoardId);
  const boardsQuery = usePinboardBoardsQuery(Boolean(user?.id));
  const contextQuery = usePinboardContextQuery(isTutor);
  const createBoardMutation = useCreateBoardMutation();
  const renameBoardMutation = useRenameBoardMutation();
  const deleteBoardMutation = useDeleteBoardMutation();
  if (query.isPending) {
    return (
      <div className="space-y-5">
        <PageHeader
          title="Góc ghi chú"
          eyebrow="GÓC NHỎ CỦA RIÊNG BẠN"
          description="Ghim những điều cần nhớ, những tấm ảnh yêu thích và chút cảm hứng mỗi ngày."
        />
        <LoadingState framed label="Đang tải góc ghi chú..." />
      </div>
    );
  }
  if (query.error) {
    return (
      <div className="space-y-5">
        <PageHeader
          title="Góc ghi chú"
          eyebrow="GÓC NHỎ CỦA RIÊNG BẠN"
          description="Ghim những điều cần nhớ, những tấm ảnh yêu thích và chút cảm hứng mỗi ngày."
        />
        <ErrorState
          message={query.error.message}
          onRetry={() => void query.refetch()}
        />
      </div>
    );
  }
  return (
    <Pinboard
      key={`${user?.id}:${query.data.id ?? 'new'}:${query.dataUpdatedAt}`}
      snapshot={query.data}
      context={contextQuery.data}
      isTutor={isTutor}
      boards={boardsQuery.data ?? []}
      creatingBoard={createBoardMutation.isPending}
      deletingBoard={deleteBoardMutation.isPending}
      onSelectBoard={(id) => {
        setSelectedBoardId(id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onCreateBoard={async (title) => {
        const created = await createBoardMutation.mutateAsync(title);
        if (created.id) {
          setSelectedBoardId(created.id);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }}
      onRenameBoard={async (id, title) => {
        await renameBoardMutation.mutateAsync({ id, title });
      }}
      onDeleteBoard={async (id) => {
        await deleteBoardMutation.mutateAsync(id);
        if (id === (selectedBoardId ?? query.data?.id)) {
          setSelectedBoardId(undefined);
        }
      }}
    />
  );
}
function Pinboard({
  snapshot,
  context,
  isTutor,
  boards,
  creatingBoard,
  deletingBoard,
  onSelectBoard,
  onCreateBoard,
  onRenameBoard,
  onDeleteBoard,
}: {
  snapshot: BoardSnapshot;
  context?: PinboardContext;
  isTutor: boolean;
  boards: BoardSummary[];
  creatingBoard: boolean;
  deletingBoard: boolean;
  onSelectBoard: (id: string) => void;
  onCreateBoard: (title?: string) => Promise<void>;
  onRenameBoard: (id: string, title: string) => Promise<void>;
  onDeleteBoard: (id: string) => Promise<void>;
}) {
  const { board, boardRef, update, save, saveStatus, saveError, hasConflict } =
    usePinboardAutosave(snapshot);
  const [selected, setSelected] = useState<string | null>(null);
  const [panel, setPanel] = useState(false);
  const [zoom, setZoom] = useState(0.8);
  const undo = useRef<Board[]>([]),
    redo = useRef<Board[]>([]);
  const [historyAvailability, setHistoryAvailability] = useState({
    undo: false,
    redo: false,
  });
  function refreshHistory() {
    setHistoryAvailability({
      undo: undo.current.length > 0,
      redo: redo.current.length > 0,
    });
  }
  const viewport = useRef<HTMLDivElement>(null),
    photoInput = useRef<HTMLInputElement>(null),
    audioInput = useRef<HTMLInputElement>(null),
    audioRef = useRef<HTMLAudioElement>(null),
    importInput = useRef<HTMLInputElement>(null);
  const replaceId = useRef<string | null>(null);
  const audioTargetId = useRef<string | null>(null);
  const [restore, setRestore] = useState<Board | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingPhotoId, setUploadingPhotoId] = useState<string | null>(null);
  const [playingMusicId, setPlayingMusicId] = useState<string | null>(null);
  const [activeMusicId, setActiveMusicId] = useState<string | null>(null);
  const [musicProgress, setMusicProgress] = useState(0);
  const [musicTime, setMusicTime] = useState<{
    current: number;
    duration: number;
  }>({ current: 0, duration: 0 });
  const [restoring, setRestoring] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [artMenuOpen, setArtMenuOpen] = useState(false);
  const [botanicalMenuOpen, setBotanicalMenuOpen] = useState(false);
  const [stampMenuOpen, setStampMenuOpen] = useState(false);
  const [musicMenuOpen, setMusicMenuOpen] = useState(false);
  const [smartMenuOpen, setSmartMenuOpen] = useState(false);
  const [drawOpen, setDrawOpen] = useState(false);
  const [drawTool, setDrawTool] = useState<DrawTool>('select');
  const [drawColor, setDrawColor] = useState<string>(strokeColors[0]);
  const [draftStroke, setDraftStroke] = useState<BoardStroke | null>(null);
  const [connectMode, setConnectMode] = useState(false);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [selectedConnectionId, setSelectedConnectionId] = useState<
    string | null
  >(null);
  const [openedEnvelope, setOpenedEnvelope] = useState<{
    id: string;
    edit: boolean;
  } | null>(null);
  const [tearingCalendar, setTearingCalendar] = useState<{
    id: string;
    prevDate: string;
  } | null>(null);
  const openedEnvelopeItem = openedEnvelope
    ? board.items.find((i) => i.id === openedEnvelope.id)
    : undefined;
  const selectedConnection =
    (board.connections ?? []).find((c) => c.id === selectedConnectionId) ??
    null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConnectMode(false);
        setConnectFromId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const drawingRef = useRef<{
    pointer: number;
    stroke: BoardStroke | null;
    erasing: boolean;
    recordedErase: boolean;
  } | null>(null);
  async function restoreBoard() {
    if (!restore) return;
    setRestoring(true);
    try {
      const items: BoardItem[] = [];
      for (const item of restore.items) {
        if (item.type === 'photo' && item.image.startsWith('data:')) {
          const blob = await (await fetch(item.image)).blob();
          const image = await pinboardService.upload(
            new File([blob], 'polaroid.jpg', { type: blob.type }),
          );
          items.push({ ...item, image: image.url, image_id: image.id });
        } else items.push(item);
      }
      record();
      update({ ...restore, items });
      setSelected(null);
      setRestore(null);
      toast.success('Đã khôi phục bảng.');
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Không thể khôi phục ảnh.'));
    } finally {
      setRestoring(false);
    }
  }
  const drag = useRef<{
    id: string;
    pointer: number;
    startX: number;
    startY: number;
    item: BoardItem;
    children: BoardItem[];
    resize: boolean;
    started: boolean;
  } | null>(null);
  const item = board.items.find((i) => i.id === selected);
  const boardWidth = Math.max(
    BOARD_MIN_W,
    ...board.items.map((i) => Math.ceil(i.x + i.w + 180)),
    ...(board.strokes ?? []).flatMap((s) =>
      s.points.map((p) => Math.ceil(p.x + 180)),
    ),
  );
  const boardHeight = Math.max(
    BOARD_MIN_H,
    ...board.items.map((i) => Math.ceil(i.y + i.h + 180)),
    ...(board.strokes ?? []).flatMap((s) =>
      s.points.map((p) => Math.ceil(p.y + 180)),
    ),
  );
  function record() {
    undo.current = [
      ...undo.current.slice(-24),
      structuredClone(boardRef.current),
    ];
    redo.current = [];
    refreshHistory();
  }
  function patch(p: Partial<BoardItem>) {
    update({
      ...boardRef.current,
      items: boardRef.current.items.map((i) =>
        i.id === selected ? { ...i, ...p } : i,
      ),
    });
  }
  function history(back: boolean) {
    const from = back ? undo : redo,
      to = back ? redo : undo;
    const next = from.current.pop();
    if (!next) return;
    to.current.push(structuredClone(boardRef.current));
    update(next);
    refreshHistory();
  }
  function add(type: BoardItem['type'], attrs: Partial<BoardItem> = {}) {
    if (boardRef.current.items.length >= 150) {
      toast.error('Bảng đã đạt 150 mục.');
      return;
    }
    record();
    const offset = (boardRef.current.items.length % 8) * 28;
    const next = makeItem(type, {
      x: clamp(
        (viewport.current?.scrollLeft ?? 0) / zoom + 42 + offset,
        0,
        BOARD_MAX_W - 300,
      ),
      y: clamp(
        (viewport.current?.scrollTop ?? 0) / zoom + 75 + offset,
        32,
        BOARD_MAX_H - 300,
      ),
      title: type === 'list' ? 'Việc cần làm' : 'Ghi chú mới',
      ...(type === 'list'
        ? {
            color: '#d6eee0',
            attachment: 'pin',
            checks: [{ text: 'Việc đầu tiên', done: false }],
          }
        : {}),
      ...attrs,
    });
    update({ ...boardRef.current, items: [...boardRef.current.items, next] });
    setSelected(next.id);
    setPanel(true);
  }
  function action(a: 'front' | 'back' | 'duplicate' | 'delete') {
    const current = boardRef.current.items.find((i) => i.id === selected);
    if (!current) return;
    if (a === 'duplicate' && boardRef.current.items.length >= 150) {
      toast.error('Bảng đã đạt 150 mục.');
      return;
    }
    record();
    let entries = boardRef.current.items.filter((i) => i.id !== current.id);
    if (a === 'front') entries.push(current);
    if (a === 'back') entries.unshift(current);
    if (a === 'duplicate') {
      const next = {
        ...structuredClone(current),
        id: crypto.randomUUID(),
        x: clamp(current.x + 28, 0, BOARD_MAX_W - current.w),
        y: clamp(current.y + 28, 32, BOARD_MAX_H - current.h),
      };
      entries = [...boardRef.current.items, next];
      setSelected(next.id);
    }
    if (a === 'delete') {
      if (current.type === 'string') {
        entries = entries.map((it) =>
          it.parent_string_id === current.id
            ? { ...it, parent_string_id: null }
            : it,
        );
      }
      if (
        (current.type === 'photo' || current.type === 'envelope') &&
        current.image_id &&
        !entries.some((it) => it.image_id === current.image_id)
      ) {
        void pinboardService.deleteImage(current.image_id).catch(() => undefined);
      }
      if (current.type === 'music') {
        if (
          (playingMusicId === current.id || activeMusicId === current.id) &&
          audioRef.current
        ) {
          audioRef.current.pause();
          setPlayingMusicId(null);
          setActiveMusicId(null);
          setMusicProgress(0);
          setMusicTime({ current: 0, duration: 0 });
        }
        if (
          current.audio_id &&
          !entries.some((it) => it.audio_id === current.audio_id)
        ) {
          void pinboardService.deleteImage(current.audio_id).catch(() => undefined);
        }
      }
      setSelected(null);
      toast.success('Đã xóa.');
    }
    const nextConnections =
      a === 'delete'
        ? (boardRef.current.connections ?? []).filter(
            (c) => c.from_id !== current.id && c.to_id !== current.id,
          )
        : boardRef.current.connections;
    update({
      ...boardRef.current,
      items: entries,
      connections: nextConnections,
    });
  }
  useEffect(() => {
    if (window.matchMedia('(max-width: 600px)').matches) {
      setZoom(0.78);
    }
  }, []);
  async function photo(
    file: File,
    target: string | null = null,
    point?: { x: number; y: number },
  ) {
    try {
      setUploading(true);
      setUploadingPhotoId(target);
      const compressed = await loadPhoto(file);
      const blob = await (await fetch(compressed)).blob();
      const uploaded = await pinboardService.upload(
        new File([blob], 'polaroid.jpg', { type: 'image/jpeg' }),
      );
      const image = uploaded.url,
        image_id = uploaded.id;
      if (target) {
        const currentTarget = boardRef.current.items.find((i) => i.id === target);
        if (!currentTarget) {
          void pinboardService.deleteImage(image_id).catch(() => undefined);
          return;
        }
        const oldImageId = currentTarget.image_id;
        record();
        const nextItems = boardRef.current.items.map((i) =>
          i.id === target ? { ...i, image, image_id } : i,
        );
        update({
          ...boardRef.current,
          items: nextItems,
        });
        if (
          oldImageId &&
          oldImageId !== image_id &&
          !nextItems.some((i) => i.image_id === oldImageId)
        ) {
          void pinboardService.deleteImage(oldImageId).catch(() => undefined);
        }
      } else
        add('photo', {
          image,
          image_id,
          caption: 'Khoảnh khắc của mình',
          attachment: 'bow',
          ...point,
        });
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Không thể tải ảnh.'));
    } finally {
      setUploading(false);
      setUploadingPhotoId(null);
    }
  }
  async function handleAudioPick(file: File, targetId: string) {
    try {
      setUploadingAudio(true);
      const uploaded = await pinboardService.uploadAudio(file);
      const currentTarget = boardRef.current.items.find((i) => i.id === targetId);
      if (!currentTarget) {
        void pinboardService.deleteImage(uploaded.id).catch(() => undefined);
        return;
      }
      const oldAudioId = currentTarget.audio_id;
      record();
      const nextItems = boardRef.current.items.map((i) =>
        i.id === targetId
          ? {
              ...i,
              audio_url: uploaded.url,
              audio_id: uploaded.id,
              audio_name: uploaded.name,
            }
          : i,
      );
      update({ ...boardRef.current, items: nextItems });
      if (
        oldAudioId &&
        oldAudioId !== uploaded.id &&
        !nextItems.some((i) => i.audio_id === oldAudioId)
      ) {
        void pinboardService.deleteImage(oldAudioId).catch(() => undefined);
      }
      toast.success('Đã tải file nhạc lên.');
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Không thể tải file nhạc.'));
    } finally {
      setUploadingAudio(false);
    }
  }
  function toggleMusicPlayback(entry: BoardItem) {
    if (!entry.audio_url) {
      setSelected(entry.id);
      setPanel(true);
      toast.info('Hãy chọn file nhạc từ máy trong hộp editor bên phải.');
      return;
    }
    const audioEl = audioRef.current;
    if (!audioEl) return;
    if (playingMusicId === entry.id) {
      audioEl.pause();
      setPlayingMusicId(null);
      return;
    }
    if (audioEl.src !== entry.audio_url) {
      audioEl.src = entry.audio_url;
      setMusicProgress(0);
      setMusicTime({ current: 0, duration: 0 });
    }
    setActiveMusicId(entry.id);
    void audioEl
      .play()
      .then(() => {
        setPlayingMusicId(entry.id);
      })
      .catch(() => {
        toast.error('Không thể phát file âm thanh này.');
      });
  }
  function seekMusic(id: string, ratio: number) {
    const audioEl = audioRef.current;
    if (
      !audioEl ||
      activeMusicId !== id ||
      !Number.isFinite(audioEl.duration) ||
      audioEl.duration <= 0
    ) {
      return;
    }
    const clamped = Math.min(1, Math.max(0, ratio));
    const nextTime = clamped * audioEl.duration;
    audioEl.currentTime = nextTime;
    setMusicProgress(clamped * 100);
    setMusicTime({ current: nextTime, duration: audioEl.duration });
  }
  function pointerDown(e: PointerEvent<HTMLElement>, entry: BoardItem) {
    if (connectMode && e.button === 0) {
      e.stopPropagation();
      e.preventDefault();
      if (!connectFromId) {
        setConnectFromId(entry.id);
        setSelected(entry.id);
        setSelectedConnectionId(null);
      } else if (connectFromId === entry.id) {
        setConnectFromId(null);
      } else {
        record();
        const newConn: BoardConnection = {
          id: crypto.randomUUID(),
          from_id: connectFromId,
          to_id: entry.id,
          style: 'classic_red',
          color: '#d62839',
          width: 3,
          curve: 36,
          label: '',
        };
        update({
          ...boardRef.current,
          connections: [...(boardRef.current.connections ?? []), newConn],
        });
        setConnectFromId(null);
        setSelected(null);
        setPanel(false);
        setSelectedConnectionId(newConn.id);
        toast.success('Đã nối dây liên kết.');
      }
      return;
    }
    if (
      e.button !== 0 ||
      (e.target as HTMLElement).closest('label,input,.photo-placeholder')
    )
      return;
    setSelectedConnectionId(null);
    setSelected(entry.id);
    e.currentTarget.focus();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: entry.id,
      pointer: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      item: { ...entry },
      children:
        entry.type === 'string'
          ? boardRef.current.items
              .filter((it) => it.parent_string_id === entry.id)
              .map((it) => ({ ...it }))
          : [],
      resize: !!(e.target as HTMLElement).closest('.resize'),
      started: false,
    };
    e.preventDefault();
  }
  function pointerMove(e: PointerEvent<HTMLElement>) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    const dx = (e.clientX - d.startX) / zoom,
      dy = (e.clientY - d.startY) / zoom;
    if (!d.started && Math.hypot(dx, dy) < 3) return;
    if (!d.started) {
      record();
      d.started = true;
    }
    const i = d.item,
      a = (i.rot * Math.PI) / 180;
    const isString = i.type === 'string';
    if (d.resize) {
      const change = {
        w: Math.round(
          clamp(
            i.w + dx * Math.cos(a) + dy * Math.sin(a),
            145,
            Math.min(isString ? 1080 : 600, BOARD_MAX_W - i.x),
          ),
        ),
        h: Math.round(
          clamp(
            i.h - dx * Math.sin(a) + dy * Math.cos(a),
            isString ? 44 : 125,
            Math.min(isString ? 220 : 650, BOARD_MAX_H - i.y),
          ),
        ),
      };
      update({
        ...boardRef.current,
        items: boardRef.current.items.map((it) =>
          it.id === d.id ? { ...it, ...change } : it,
        ),
      });
      return;
    }

    const nextX = Math.round(clamp(i.x + dx, 0, BOARD_MAX_W - i.w));
    const nextY = Math.round(clamp(i.y + dy, 32, BOARD_MAX_H - i.h));
    const appliedDx = nextX - i.x;
    const appliedDy = nextY - i.y;
    const childMap = new Map(d.children.map((c) => [c.id, c]));

    update({
      ...boardRef.current,
      items: boardRef.current.items.map((it) => {
        if (it.id === d.id) return { ...it, x: nextX, y: nextY };
        const origChild = childMap.get(it.id);
        if (origChild) {
          return {
            ...it,
            x: Math.round(clamp(origChild.x + appliedDx, 0, BOARD_MAX_W - it.w)),
            y: Math.round(clamp(origChild.y + appliedDy, 32, BOARD_MAX_H - it.h)),
          };
        }
        return it;
      }),
    });
  }

  function finishPointer() {
    const d = drag.current;
    if (!d) return;
    if (
      d.started &&
      !d.resize &&
      window.matchMedia('(max-width:1000px)').matches
    ) {
      setPanel(true);
    }
    if (d.started && !d.resize && d.item.type !== 'string') {
      const currentItems = boardRef.current.items;
      const moved = currentItems.find((it) => it.id === d.id);
      if (moved) {
        const cx = moved.x + moved.w / 2;
        const strings = currentItems.filter((it) => it.type === 'string');
        let matched: { str: BoardItem; lineY: number } | null = null;
        for (const str of strings) {
          if (cx >= str.x && cx <= str.x + str.w) {
            const lineY = getStringYAt(str, cx);
            if (Math.abs(moved.y - (lineY - 6)) <= 34) {
              matched = { str, lineY };
              break;
            }
          }
        }
        if (matched) {
          const snappedY = Math.round(
            clamp(matched.lineY - 6, 32, BOARD_MAX_H - moved.h),
          );
          const nextAttachment =
            moved.attachment === 'none' || moved.attachment === 'tape'
              ? ('woodclip' as const)
              : moved.attachment;
          update({
            ...boardRef.current,
            items: currentItems.map((it) =>
              it.id === moved.id
                ? {
                    ...it,
                    y: snappedY,
                    parent_string_id: matched.str.id,
                    attachment: nextAttachment,
                  }
                : it,
            ),
          });
        } else if (moved.parent_string_id) {
          update({
            ...boardRef.current,
            items: currentItems.map((it) =>
              it.id === moved.id ? { ...it, parent_string_id: null } : it,
            ),
          });
        }
      }
    }
    if (!d.started && !d.resize && d.item.type === 'calendar' && !connectMode) {
      const currentYmd =
        d.item.event_date || new Date().toISOString().slice(0, 10);
      const [yy, mm, dd] = currentYmd.split('-').map(Number);
      const nextYmd = new Date(
        Date.UTC(yy, (mm || 1) - 1, (dd || 1) + 1),
      )
        .toISOString()
        .slice(0, 10);
      setTearingCalendar({ id: d.item.id, prevDate: currentYmd });
      window.setTimeout(() => {
        setTearingCalendar((curState) =>
          curState?.id === d.item.id ? null : curState,
        );
      }, 430);
      record();
      update({
        ...boardRef.current,
        items: boardRef.current.items.map((it) =>
          it.id === d.item.id ? { ...it, event_date: nextYmd } : it,
        ),
      });
    } else if (!d.started && !d.resize && d.item.type === 'music' && !connectMode) {
      const latest = boardRef.current.items.find((it) => it.id === d.item.id);
      if (latest) toggleMusicPlayback(latest);
    } else if (!d.started && window.matchMedia('(max-width:1000px)').matches) {
      setPanel(true);
    }
    drag.current = null;
  }
  async function exportBoard() {
    setExporting(true);
    try {
      const copy = structuredClone(boardRef.current);
      for (const item of copy.items) {
        if (item.type === 'photo' && item.image) {
          const response = await fetch(item.image, { credentials: 'omit' });
          if (!response.ok)
            throw new Error('Không tải được ảnh để sao lưu. Vui lòng thử lại.');
          item.image = await loadPhoto(
            new File([await response.blob()], 'polaroid.jpg', {
              type: response.headers.get('content-type') || 'image/jpeg',
            }),
          );
          item.image_id = null;
        }
      }
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(copy, null, 2)], { type: 'application/json' }),
      );
      const a = document.createElement('a');
      a.href = url;
      a.download = `so-gia-su-pinboard-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Không thể tạo bản sao.'));
    } finally {
      setExporting(false);
    }
  }
  function adjustGoal(entryId: string, delta: number) {
    record();
    update({
      ...boardRef.current,
      items: boardRef.current.items.map((i) =>
        i.id === entryId
          ? {
              ...i,
              goal_current: Math.max(0, (i.goal_current ?? 0) + delta),
            }
          : i,
      ),
    });
  }

  function toggleHabitDay(entryId: string, dayIdx: number) {
    record();
    update({
      ...boardRef.current,
      items: boardRef.current.items.map((i) => {
        if (i.id !== entryId) return i;
        const nextDays = HABIT_DAYS.map((_, k) =>
          k === dayIdx ? !i.habit_days?.[k] : Boolean(i.habit_days?.[k]),
        );
        return { ...i, habit_days: nextDays };
      }),
    });
  }

  function toBoardPoint(e: PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: clamp(
        Math.round(
          ((e.clientX - rect.left) / Math.max(1, rect.width)) *
            boardWidth *
            10,
        ) / 10,
        0,
        BOARD_MAX_W,
      ),
      y: clamp(
        Math.round(
          ((e.clientY - rect.top) / Math.max(1, rect.height)) *
            boardHeight *
            10,
        ) / 10,
        0,
        BOARD_MAX_H,
      ),
    };
  }

  function eraseAt(pt: { x: number; y: number }) {
    const current = boardRef.current.strokes ?? [];
    const next = current.filter((s) => !hitTestStroke(s, pt));
    if (next.length !== current.length) {
      if (drawingRef.current && !drawingRef.current.recordedErase) {
        record();
        drawingRef.current.recordedErase = true;
      }
      update({ ...boardRef.current, strokes: next });
    }
  }

  function drawPointerDown(e: PointerEvent<SVGSVGElement>) {
    if (drawTool === 'select' || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toBoardPoint(e);
    if (drawTool === 'eraser') {
      drawingRef.current = {
        pointer: e.pointerId,
        stroke: null,
        erasing: true,
        recordedErase: false,
      };
      eraseAt(pt);
      return;
    }
    const stroke: BoardStroke = {
      id: crypto.randomUUID(),
      tool: drawTool,
      color: drawColor,
      width: drawTool === 'highlighter' ? 18 : 3.5,
      points: [pt],
    };
    drawingRef.current = {
      pointer: e.pointerId,
      stroke,
      erasing: false,
      recordedErase: false,
    };
    setDraftStroke(stroke);
  }

  function drawPointerMove(e: PointerEvent<SVGSVGElement>) {
    const d = drawingRef.current;
    if (!d || d.pointer !== e.pointerId) return;
    const pt = toBoardPoint(e);
    if (d.erasing) {
      eraseAt(pt);
      return;
    }
    if (!d.stroke) return;
    const pts = d.stroke.points;
    if (d.stroke.tool === 'pen' || d.stroke.tool === 'highlighter') {
      const last = pts[pts.length - 1];
      if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 3) return;
      if (pts.length >= 500) return;
      const updated = { ...d.stroke, points: [...pts, pt] };
      d.stroke = updated;
      setDraftStroke(updated);
    } else {
      const updated = { ...d.stroke, points: [pts[0], pt] };
      d.stroke = updated;
      setDraftStroke(updated);
    }
  }

  function drawPointerUp(e: PointerEvent<SVGSVGElement>) {
    const d = drawingRef.current;
    if (!d || d.pointer !== e.pointerId) return;
    drawingRef.current = null;
    if (d.stroke) {
      const pts = d.stroke.points;
      const valid =
        pts.length >= 2 &&
        (d.stroke.tool === 'pen' ||
          d.stroke.tool === 'highlighter' ||
          Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) >= 6);
      if (valid) {
        record();
        const existing = boardRef.current.strokes ?? [];
        if (existing.length < 300) {
          update({
            ...boardRef.current,
            strokes: [...existing, d.stroke],
          });
        }
      }
      setDraftStroke(null);
    }
  }

  function clearAllStrokes() {
    if (!(boardRef.current.strokes?.length ?? 0)) return;
    record();
    update({ ...boardRef.current, strokes: [] });
  }

  async function handleManualSave() {
    const ok = await save(true);
    if (ok) {
      toast.success('Đã lưu bản mới nhất của bảng.');
    }
  }

  return (
    <div
      className="pinboard"
      onKeyDown={(e) => {
        if (
          (e.target as HTMLElement).closest(
            'input,textarea,select,[contenteditable=true]',
          )
        )
          return;
        if (
          (e.ctrlKey || e.metaKey) &&
          e.key.toLowerCase() === 's'
        ) {
          e.preventDefault();
          void handleManualSave();
          return;
        }
        if (
          (e.ctrlKey || e.metaKey) &&
          ['z', 'y'].includes(e.key.toLowerCase())
        ) {
          e.preventDefault();
          history(e.key.toLowerCase() === 'z' && !e.shiftKey);
          return;
        }
        if (e.key === 'Delete' && selected) {
          e.preventDefault();
          action('delete');
        }
        if (e.key === 'Escape') {
          setSelected(null);
          setPanel(false);
          setArtMenuOpen(false);
          setSmartMenuOpen(false);
        }
      }}
    >
      <PageHeader
        title="Góc ghi chú"
        eyebrow="GÓC NHỎ CỦA RIÊNG BẠN"
        description="Ghim những điều cần nhớ, những tấm ảnh yêu thích và chút cảm hứng mỗi ngày."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              loading={saveStatus === 'Đang lưu…'}
              onClick={() => void handleManualSave()}
            >
              <Save />
              Lưu bảng
            </Button>
            <Button
              variant="secondary"
              loading={exporting}
              onClick={() => void exportBoard()}
            >
              <Download />
              Sao lưu bảng
            </Button>
          </div>
        }
      />
      {saveError && (
        <div
          role="alert"
          className="mb-3 flex flex-wrap items-center gap-3 text-sm text-destructive"
        >
          <span>{saveError}</span>
          {hasConflict ? (
            <Button
              variant="secondary"
              onClick={() => window.location.reload()}
            >
              Tải bản mới
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => void save()}>
              Thử lưu lại
            </Button>
          )}
        </div>
      )}
      <section className="board-shell" aria-label="Bảng ghi chú">
        <div className="toolbar">
          <button className="btn primary" onClick={() => add('note')}>
            <Plus />
            Giấy note
          </button>
          <button className="btn" onClick={() => add('list')}>
            <Check />
            Checklist
          </button>
          <button className="btn" onClick={() => add('event')}>
            <CalendarDays />
            Sự kiện
          </button>
          <button className="btn" onClick={() => add('goal')}>
            <Target />
            Mục tiêu
          </button>
          <button className="btn" onClick={() => add('quote')}>
            <Quote />
            Cảm hứng
          </button>
          <button className="btn" onClick={() => add('habit')}>
            <CalendarCheck2 />
            Thói quen
          </button>
          <button className="btn" onClick={() => add('string')}>
            <Spline />
            Dây treo
          </button>
          <button
            type="button"
            className={`btn ${connectMode ? 'active' : ''}`}
            onClick={() => {
              setConnectMode((v) => !v);
              setConnectFromId(null);
              setDrawTool('select');
              setDrawOpen(false);
            }}
          >
            <Link2 />
            Nối dây
          </button>
          <button
            className="btn"
            onClick={() => {
              add('photo', {
                image: '',
                image_id: null,
                caption: 'Khoảnh khắc của mình',
                attachment: 'bow',
              });
            }}
          >
            <ImagePlus />
            Ảnh Polaroid
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => add('envelope')}
          >
            <Mail />
            Phong bì
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => add('calendar')}
          >
            <Calendar />
            Lịch xé
          </button>
          <div className="relative">
            <button
              type="button"
              className="btn"
              aria-expanded={artMenuOpen}
              onClick={() => {
                setArtMenuOpen((v) => !v);
                setBotanicalMenuOpen(false);
                setSmartMenuOpen(false);
              }}
            >
              <Sparkles />
              State Art
            </button>
            {artMenuOpen && (
              <div className="absolute top-full left-0 z-40 mt-2 max-h-80 w-72 overflow-y-auto rounded-lg border-2 border-border bg-card p-2.5 shadow-paper-ink">
                <p className="mb-2 text-xs font-extrabold">
                  Chọn State Art để ghim
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.entries(stateArts) as [StateArtId, string][]).map(
                    ([kind, label]) => (
                      <button
                        type="button"
                        key={kind}
                        className="flex flex-col items-center gap-1 rounded-md border border-[#ded4e4] bg-white p-1.5 text-[11px] font-bold hover:border-border hover:bg-primary/30"
                        onClick={() => {
                          add('art', { art: kind });
                          setArtMenuOpen(false);
                        }}
                      >
                        <StateArt kind={kind} className="h-12 w-full" />
                        <span>{label}</span>
                      </button>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="relative">
            <button
              type="button"
              className="btn"
              aria-expanded={botanicalMenuOpen}
              onClick={() => {
                setBotanicalMenuOpen((v) => !v);
                setArtMenuOpen(false);
                setStampMenuOpen(false);
                setSmartMenuOpen(false);
              }}
            >
              <Flower2 />
              Hoa khô
            </button>
            {botanicalMenuOpen && (
              <div className="absolute top-full left-0 z-40 mt-2 max-h-80 w-72 overflow-y-auto rounded-lg border-2 border-border bg-card p-2.5 shadow-paper-ink">
                <p className="mb-2 text-xs font-extrabold">
                  Chọn hoa ép & lá cây (20 loại)
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.entries(botanicals) as [BotanicalId, string][]).map(
                    ([kind, label]) => (
                      <button
                        type="button"
                        key={kind}
                        className="flex flex-col items-center gap-1 rounded-md border border-[#ded4e4] bg-white p-1.5 text-[11px] font-bold hover:border-border hover:bg-pink/20"
                        onClick={() => {
                          add('botanical', { botanical_kind: kind });
                          setBotanicalMenuOpen(false);
                        }}
                      >
                        <BotanicalSvg kind={kind} className="h-12 w-full" />
                        <span>{label}</span>
                      </button>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="relative">
            <button
              type="button"
              className="btn"
              aria-expanded={musicMenuOpen}
              onClick={() => {
                setMusicMenuOpen((v) => !v);
                setStampMenuOpen(false);
                setArtMenuOpen(false);
                setBotanicalMenuOpen(false);
                setSmartMenuOpen(false);
              }}
            >
              <Music />
              Phát nhạc
            </button>
            {musicMenuOpen && (
              <div className="absolute top-full left-0 z-40 mt-2 w-72 rounded-lg border-2 border-border bg-card p-2.5 shadow-paper-ink">
                <p className="mb-2 text-xs font-extrabold">
                  Chọn loại phát nhạc
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.entries(musicStyles) as [MusicStyleId, string][]).map(
                    ([styleId, label]) => (
                      <button
                        type="button"
                        key={styleId}
                        className="flex flex-col items-center gap-1 rounded-md border border-[#ded4e4] bg-white p-1.5 text-[11px] font-bold hover:border-border hover:bg-pink/20"
                        onClick={() => {
                          add('music', {
                            music_style: styleId,
                            color: styleId === 'radio' ? '#a5d6a7' : '#f3d1e4',
                          });
                          setMusicMenuOpen(false);
                        }}
                      >
                        <MusicDeviceSvg
                          styleId={styleId}
                          color={styleId === 'radio' ? '#a5d6a7' : '#f3d1e4'}
                          className="h-12 w-full"
                        />
                        <span>{label}</span>
                      </button>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="relative">
            <button
              type="button"
              className="btn"
              aria-expanded={stampMenuOpen}
              onClick={() => {
                setStampMenuOpen((v) => !v);
                setMusicMenuOpen(false);
                setArtMenuOpen(false);
                setBotanicalMenuOpen(false);
                setSmartMenuOpen(false);
              }}
            >
              <Stamp />
              Tem thư
            </button>
            {stampMenuOpen && (
              <div className="absolute top-full left-0 z-40 mt-2 max-h-80 w-80 overflow-y-auto rounded-lg border-2 border-border bg-card p-2.5 shadow-paper-ink">
                <p className="mb-2 text-xs font-extrabold">
                  Chọn tem bưu điện (30 loại)
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(Object.entries(stamps) as [StampId, string][]).map(
                    ([kind, label]) => (
                      <button
                        type="button"
                        key={kind}
                        className="flex flex-col items-center gap-1 rounded-md border border-[#ded4e4] bg-white p-1.5 text-[10px] font-bold hover:border-border hover:bg-primary/25"
                        onClick={() => {
                          add('stamp', { stamp_kind: kind });
                          setStampMenuOpen(false);
                        }}
                      >
                        <StampSvg kind={kind} className="h-12 w-full" />
                        <span className="line-clamp-1">{label}</span>
                      </button>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="relative">
            <button
              type="button"
              className="btn"
              aria-expanded={botanicalMenuOpen}
              onClick={() => {
                setBotanicalMenuOpen((v) => !v);
                setMusicMenuOpen(false);
                setStampMenuOpen(false);
                setArtMenuOpen(false);
                setSmartMenuOpen(false);
              }}
            >
              <Flower2 />
              Hoa khô
            </button>
            {botanicalMenuOpen && (
              <div className="absolute top-full left-0 z-40 mt-2 max-h-80 w-72 overflow-y-auto rounded-lg border-2 border-border bg-card p-2.5 shadow-paper-ink">
                <p className="mb-2 text-xs font-extrabold">
                  Chọn hoa ép & lá cây (20 loại)
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.entries(botanicals) as [BotanicalId, string][]).map(
                    ([kind, label]) => (
                      <button
                        type="button"
                        key={kind}
                        className="flex flex-col items-center gap-1 rounded-md border border-[#ded4e4] bg-white p-1.5 text-[11px] font-bold hover:border-border hover:bg-pink/20"
                        onClick={() => {
                          add('botanical', { botanical_kind: kind });
                          setBotanicalMenuOpen(false);
                        }}
                      >
                        <BotanicalSvg kind={kind} className="h-12 w-full" />
                        <span>{label}</span>
                      </button>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
          {isTutor && (
            <div className="relative">
              <button
                type="button"
                className="btn"
                aria-expanded={smartMenuOpen}
                onClick={() => {
                  setSmartMenuOpen((v) => !v);
                  setArtMenuOpen(false);
                }}
              >
                <BellRing />
                Thông minh
              </button>
              {smartMenuOpen && (
                <div className="absolute top-full left-0 z-40 mt-2 w-60 rounded-lg border-2 border-border bg-card p-2 shadow-paper-ink">
                  <p className="mb-1.5 px-1 text-xs font-extrabold">
                    Ghi chú liên kết nghiệp vụ
                  </p>
                  <div className="flex flex-col gap-1">
                    {(
                      [
                        ['reminder', 'Nhắc việc / Lặp lại', Bell],
                        ['student_note', 'Ghi chú học sinh', UserRound],
                        ['session_pin', 'Ghim buổi học', CalendarDays],
                        ['debt_pin', 'Ghim công nợ', Wallet],
                        ['task_pin', 'Ghim công việc', ListTodo],
                      ] as const
                    ).map(([smartType, label, ItemIcon]) => (
                      <button
                        key={smartType}
                        type="button"
                        className="flex items-center gap-2 rounded px-2 py-1.5 text-left text-xs font-bold hover:bg-primary/35"
                        onClick={() => {
                          add(smartType);
                          setSmartMenuOpen(false);
                        }}
                      >
                        <ItemIcon
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            className={`btn ${drawOpen ? 'primary' : ''}`}
            aria-pressed={drawOpen}
            onClick={() => {
              const next = !drawOpen;
              setDrawOpen(next);
              setDrawTool(next ? 'pen' : 'select');
            }}
          >
            <Pencil />
            Vẽ tay
          </button>
          <button
            className="btn"
            disabled={!historyAvailability.undo}
            aria-label="Hoàn tác"
            onClick={() => history(true)}
          >
            <Undo2 />
          </button>
          <button
            className="btn"
            disabled={!historyAvailability.redo}
            aria-label="Làm lại"
            onClick={() => history(false)}
          >
            <Redo2 />
          </button>
          <span className="spacer" />
          <SelectDropdown
            value={board.bg}
            className="w-[210px]"
            onChange={(val) => {
              record();
              update({
                ...boardRef.current,
                bg: val as Board['bg'],
              });
            }}
            options={Object.entries(backgrounds).map(([v, l]) => ({
              value: v,
              label: l,
            }))}
          />
          <button
            className="btn"
            aria-label="Bật/tắt tùy chỉnh"
            aria-expanded={panel}
            onClick={() => setPanel(!panel)}
          >
            <SlidersHorizontal />
          </button>
          <button
            className="btn"
            aria-label="Khôi phục bản sao"
            onClick={() => importInput.current?.click()}
          >
            <Upload />
          </button>
        </div>
        {drawOpen && (
          <div className="draw-bar" role="toolbar" aria-label="Công cụ vẽ tay">
            <button
              type="button"
              className={`btn ${drawTool === 'select' ? 'primary' : ''}`}
              onClick={() => setDrawTool('select')}
            >
              <MousePointer />
              Chọn thẻ
            </button>
            <button
              type="button"
              className={`btn ${drawTool === 'pen' ? 'primary' : ''}`}
              onClick={() => setDrawTool('pen')}
            >
              <Pencil />
              Bút
            </button>
            <button
              type="button"
              className={`btn ${drawTool === 'highlighter' ? 'primary' : ''}`}
              onClick={() => setDrawTool('highlighter')}
            >
              <Highlighter />
              Highlight
            </button>
            <button
              type="button"
              className={`btn ${drawTool === 'arrow' ? 'primary' : ''}`}
              onClick={() => setDrawTool('arrow')}
            >
              <ArrowUpRight />
              Mũi tên
            </button>
            <button
              type="button"
              className={`btn ${drawTool === 'rect' ? 'primary' : ''}`}
              onClick={() => setDrawTool('rect')}
            >
              <Square />
              Khung vuông
            </button>
            <button
              type="button"
              className={`btn ${drawTool === 'circle' ? 'primary' : ''}`}
              onClick={() => setDrawTool('circle')}
            >
              <Circle />
              Khoanh tròn
            </button>
            <button
              type="button"
              className={`btn ${drawTool === 'eraser' ? 'primary' : ''}`}
              onClick={() => setDrawTool('eraser')}
            >
              <Eraser />
              Tẩy
            </button>
            <span className="sep" />
            <div className="flex flex-wrap items-center gap-1.5">
              {strokeColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Màu vẽ ${c}`}
                  className={`draw-color ${drawColor === c ? 'active' : ''}`}
                  style={{ background: c }}
                  onClick={() => setDrawColor(c)}
                />
              ))}
              <label
                title="Chọn màu tùy ý"
                className="relative inline-flex cursor-pointer items-center"
              >
                <span className="sr-only">Chọn màu tùy ý</span>
                <input
                  type="color"
                  aria-label="Chọn màu vẽ tùy ý"
                  value={drawColor}
                  onChange={(e) => setDrawColor(e.target.value)}
                  className="h-6 w-6 cursor-pointer rounded-full border-2 border-border bg-transparent p-0"
                />
              </label>
            </div>
            {(board.strokes?.length ?? 0) > 0 && (
              <button
                type="button"
                className="btn ml-auto"
                onClick={clearAllStrokes}
              >
                <Trash2 />
                Xóa nét vẽ
              </button>
            )}
          </div>
        )}
        <div className={`workspace ${panel || selectedConnection ? '' : 'hide-panel'}`}>
          <div
            ref={viewport}
            className="viewport"
            onDragOver={(e) => {
              if (e.dataTransfer.types.includes('Files')) e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              const file = Array.from(e.dataTransfer.files).find((f) =>
                f.type.startsWith('image/'),
              );
              const el = e.currentTarget.querySelector('.board');
              if (file && el) {
                const b = el.getBoundingClientRect();
                void photo(file, null, {
                  x: clamp((e.clientX - b.left) / zoom - 50, 0, 882),
                  y: clamp((e.clientY - b.top) / zoom - 50, 32, 524),
                });
              }
            }}
          >
            <div
              className="stage"
              data-bg={board.bg}
              style={
                {
                  width: boardWidth * zoom,
                  height: boardHeight * zoom,
                  '--pb-zoom': zoom,
                } as React.CSSProperties
              }
            >
              <div
                className="board"
                data-bg={board.bg}
                style={{
                  width: boardWidth,
                  height: boardHeight,
                  transform: `scale(${zoom})`,
                }}
                onPointerDown={(e) => {
                  if (!(e.target as HTMLElement).closest('.item')) {
                    setSelected(null);
                    setSelectedConnectionId(null);
                    if (connectMode) {
                      if (connectFromId) {
                        setConnectFromId(null);
                      } else {
                        setConnectMode(false);
                      }
                    }
                  }
                }}
              >
                <div className="board-caption">
                  {snapshot.title || 'Góc của mình'}
                </div>
                <div className="board-hint">
                  {connectMode ? (
                    <span className="inline-flex items-center gap-2">
                      <span>
                        {connectFromId
                          ? 'Bấm vào ghi chú/ảnh thứ hai để nối'
                          : 'Bấm vào ghi chú/ảnh thứ nhất'}
                      </span>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => {
                          setConnectMode(false);
                          setConnectFromId(null);
                        }}
                        className="pointer-events-auto rounded border border-border bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#b81d38] hover:bg-[#ffe5ea]"
                      >
                        Hủy nối dây
                      </button>
                    </span>
                  ) : (
                    'Kéo thả để sắp xếp ✧'
                  )}
                </div>
                {board.items.map((entry) => (
                  <article
                    key={entry.id}
                    tabIndex={0}
                    role="group"
                    aria-label={
                      entry.type === 'photo'
                        ? `Ảnh ${entry.caption}`
                        : entry.title || 'Giấy ghi chú'
                    }
                    data-item-id={entry.id}
                    className={`item ${entry.type} ${selected === entry.id ? 'selected' : ''} ${
                      connectFromId === entry.id
                        ? 'ring-4 ring-[#d62839] ring-offset-2'
                        : ''
                    }`}
                    style={
                      {
                        left: entry.x,
                        top: entry.y,
                        width: entry.w,
                        height: entry.h,
                        '--rot': `${entry.rot}deg`,
                        '--paper': entry.color,
                        '--att': entry.attColor,
                      } as CSSProperties
                    }
                    onFocus={() => setSelected(entry.id)}
                    onPointerDown={(e) => pointerDown(e, entry)}
                    onPointerMove={pointerMove}
                    onPointerUp={finishPointer}
                    onPointerCancel={finishPointer}
                    onLostPointerCapture={finishPointer}
                    onDoubleClick={() => {
                      setSelected(entry.id);
                      if (entry.type === 'envelope') {
                        patch({ letter_sealed: false });
                        setOpenedEnvelope({ id: entry.id, edit: false });
                      } else {
                        setPanel(true);
                      }
                    }}
                    onKeyDown={(e) => {
                      if ((e.target as HTMLElement).closest('input,button'))
                        return;
                      if (e.key === 'Enter') {
                        setSelected(entry.id);
                        setPanel(true);
                      }
                      const step = e.shiftKey ? 20 : 5;
                      const delta: Record<string, [number, number]> = {
                        ArrowLeft: [-step, 0],
                        ArrowRight: [step, 0],
                        ArrowUp: [0, -step],
                        ArrowDown: [0, step],
                      };
                      if (delta[e.key]) {
                        e.preventDefault();
                        record();
                        update({
                          ...boardRef.current,
                          items: boardRef.current.items.map((i) =>
                            i.id === entry.id
                              ? {
                                  ...i,
                                  x: clamp(
                                    i.x + delta[e.key][0],
                                    0,
                                    BOARD_MAX_W - i.w,
                                  ),
                                  y: clamp(
                                    i.y + delta[e.key][1],
                                    32,
                                    BOARD_MAX_H - i.h,
                                  ),
                                }
                              : i,
                          ),
                        });
                      }
                    }}
                  >
                    <div
                      className={`paper ${entry.paper}`}
                      data-frame={
                        entry.type === 'photo'
                          ? (entry.photo_frame ?? 'classic')
                          : undefined
                      }
                    >
                      <PinboardItemContent
                        entry={entry}
                        context={context}
                        uploadingPhotoId={uploadingPhotoId}
                        playingMusicId={playingMusicId}
                        activeMusicId={activeMusicId}
                        musicProgress={musicProgress}
                        musicTime={musicTime}
                        tearingPrevDate={
                          tearingCalendar?.id === entry.id
                            ? tearingCalendar.prevDate
                            : null
                        }
                        onAdjustGoal={adjustGoal}
                        onToggleHabitDay={toggleHabitDay}
                        onToggleCheck={(id, checkIdx) => {
                          record();
                          update({
                            ...boardRef.current,
                            items: boardRef.current.items.map((i) =>
                              i.id === id
                                ? {
                                    ...i,
                                    checks: i.checks.map((check, k) =>
                                      k === checkIdx
                                        ? { ...check, done: !check.done }
                                        : check,
                                    ),
                                  }
                                : i,
                            ),
                          });
                        }}
                        onStepCalendarDay={(id, delta) => {
                          const targetCal = boardRef.current.items.find(
                            (it) => it.id === id,
                          );
                          if (!targetCal) return;
                          const curYmd =
                            targetCal.event_date ||
                            new Date().toISOString().slice(0, 10);
                          if (delta > 0) {
                            setTearingCalendar({ id, prevDate: curYmd });
                            window.setTimeout(() => {
                              setTearingCalendar((curState) =>
                                curState?.id === id ? null : curState,
                              );
                            }, 430);
                          }
                          record();
                          update({
                            ...boardRef.current,
                            items: boardRef.current.items.map((it) =>
                              it.id === id
                                ? {
                                    ...it,
                                    event_date: shiftCalendarYmd(curYmd, delta),
                                  }
                                : it,
                            ),
                          });
                        }}
                        onOpenEnvelope={(id) => {
                          setSelected(id);
                          update({
                            ...boardRef.current,
                            items: boardRef.current.items.map((it) =>
                              it.id === id
                                ? { ...it, letter_sealed: false }
                                : it,
                            ),
                          });
                          setOpenedEnvelope({ id, edit: false });
                        }}
                        onSeekMusic={seekMusic}
                        onPickPhoto={(id) => {
                          setSelected(id);
                          replaceId.current = id;
                          photoInput.current?.click();
                        }}
                      />
                    </div>
                    {entry.type !== 'botanical' && (
                      <Decoration
                        type={entry.attachment}
                        color={entry.attColor}
                      />
                    )}
                    <button
                      type="button"
                      className="resize"
                      aria-label="Thay đổi kích thước"
                    />
                  </article>
                ))}
                <PinboardConnectionsLayer
                  width={boardWidth}
                  height={boardHeight}
                  items={board.items}
                  connections={board.connections ?? []}
                  selectedId={selectedConnectionId}
                  onSelect={(id) => {
                    setSelected(null);
                    setPanel(false);
                    setSelectedConnectionId(id);
                  }}
                  onDelete={(id) => {
                    record();
                    update({
                      ...boardRef.current,
                      connections: (boardRef.current.connections ?? []).filter(
                        (c) => c.id !== id,
                      ),
                    });
                    if (selectedConnectionId === id) {
                      setSelectedConnectionId(null);
                    }
                    toast.success('Đã xóa dây liên kết.');
                  }}
                />
                <svg
                  viewBox={`0 0 ${boardWidth} ${boardHeight}`}
                  className={`board-draw-layer ${drawTool !== 'select' ? 'active' : ''} ${drawTool === 'eraser' ? 'eraser' : ''}`}
                  onPointerDown={drawPointerDown}
                  onPointerMove={drawPointerMove}
                  onPointerUp={drawPointerUp}
                  onPointerCancel={drawPointerUp}
                >
                  {(board.strokes ?? []).map((s) => renderStrokeElement(s))}
                  {draftStroke && renderStrokeElement(draftStroke)}
                </svg>
              </div>
            </div>
            {!board.items.length && !(board.strokes?.length ?? 0) && (
              <div className="absolute inset-0 grid place-items-center p-6">
                <EmptyState
                  framed={false}
                  title="Góc ghi chú đang trống"
                  description="Thêm một tờ giấy note, checklist hoặc tấm ảnh Polaroid để bắt đầu."
                  action={
                    <Button size="sm" onClick={() => add('note')}>
                      <Plus className="size-4" aria-hidden="true" />
                      Thêm giấy note
                    </Button>
                  }
                />
              </div>
            )}
          </div>
          {selectedConnection ? (
            <ConnectionInspector
              connection={selectedConnection}
              onChange={(patchConn) => {
                update({
                  ...boardRef.current,
                  connections: (boardRef.current.connections ?? []).map((c) =>
                    c.id === selectedConnection.id ? { ...c, ...patchConn } : c,
                  ),
                });
              }}
              onDelete={() => {
                record();
                update({
                  ...boardRef.current,
                  connections: (boardRef.current.connections ?? []).filter(
                    (c) => c.id !== selectedConnection.id,
                  ),
                });
                setSelectedConnectionId(null);
                toast.success('Đã xóa dây liên kết.');
              }}
              onClose={() => setSelectedConnectionId(null)}
            />
          ) : (
            panel && (
              <PinboardEditor
                item={item}
                context={context}
                patch={patch}
                action={action}
                beginEdit={record}
                close={() => setPanel(false)}
                replacePhoto={() => {
                  replaceId.current = selected;
                  photoInput.current?.click();
                }}
                openEnvelope={(edit) => {
                  if (!item) return;
                  if (!edit) {
                    patch({ letter_sealed: false });
                  }
                  setOpenedEnvelope({ id: item.id, edit });
                }}
                uploadingAudio={uploadingAudio}
                onPickAudio={() => {
                  if (!selected) return;
                  audioTargetId.current = selected;
                  audioInput.current?.click();
                }}
                onRemoveAudio={() => {
                  if (!item || item.type !== 'music') return;
                  if (
                    (playingMusicId === item.id || activeMusicId === item.id) &&
                    audioRef.current
                  ) {
                    audioRef.current.pause();
                    setPlayingMusicId(null);
                    setActiveMusicId(null);
                    setMusicProgress(0);
                    setMusicTime({ current: 0, duration: 0 });
                  }
                  const oldId = item.audio_id;
                  record();
                  patch({ audio_url: '', audio_id: null, audio_name: '' });
                  if (
                    oldId &&
                    !boardRef.current.items.some(
                      (it) => it.id !== item.id && it.audio_id === oldId,
                    )
                  ) {
                    void pinboardService.deleteImage(oldId).catch(() => undefined);
                  }
                }}
              />
            )
          )}
        </div>
        <div className="bottomline">
          <span>
            {board.items.filter((i) => i.type === 'note').length} note ·{' '}
            {board.items.filter((i) => i.type === 'list').length} checklist ·{' '}
            {board.items.filter((i) => i.type === 'photo').length} ảnh
          </span>
          <span className="zoom">
            <button
              aria-label="Thu nhỏ"
              onClick={() => setZoom((z) => clamp(z - 0.1, 0.25, 1.65))}
            >
              −
            </button>
            <b>{Math.round(zoom * 100)}%</b>
            <button
              aria-label="Phóng to"
              onClick={() => setZoom((z) => clamp(z + 0.1, 0.25, 1.65))}
            >
              +
            </button>
            <button
              aria-label="Vừa bảng"
              onClick={() =>
                setZoom(
                  clamp(
                    (viewport.current?.clientWidth ?? 1120) / 1120,
                    0.25,
                    1.65,
                  ),
                )
              }
            >
              <Maximize size={15} />
            </button>
          </span>
          <span>Nhấp đúp để sửa · Del để xóa · Ctrl/⌘ Z để hoàn tác</span>
        </div>
      </section>
      <PinboardBoardsList
        boards={boards}
        activeBoardId={snapshot.id}
        creatingBoard={creatingBoard}
        deletingBoard={deletingBoard}
        onSelectBoard={onSelectBoard}
        onCreateBoard={onCreateBoard}
        onRenameBoard={onRenameBoard}
        onDeleteBoard={onDeleteBoard}
      />
      <input
        ref={photoInput}
        hidden
        type="file"
        accept="image/*"
        disabled={uploading}
        aria-label="Chọn ảnh Polaroid"
        onChange={(e) => {
          const file = e.target.files?.[0],
            target = replaceId.current;
          replaceId.current = null;
          e.target.value = '';
          if (file) void photo(file, target);
        }}
      />
      <input
        ref={importInput}
        hidden
        type="file"
        accept=".json,application/json"
        aria-label="Chọn bản sao bảng"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          try {
            if (file.size > 30 * 1024 * 1024) throw Error();
            setRestore(parseBoard(JSON.parse(await file.text())));
          } catch {
            toast.error('Bản sao không hợp lệ hoặc vượt quá 30 MB.');
          }
        }}
      />
      <Dialog
        open={restore !== null}
        onOpenChange={(open) => {
          if (!open && !restoring) setRestore(null);
        }}
        title="Khôi phục bảng ghi chú"
        description="Bản sao sẽ thay bảng hiện tại. Bạn có thể hoàn tác sau khi khôi phục."
        footer={
          <>
            <Button
              variant="secondary"
              disabled={restoring}
              onClick={() => setRestore(null)}
            >
              Hủy
            </Button>
            <Button loading={restoring} onClick={() => void restoreBoard()}>
              Khôi phục
            </Button>
          </>
        }
      >
        Bản sao có {restore?.items.length ?? 0} tờ giấy và ảnh.
      </Dialog>
      <input
        ref={audioInput}
        type="file"
        accept="audio/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f && audioTargetId.current) {
            void handleAudioPick(f, audioTargetId.current);
          }
        }}
      />
      <audio
        ref={audioRef}
        hidden
        onLoadedMetadata={() => {
          const el = audioRef.current;
          if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return;
          setMusicTime({
            current: el.currentTime,
            duration: el.duration,
          });
        }}
        onTimeUpdate={() => {
          const el = audioRef.current;
          if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return;
          setMusicProgress((el.currentTime / el.duration) * 100);
          setMusicTime({
            current: el.currentTime,
            duration: el.duration,
          });
        }}
        onEnded={() => {
          setPlayingMusicId(null);
          setActiveMusicId(null);
          setMusicProgress(0);
          setMusicTime({ current: 0, duration: 0 });
        }}
      />
      {openedEnvelopeItem && (
        <EnvelopeLetterModal
          item={openedEnvelopeItem}
          startInEdit={openedEnvelope?.edit ?? false}
          onPatch={(changes) => {
            update({
              ...boardRef.current,
              items: boardRef.current.items.map((it) =>
                it.id === openedEnvelopeItem.id ? { ...it, ...changes } : it,
              ),
            });
          }}
          onUploadImage={async (file) => {
            const compressed = await loadPhoto(file);
            const blob = await (await fetch(compressed)).blob();
            return pinboardService.upload(
              new File([blob], 'letter-photo.jpg', { type: 'image/jpeg' }),
            );
          }}
          onRemoveImage={(imageId) => {
            if (
              !boardRef.current.items.some(
                (it) =>
                  it.id !== openedEnvelopeItem.id && it.image_id === imageId,
              )
            ) {
              void pinboardService.deleteImage(imageId).catch(() => undefined);
            }
          }}
          onClose={() => setOpenedEnvelope(null)}
        />
      )}
    </div>
  );
}
