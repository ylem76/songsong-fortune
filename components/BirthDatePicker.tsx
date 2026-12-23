'use client';

import { useId, useRef, type MouseEvent } from 'react';
import styles from './BirthDatePicker.module.css';
import { ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/outline';

const labelByUnit = { 년: '연도', 월: '월', 일: '일' };

function isBackdropClick(event: MouseEvent<HTMLDialogElement>) {
  if (event.target !== event.currentTarget) return false;
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
  return event.clientX < left || event.clientX >= right ||
    event.clientY < top || event.clientY >= bottom;
}

export default function BirthDatePicker({
  unit,
  value,
  options,
  onChange,
}: {
  unit: keyof typeof labelByUnit;
  value: number;
  options: number[];
  onChange: (value: number) => void;
}) {
  const headingId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const pressedBackdrop = useRef(false);
  const label = labelByUnit[unit];
  const decades = unit === '년'
    ? Array.from(new Set(options.map((year) => Math.floor(year / 10) * 10)))
    : [];
  const groups = decades.length
    ? decades.map((decade) => ({
      decade,
      values: options.filter((year) => year >= decade && year < decade + 10),
    }))
    : [{ decade: undefined, values: options }];

  function jumpToDecade(decade: number, moveFocus: boolean) {
    const section = list.current?.querySelector<HTMLElement>(`[data-decade="${decade}"]`);
    if (!section) return;

    if (moveFocus) section.focus({ preventScroll: true });
    list.current?.scrollTo({ top: section.offsetTop });
  }

  return (
    <>
      <button
        className={styles.trigger}
        type='button'
        aria-label={value ? `출생 ${label}, ${value}${unit}` : `출생 ${label}`}
        aria-haspopup='dialog'
        onClick={() => {
          dialog.current?.showModal();
          title.current?.focus();
          if (decades.length) jumpToDecade(Math.floor((value || options[0]) / 10) * 10, false);
        }}>
        {value ? `${value}${unit}` : label} <ChevronDownIcon aria-hidden='true' width={14} height={14} />
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby={headingId}
        onPointerDown={(event) => { pressedBackdrop.current = isBackdropClick(event); }}
        onClick={(event) => {
          if (pressedBackdrop.current && isBackdropClick(event)) event.currentTarget.close();
          pressedBackdrop.current = false;
        }}>
        <div className={styles.heading}>
          <h2 id={headingId} ref={title} tabIndex={-1}>출생 {label} 선택</h2>
          <button type='button' aria-label={`${label} 선택 닫기`} onClick={() => dialog.current?.close()}>
            <XMarkIcon aria-hidden='true' width={18} height={18} />
          </button>
        </div>
        {decades.length > 0 && (
          <nav className={styles.jumps} aria-label='연대로 이동'>
            {decades.map((decade) => (
              <button type='button' key={decade} onClick={() => jumpToDecade(decade, true)}>
                {decade}년대
              </button>
            ))}
          </nav>
        )}
        <div ref={list} className={styles.list}>
          {groups.map(({ decade, values }) => (
            <div key={decade ?? unit} data-decade={decade} tabIndex={decade === undefined ? undefined : -1}>
              {decade !== undefined && <h3>{decade}년대</h3>}
              <div className={styles.grid}>
                {values.map((option) => (
                  <button
                    key={option}
                    type='button'
                    aria-pressed={value === option}
                    onClick={() => {
                      onChange(option);
                      dialog.current?.close();
                    }}>
                    {option}{unit}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </dialog>
    </>
  );
}
