import Link from "next/link";
import { FishMark } from "@/components/layout/FishMark";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-foam">
      <FishMark className="size-8 shrink-0" />
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-wide">How to Fish</span>
        <span className="block text-[11px] uppercase tracking-[0.18em] text-sun">
          Player help
        </span>
      </span>
    </Link>
  );
}
