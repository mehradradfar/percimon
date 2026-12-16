"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { X, ImagePlus } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { cx, IconButton, Button } from ".";
import { useCms } from "@/lib/data/store";

const spring = { type: "spring", stiffness: 420, damping: 40, mass: 0.9 } as const;

/** Side sheet for editing one record. Slides in from the right like an inspector. */
export function Drawer({ open, onClose, title, eyebrow, children, footer, width = 520 }: {
  open: boolean; onClose: () => void; title: ReactNode; eyebrow?: ReactNode; children: ReactNode; footer?: ReactNode; width?: number;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div className="fixed inset-0 z-40 bg-black/15" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <Dialog.Content asChild aria-describedby={undefined}>
              <motion.aside
                className="fixed top-2 right-2 bottom-2 z-50 flex max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-[18px] bg-canvas shadow-[var(--shadow-pop)] outline-none"
                style={{ width }} initial={{ x: width + 40 }} animate={{ x: 0 }} exit={{ x: width + 40 }} transition={spring}>
                <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-4">
                  <div className="min-w-0">
                    {eyebrow && <div className="eyebrow mb-1">{eyebrow}</div>}
                    <Dialog.Title className="truncate text-[20px] font-semibold tracking-[-0.02em]">{title}</Dialog.Title>
                  </div>
                  <Dialog.Close asChild><IconButton label="Close"><X className="size-4" /></IconButton></Dialog.Close>
                </div>
                <div className="scroll-thin min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-6">{children}</div>
                {footer && <div className="flex items-center justify-end gap-2 bg-surface px-5 py-3.5 shadow-[0_-1px_0_var(--color-edge)]">{footer}</div>}
              </motion.aside>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

/** Centred dialog for short tasks: confirmations, quick forms. */
export function Modal({ open, onClose, title, children, footer, width = 440 }: {
  open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; width?: number;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div className="fixed inset-0 z-40 bg-black/20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
              <Dialog.Content asChild aria-describedby={undefined}>
                <motion.div className="pointer-events-auto w-full rounded-[20px] bg-white p-6 shadow-[var(--shadow-pop)] outline-none" style={{ maxWidth: width }}
                  initial={{ opacity: 0, scale: 0.94, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={spring}>
                  <Dialog.Title className="text-[18px] font-semibold tracking-[-0.02em]">{title}</Dialog.Title>
                  <div className="mt-3">{children}</div>
                  {footer && <div className="mt-6 flex justify-end gap-2">{footer}</div>}
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

export function Confirm({ open, onClose, onConfirm, title, text, action = "Delete", danger = true }: {
  open: boolean; onClose: () => void; onConfirm: () => void; title: string; text: string; action?: string; danger?: boolean;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} width={380}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant={danger ? "danger" : "primary"} onClick={() => { onConfirm(); onClose(); }}>{action}</Button></>}>
      <p className="text-[14px] text-ink-2">{text}</p>
    </Modal>
  );
}

/** Resize to at most 1200px and keep as a JPEG data URL, so uploads stay light in the browser store. */
async function toDataUrl(file: File, max = 1200): Promise<string> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.82);
}

export function ImagePicker({ value, onChange, max = 6, aspect = "4/3" }: { value: string[]; onChange: (v: string[]) => void; max?: number; aspect?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const toast = useCms((s) => s.toast);
  const pick = async (files: FileList | null) => {
    if (!files?.length) return;
    const urls = await Promise.all([...files].slice(0, max - value.length).map((f) => toDataUrl(f)));
    onChange([...value, ...urls]);
    toast(urls.length === 1 ? "Image added" : `${urls.length} images added`);
  };
  return (
    <div className="grid grid-cols-3 gap-2">
      {value.map((src, i) => (
        <motion.div key={src.slice(-40) + i} layout className="group relative overflow-hidden rounded-[10px]" style={{ aspectRatio: aspect }}
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" className="size-full object-cover" />
          {i === 0 && <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">Cover</span>}
          <div className="absolute inset-0 flex items-start justify-end gap-1 p-1.5 opacity-0 transition group-hover:opacity-100">
            {i > 0 && <button onClick={() => onChange([src, ...value.filter((_, j) => j !== i)])} className="rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium shadow">Make cover</button>}
            <button onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove image" className="grid size-6 place-items-center rounded-full bg-white/90 shadow"><X className="size-3.5" /></button>
          </div>
        </motion.div>
      ))}
      {value.length < max && (
        <button onClick={() => ref.current?.click()}
          onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void pick(e.dataTransfer.files); }}
          className={cx("flex flex-col items-center justify-center gap-1 rounded-[10px] text-[12px] font-medium text-tint transition hover:bg-tint-wash")}
          style={{ aspectRatio: aspect, boxShadow: "inset 0 0 0 1px rgb(137 52 28 / .3)", borderRadius: 10 }}>
          <ImagePlus className="size-5" />
          Add photo
        </button>
      )}
      <input ref={ref} type="file" accept="image/*" multiple hidden onChange={(e) => { void pick(e.target.files); e.target.value = ""; }} />
    </div>
  );
}

export function Toasts() {
  const toasts = useCms((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 flex-col items-center gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 500, damping: 36 }}
            className="flex items-center gap-2 rounded-full bg-ink/92 px-4 py-2.5 text-[13px] font-medium text-white shadow-[var(--shadow-float)] backdrop-blur">
            <span className={cx("size-1.5 rounded-full", t.tone === "info" ? "bg-[#E8D3A8]" : "bg-[#6FD39A]")} />
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
