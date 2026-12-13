'use client';

import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { BoardSummary } from '../services/pinboard.service';

export function PinboardBoardsList({
  boards,
  activeBoardId,
  creatingBoard,
  deletingBoard,
  onSelectBoard,
  onCreateBoard,
  onRenameBoard,
  onDeleteBoard,
}: {
  boards: BoardSummary[];
  activeBoardId: string | null | undefined;
  creatingBoard: boolean;
  deletingBoard: boolean;
  onSelectBoard: (id: string) => void;
  onCreateBoard: (title?: string) => Promise<void>;
  onRenameBoard: (id: string, title: string) => Promise<void>;
  onDeleteBoard: (id: string) => Promise<void>;
}) {
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<BoardSummary | null>(null);

  return (
    <>
      <section
        className="mt-10 rounded-xl border-2 border-border bg-card p-5 shadow-paper-ink"
        aria-label="Danh sách bảng ghi chú"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold">
              Danh sách bảng ghi chú ({boards.length})
            </h2>
            <p className="text-xs text-muted-foreground">
              Mặc định hiển thị bảng mới nhất. Bấm vào bảng để chuyển đổi hoặc
              tạo bảng mới.
            </p>
          </div>
          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const title = newBoardTitle.trim();
              void onCreateBoard(title || undefined).then(() =>
                setNewBoardTitle(''),
              );
            }}
          >
            <input
              type="text"
              maxLength={120}
              placeholder="Tên bảng mới (tùy chọn)..."
              value={newBoardTitle}
              onChange={(e) => setNewBoardTitle(e.target.value)}
              className="h-9 rounded-md border-2 border-border bg-white px-3 text-xs font-medium"
            />
            <Button type="submit" size="sm" loading={creatingBoard}>
              <Plus className="size-4" aria-hidden="true" />
              Tạo bảng mới
            </Button>
          </form>
        </div>

        {boards.length === 0 ? (
          <p className="rounded-lg border-2 border-dashed border-border/40 p-6 text-center text-xs text-muted-foreground">
            Chưa có bảng nào được lưu. Thêm ghi chú hoặc bấm &ldquo;Tạo bảng
            mới&rdquo; để bắt đầu.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {boards.map((b) => {
              const isActive = b.id === activeBoardId;
              const isRenaming = renamingId === b.id;
              return (
                <div
                  key={b.id}
                  data-bg={b.bg}
                  className={`board-list-card flex flex-col justify-between rounded-lg border-2 p-3.5 transition-all ${
                    isActive
                      ? 'border-border shadow-paper-ink ring-2 ring-primary'
                      : 'border-border/60 hover:border-border hover:shadow-paper-ink'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      className="flex min-w-0 flex-1 items-center text-left"
                      onClick={() => onSelectBoard(b.id)}
                    >
                      <div className="min-w-0 flex-1">
                        {isRenaming ? (
                          <input
                            type="text"
                            maxLength={120}
                            value={renameText}
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => setRenameText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                void onRenameBoard(
                                  b.id,
                                  renameText.trim() || b.title,
                                ).then(() => setRenamingId(null));
                              }
                              if (e.key === 'Escape') setRenamingId(null);
                            }}
                            onBlur={() => {
                              void onRenameBoard(
                                b.id,
                                renameText.trim() || b.title,
                              ).then(() => setRenamingId(null));
                            }}
                            className="w-full rounded border border-border bg-white px-2 py-0.5 text-xs font-extrabold"
                          />
                        ) : (
                          <div className="truncate text-sm font-extrabold text-foreground">
                            {b.title}
                          </div>
                        )}
                        <div className="text-[11px] text-muted-foreground">
                          {b.items_count} vật phẩm ·{' '}
                          {new Date(b.updated_at).toLocaleDateString('vi-VN', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </button>
                    {isActive && (
                      <span className="shrink-0 rounded-full border border-border bg-primary px-2 py-0.5 text-[10px] font-extrabold">
                        Đang mở
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-end gap-2 border-t border-border/20 pt-2.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="h-7 px-2.5 text-xs"
                      onClick={() => {
                        setRenamingId(b.id);
                        setRenameText(b.title);
                      }}
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                      Đổi tên
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      className="h-7 px-2.5 text-xs"
                      onClick={() => setDeleteTarget(b)}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Xóa
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deletingBoard) setDeleteTarget(null);
        }}
        title="Xóa bảng ghi chú"
        description={`Bạn có chắc muốn xóa bảng "${deleteTarget?.title ?? ''}"? Hành động này không thể hoàn tác.`}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={deletingBoard}
              onClick={() => setDeleteTarget(null)}
            >
              Hủy
            </Button>
            <Button
              variant="destructive"
              loading={deletingBoard}
              onClick={() => {
                if (!deleteTarget) return;
                void onDeleteBoard(deleteTarget.id).then(() =>
                  setDeleteTarget(null),
                );
              }}
            >
              Xóa bảng
            </Button>
          </>
        }
      >
        Toàn bộ ghi chú, ảnh và nét vẽ trong bảng này sẽ bị xóa vĩnh viễn.
      </Dialog>
    </>
  );
}
