import React, { useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EmojiPicker } from '@/features/chat/components/emoji-picker';
import { EMOJI_GROUPS } from '@/features/chat/data/emojis';

function Picker({ onSelect = vi.fn() }: { onSelect?: (emoji: string) => void }) {
  const [open, setOpen] = useState(false);
  return <form onSubmit={(event) => { event.preventDefault(); }}><EmojiPicker open={open} onOpenChange={setOpen} onSelect={onSelect} /><button type="button">Bên ngoài</button></form>;
}

describe('Bảng emoji nổi', () => {
  it('mở một bubble phía trên nút chọn, có hơn 250 emoji thuộc 8 nhóm', () => {
    render(<Picker />);
    fireEvent.click(screen.getByRole('button', { name: 'Chọn emoji' }));
    expect(screen.getByRole('dialog')).toHaveClass('absolute');
    expect(screen.getByRole('dialog').className).toContain('bottom-');
    expect(screen.getByRole('textbox', { name: 'Tìm emoji' })).toHaveFocus();
    expect(EMOJI_GROUPS).toHaveLength(8);
    expect(EMOJI_GROUPS.flatMap((group) => group.items).length).toBeGreaterThan(250);
  });

  it('tìm theo tiếng Việt không dấu xuyên suốt các nhóm', () => {
    render(<Picker />);
    fireEvent.click(screen.getByRole('button', { name: 'Chọn emoji' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Tìm emoji' }), { target: { value: 'ca phe' } });
    expect(screen.getByRole('button', { name: 'Cà phê' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cười vui' })).not.toBeInTheDocument();
  });

  it('đổi nhóm, chọn emoji ghép và lưu vào mục vừa dùng', () => {
    const select = vi.fn();
    render(<Picker onSelect={select} />);
    fireEvent.click(screen.getByRole('button', { name: 'Chọn emoji' }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Nhóm emoji' })).getByRole('button', { name: 'Tình cảm' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yêu cháy bỏng' }));
    expect(select).toHaveBeenCalledWith('❤️‍🔥');
    fireEvent.click(screen.getByRole('button', { name: 'Vừa dùng' }));
    expect(screen.getByRole('button', { name: 'Yêu cháy bỏng' })).toBeInTheDocument();
  });

  it('đóng khi bấm bên ngoài hoặc Escape, trả focus về nút mở', () => {
    render(<Picker />);
    const trigger = screen.getByRole('button', { name: 'Chọn emoji' });
    fireEvent.click(trigger);
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Bên ngoài' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('không gửi tin nhắn khi nhấn Enter trong ô tìm emoji', () => {
    render(<Picker />);
    fireEvent.click(screen.getByRole('button', { name: 'Chọn emoji' }));
    expect(fireEvent.keyDown(screen.getByRole('textbox', { name: 'Tìm emoji' }), { key: 'Enter', cancelable: true })).toBe(false);
  });
});
