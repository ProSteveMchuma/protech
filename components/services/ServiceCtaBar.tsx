import { whatsappHref } from "@/lib/whatsapp";

/** Phones only: the page's one main action stays in reach above the tab bar while reading. */
export function ServiceCtaBar({ href, label, whatsappText }: { href: string; label: string; whatsappText: string }) {
  return (
    <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-neutral-100 bg-white/95 px-4 py-2.5 backdrop-blur md:hidden print:hidden">
      <div className="flex gap-2">
        <a href={href} className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-[#ff0030] text-sm font-black text-white">{label}</a>
        <a href={whatsappHref(whatsappText)} target="_blank" rel="noopener noreferrer" aria-label="Ask on WhatsApp" className="grid size-12 place-items-center rounded-2xl bg-[#25d366] text-white">
          <svg className="size-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 3.5A11 11 0 0 0 2.1 17.2L1 23l6-1.6A11 11 0 0 0 20.5 3.5Zm-8.5 17a9.1 9.1 0 0 1-4.6-1.3l-.3-.2-3.6.9.9-3.5-.2-.3A9.1 9.1 0 1 1 12 20.5Z" /></svg>
        </a>
      </div>
    </div>
  );
}
