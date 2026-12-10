'use client';
import { useEffect, useRef } from 'react';

/** 입력창·선택창·편집 가능 요소에 포커스가 있으면 단축키를 쓰지 않는다. */
export function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable) return true;
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT';
}

export interface ExamKeyHandlers {
  /** 1~9 키. index 는 0부터. */
  onDigit: (index: number) => void;
  /** Enter 키(버튼·링크에 포커스가 없을 때만). */
  onEnter: () => void;
}

/** 모의고사 풀이 화면 단축키: 1~9 = 보기 선택, Enter = 정답 확인/다음. */
export function useExamKeys(enabled: boolean, handlers: ExamKeyHandlers): void {
  const ref = useRef(handlers);
  useEffect(() => {
    ref.current = handlers;
  }, [handlers]);

  useEffect(() => {
    if (!enabled) return;
    function onKeyDown(e: KeyboardEvent) {
      // 길게 눌러 반복되는 키·IME 조합 중 키는 무시한다(Enter 반복이 해설을 건너뛰는 것 방지).
      if (e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
      if (/^[1-9]$/.test(e.key)) {
        ref.current.onDigit(Number(e.key) - 1);
        return;
      }
      if (e.key !== 'Enter') return;
      // 일반 버튼·링크에 포커스가 있으면 그 요소의 기본 동작(클릭)에 맡긴다.
      // 보기(radio/checkbox)는 마우스로 누르면 포커스가 남으므로 Enter 를 가로채 정답 확인/다음으로 보낸다(Space 는 기본 토글 유지).
      const target = e.target as HTMLElement | null;
      const isChoice = !!target?.closest('[role="radio"], [role="checkbox"]');
      if (!isChoice && target?.closest('button, a')) return;
      e.preventDefault();
      ref.current.onEnter();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}
