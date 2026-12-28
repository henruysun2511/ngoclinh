'use client';

import { useRef, useState } from 'react';
import type { TutorLandingConfig } from '@/constants/tutor-info.constant';

export function TutorChineseNotebook({
  notebook,
}: {
  notebook: TutorLandingConfig['notebook'];
}) {
  const words = notebook.words.length
    ? notebook.words
    : [{ hanzi: '学', pinyin: 'xué', meaning: 'học' }];
  const quizzes = notebook.quizzes.length
    ? notebook.quizzes
    : [{ hanzi: '你好', options: ['Xin chào', 'Tạm biệt'], correctIndex: 0 }];

  const [tab, setTab] = useState<0 | 1 | 2>(0);
  const [wordIdx, setWordIdx] = useState(0);

  const [quizIdx, setQuizIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  const currentWord = words[wordIdx % words.length];
  const currentQuiz = quizzes[quizIdx % quizzes.length];

  function speakChinese(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    utter.rate = 0.75;
    window.speechSynthesis.speak(utter);
  }

  function clearCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, 600, 600);
  }

  function getCanvasPos(e: React.PointerEvent<HTMLCanvasElement>): [number, number] {
    const rect = e.currentTarget.getBoundingClientRect();
    return [
      ((e.clientX - rect.left) * 600) / rect.width,
      ((e.clientY - rect.top) * 600) / rect.height,
    ];
  }

  function handleAnswer(optionIdx: number) {
    if (pickedOption !== null) return;
    setPickedOption(optionIdx);
    if (optionIdx === currentQuiz.correctIndex) {
      setScore((s) => s + 1);
    }
  }

  function handleNextQuiz() {
    setPickedOption(null);
    if (quizIdx + 1 >= quizzes.length) {
      setQuizIdx(0);
      setScore(0);
    } else {
      setQuizIdx((q) => q + 1);
    }
  }

  return (
    <div className="workbook">
      <div className="rings" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="bookbar">
        <span>{notebook.barTitle}</span>
        <span className="hand">{notebook.barHint}</span>
      </div>
      <div className="nb-tabs" role="group" aria-label="Trang sổ">
        <button
          type="button"
          aria-pressed={tab === 0}
          onClick={() => setTab(0)}
        >
          Từ mới
        </button>
        <button
          type="button"
          aria-pressed={tab === 1}
          onClick={() => setTab(1)}
        >
          Tập viết
        </button>
        <button
          type="button"
          aria-pressed={tab === 2}
          onClick={() => setTab(2)}
        >
          Đố vui
        </button>
      </div>
      <div className="nb-pages">
        {/* Tab 0: Từ mới */}
        <div className={`nb-page ${tab === 0 ? 'on' : ''}`}>
          <div className="practice-grid">
            {words.map((w, idx) => (
              <button
                key={`${w.hanzi}-${idx}`}
                type="button"
                className="tian"
                aria-pressed={idx === wordIdx % words.length}
                onClick={() => {
                  setWordIdx(idx);
                  speakChinese(w.hanzi);
                }}
              >
                <b lang="zh">{w.hanzi}</b>
              </button>
            ))}
          </div>
          <div className="nb-info" aria-live="polite">
            <strong lang="zh">{currentWord.hanzi}</strong>
            <div>
              <b>{currentWord.pinyin}</b>
              <span>{currentWord.meaning}</span>
            </div>
            <button
              type="button"
              className="nb-say"
              onClick={() => speakChinese(currentWord.hanzi)}
            >
              🔊 Nghe
            </button>
          </div>
          {notebook.sentences.map((s, idx) => (
            <button
              key={`${s.hanzi}-${idx}`}
              type="button"
              className="wordrow"
              onClick={() => speakChinese(s.hanzi)}
            >
              <strong lang="zh">{s.hanzi}</strong>
              <span>{s.sub}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Tập viết */}
        <div className={`nb-page ${tab === 1 ? 'on' : ''}`}>
          <p className="nb-tip">
            Tô theo chữ <b lang="zh">{currentWord.hanzi}</b> bằng ngón tay hoặc
            chuột.
          </p>
          <div className="nb-pad">
            <span lang="zh">{currentWord.hanzi}</span>
            <canvas
              ref={canvasRef}
              width={600}
              height={600}
              aria-label="Ô tập viết"
              onPointerDown={(e) => {
                drawingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                const ctx = e.currentTarget.getContext('2d');
                if (!ctx) return;
                ctx.lineWidth = 26;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.strokeStyle = '#2d2540';
                const [px, py] = getCanvasPos(e);
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(px, py);
                ctx.stroke();
              }}
              onPointerMove={(e) => {
                if (!drawingRef.current) return;
                const ctx = e.currentTarget.getContext('2d');
                if (!ctx) return;
                const [px, py] = getCanvasPos(e);
                ctx.lineTo(px, py);
                ctx.stroke();
              }}
              onPointerUp={() => {
                drawingRef.current = false;
              }}
              onPointerCancel={() => {
                drawingRef.current = false;
              }}
            />
          </div>
          <div className="nb-row">
            <button type="button" onClick={clearCanvas}>
              Xóa nét
            </button>
            <button
              type="button"
              onClick={() => {
                setWordIdx((i) => (i + 1) % words.length);
                clearCanvas();
              }}
            >
              Đổi chữ
            </button>
          </div>
        </div>

        {/* Tab 2: Đố vui */}
        <div className={`nb-page nb-quiz ${tab === 2 ? 'on' : ''}`}>
          <p className="nb-tip">
            Câu {(quizIdx % quizzes.length) + 1} / {quizzes.length}
          </p>
          <strong lang="zh">{currentQuiz.hanzi}</strong>
          <div className="nb-opts">
            {currentQuiz.options.map((opt, idx) => {
              let cls = '';
              if (pickedOption !== null) {
                if (idx === currentQuiz.correctIndex) cls = 'ok';
                else if (idx === pickedOption) cls = 'no';
              }
              return (
                <button
                  key={`${opt}-${idx}`}
                  type="button"
                  className={cls}
                  onClick={() => handleAnswer(idx)}
                >
                  {opt}
                </button>
              );
            })}
            {pickedOption !== null && (
              <button type="button" onClick={handleNextQuiz}>
                {quizIdx + 1 < quizzes.length ? 'Câu tiếp theo' : 'Làm lại'}
              </button>
            )}
          </div>
          <p className="nb-tip" aria-live="polite">
            {pickedOption === null
              ? 'Chọn nghĩa đúng nhé.'
              : `${
                  pickedOption === currentQuiz.correctIndex
                    ? 'Đúng rồi!'
                    : `Đáp án đúng: ${currentQuiz.options[currentQuiz.correctIndex]}`
                }${
                  quizIdx + 1 >= quizzes.length
                    ? ` Bạn đúng ${score}/${quizzes.length} câu.`
                    : ''
                }`}
          </p>
        </div>
      </div>
    </div>
  );
}
