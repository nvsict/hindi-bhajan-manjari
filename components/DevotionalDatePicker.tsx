"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaTimes,
} from "react-icons/fa";

const HINDI_MONTHS = [
  "जनवरी",
  "फ़रवरी",
  "मार्च",
  "अप्रैल",
  "मई",
  "जून",
  "जुलाई",
  "अगस्त",
  "सितंबर",
  "अक्टूबर",
  "नवंबर",
  "दिसंबर",
];

const HINDI_WEEKDAYS_SHORT = ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"];

const HINDI_WEEKDAYS_FULL = [
  "रविवार",
  "सोमवार",
  "मंगलवार",
  "बुधवार",
  "गुरुवार",
  "शुक्रवार",
  "शनिवार",
];

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseISODate(iso: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function formatHindiDateDisplay(iso: string): string {
  const dt = parseISODate(iso);
  if (!dt) return "";
  return `${dt.getDate()} ${HINDI_MONTHS[dt.getMonth()]} ${dt.getFullYear()} (${HINDI_WEEKDAYS_FULL[dt.getDay()]})`;
}

interface DevotionalDatePickerProps {
  value: string;
  onChange: (dateIso: string) => void;
  blockedDates?: string[];
  isFlexible?: boolean;
  onToggleFlexible?: (flexible: boolean) => void;
  minDate?: string;
  label?: string;
  placeholder?: string;
  className?: string;
}

/**
 * Global reusable devotional calendar picker.
 * Uses a React Portal (`document.body`) at `z-[9999]` so it never gets clipped
 * or hidden behind sticky headers, cards, or images.
 */
export default function DevotionalDatePicker({
  value,
  onChange,
  blockedDates = [],
  isFlexible = false,
  onToggleFlexible,
  minDate,
  label = "संभावित तिथि",
  placeholder = "तिथि चुनें (कैलेंडर खोलें)",
  className = "",
}: DevotionalDatePickerProps) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const todayISO = useMemo(() => toISODate(today), [today]);
  const effectiveMinISO = minDate || todayISO;
  const minDateObj = useMemo(
    () => parseISODate(effectiveMinISO) || today,
    [effectiveMinISO, today],
  );

  const initialView = parseISODate(value) || today;
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [viewYear, setViewYear] = useState(initialView.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialView.getMonth());
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
    isMobile: boolean;
  }>({ top: 0, left: 0, width: 320, isMobile: false });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const parsed = parseISODate(value);
    if (parsed) {
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
  }, [value]);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current || typeof window === "undefined") return;
    const rect = triggerRef.current.getBoundingClientRect();
    const isMobile = window.innerWidth < 640;
    const popoverHeight = 360;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openAbove = spaceBelow < popoverHeight && rect.top > popoverHeight;

    setCoords({
      top: openAbove ? Math.max(12, rect.top - popoverHeight - 8) : rect.bottom + 8,
      left: Math.max(12, Math.min(rect.left, window.innerWidth - Math.max(rect.width, 320) - 12)),
      width: Math.max(rect.width, 310),
      isMobile,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleScrollOrResize = () => updatePosition();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleScrollOrResize);
    window.addEventListener("scroll", handleScrollOrResize, true);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleScrollOrResize);
      window.removeEventListener("scroll", handleScrollOrResize, true);
    };
  }, [isOpen, updatePosition]);

  const blockedSet = useMemo(() => new Set(blockedDates), [blockedDates]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{
      day: number | null;
      iso: string;
      disabled: boolean;
      isBooked: boolean;
    }> = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: null, iso: "", disabled: true, isBooked: false });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(viewYear, viewMonth, day);
      const iso = toISODate(cellDate);
      const isBooked = blockedSet.has(iso);
      cells.push({
        day,
        iso,
        isBooked,
        disabled: isBooked || cellDate.getTime() < minDateObj.getTime(),
      });
    }
    return cells;
  }, [viewYear, viewMonth, minDateObj, blockedSet]);

  const canGoPrev =
    viewYear > minDateObj.getFullYear() ||
    (viewYear === minDateObj.getFullYear() &&
      viewMonth > minDateObj.getMonth());

  const goPrevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const pickDate = (iso: string) => {
    onToggleFlexible?.(false);
    onChange(iso);
    setIsOpen(false);
  };

  const quickNextWeekend = (targetDay: 6 | 0) => {
    const d = new Date(today);
    const diff = (targetDay - d.getDay() + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
    pickDate(toISODate(d));
  };

  const displayLabel = value ? formatHindiDateDisplay(value) : "";

  const calendarCard = (
    <div
      ref={popoverRef}
      style={{
        fontFamily: "var(--font-hind), sans-serif",
        ...(coords.isMobile
          ? {}
          : {
              position: "fixed",
              top: coords.top,
              left: coords.left,
              width: coords.width,
              zIndex: 9999,
            }),
      }}
      className="rounded-2xl border border-orange-200 dark:border-[#2a1d12] bg-white dark:bg-[#110c08] shadow-2xl shadow-orange-950/25 p-4 w-full max-w-[340px]"
    >
      {/* Month/Year Bar */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={goPrevMonth}
          disabled={!canGoPrev}
          className="w-8 h-8 rounded-lg border border-orange-100 dark:border-[#2a1d12] flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-orange-50 dark:hover:bg-white/5 disabled:opacity-30 cursor-pointer"
          aria-label="पिछला माह"
        >
          <FaChevronLeft className="text-xs" />
        </button>

        <div className="text-sm font-black text-gray-900 dark:text-gray-100">
          {HINDI_MONTHS[viewMonth]} {viewYear}
        </div>

        <button
          type="button"
          onClick={goNextMonth}
          className="w-8 h-8 rounded-lg border border-orange-100 dark:border-[#2a1d12] flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-orange-50 dark:hover:bg-white/5 cursor-pointer"
          aria-label="अगला माह"
        >
          <FaChevronRight className="text-xs" />
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
        {HINDI_WEEKDAYS_SHORT.map((wd) => (
          <div key={wd} className="text-[11px] font-bold text-gray-400 py-1">
            {wd}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarCells.map((cell, idx) => {
          if (!cell.day) {
            return <div key={`empty-${idx}`} className="h-9" />;
          }
          const isSelected = value === cell.iso;
          const isToday = cell.iso === todayISO;
          return (
            <button
              key={cell.iso}
              type="button"
              disabled={cell.disabled}
              title={cell.isBooked ? "यह तिथि पहले से बुक है" : undefined}
              onClick={() => pickDate(cell.iso)}
              className={`h-10 sm:h-9 rounded-lg text-xs font-bold transition-all relative ${
                cell.isBooked
                  ? "bg-red-50 dark:bg-red-950/30 text-red-400 border border-red-100 dark:border-red-900/40 line-through cursor-not-allowed"
                  : cell.disabled
                    ? "opacity-25 cursor-not-allowed text-gray-400"
                    : isSelected
                      ? "bg-orange-600 text-white shadow-sm cursor-pointer"
                      : isToday
                        ? "border border-orange-400 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/30 cursor-pointer"
                        : "text-gray-800 dark:text-gray-200 hover:bg-orange-50 dark:hover:bg-white/5 cursor-pointer"
              }`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-3 pt-2.5 border-t border-orange-100 dark:border-[#2a1d12] flex flex-wrap items-center gap-3 text-[10.5px] text-gray-500 dark:text-gray-400">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm border border-orange-400 inline-block" /> आज
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-orange-600 inline-block" /> चयनित
        </span>
        {blockedDates.length > 0 && (
          <span className="inline-flex items-center gap-1 text-red-500">
            <span className="w-2.5 h-2.5 rounded-sm bg-red-100 border border-red-300 inline-block" /> बुक हो चुकी
          </span>
        )}
      </div>

      {/* 1-Tap Quick Dates */}
      <div className="mt-3 pt-3 border-t border-orange-100 dark:border-[#2a1d12] flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => quickNextWeekend(6)}
            className="px-2.5 py-1 rounded-lg bg-orange-50 dark:bg-white/5 border border-orange-100 dark:border-[#2a1d12] text-[11px] font-bold text-orange-700 dark:text-orange-300 hover:bg-orange-100 cursor-pointer"
          >
            आगामी शनिवार
          </button>
          <button
            type="button"
            onClick={() => quickNextWeekend(0)}
            className="px-2.5 py-1 rounded-lg bg-orange-50 dark:bg-white/5 border border-orange-100 dark:border-[#2a1d12] text-[11px] font-bold text-orange-700 dark:text-orange-300 hover:bg-orange-100 cursor-pointer"
          >
            आगामी रविवार
          </button>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="text-xs font-bold text-gray-500 hover:text-gray-800 px-2 py-1 cursor-pointer"
        >
          बंद करें
        </button>
      </div>
    </div>
  );

  return (
    <div
      style={{ fontFamily: "var(--font-hind), sans-serif" }}
      className={`relative ${className}`}
    >
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-bold text-gray-600 dark:text-gray-400">
          {label}
        </label>
        {onToggleFlexible && (
          <button
            type="button"
            onClick={() => {
              const next = !isFlexible;
              onToggleFlexible(next);
              if (next) setIsOpen(false);
            }}
            className={`h-7 px-2.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              isFlexible
                ? "bg-orange-600 text-white border-orange-600"
                : "bg-orange-50 dark:bg-white/5 text-gray-600 dark:text-gray-300 border-orange-100 dark:border-[#2a1d12] hover:border-orange-300"
            }`}
          >
            {isFlexible ? "✓ तिथि अभी तय नहीं" : "तिथि तय नहीं है?"}
          </button>
        )}
      </div>

      {!isFlexible && (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsOpen((o) => !o)}
          className={`w-full h-12 px-4 rounded-xl border text-left text-sm flex items-center justify-between transition-all cursor-pointer ${
            isOpen
              ? "border-orange-500 ring-2 ring-orange-500/20 bg-white dark:bg-[#0c0804]"
              : "border-orange-200 dark:border-[#2a1d12] bg-white dark:bg-[#0c0804] hover:border-orange-400"
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <FaCalendarAlt className="text-orange-600 shrink-0" />
            <span
              className={`truncate ${
                displayLabel
                  ? "text-gray-900 dark:text-gray-100 font-semibold"
                  : "text-gray-400"
              }`}
            >
              {displayLabel || placeholder}
            </span>
          </span>

          {value && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.stopPropagation();
                  onChange("");
                }
              }}
              className="p-1 text-gray-400 hover:text-orange-600"
              aria-label="तिथि हटाएँ"
            >
              <FaTimes className="text-xs" />
            </span>
          )}
        </button>
      )}

      {mounted &&
        isOpen &&
        createPortal(
          coords.isMobile ? (
            <div
              className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setIsOpen(false)}
            >
              <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[340px]">
                {calendarCard}
              </div>
            </div>
          ) : (
            calendarCard
          ),
          document.body,
        )}
    </div>
  );
}
