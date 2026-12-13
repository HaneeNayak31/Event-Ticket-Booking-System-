type Props = { compact?: boolean };

export default function CueBrand({ compact = false }: Props) {
  return (
    <span className="inline-flex items-center gap-2.5" aria-label="cue">
      <svg width={compact ? 28 : 32} height={compact ? 28 : 32} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M7 4h18a3 3 0 0 1 3 3v5.2a3.2 3.2 0 0 0 0 6.4V24a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-5.4a3.2 3.2 0 0 0 0-6.4V7a3 3 0 0 1 3-3Z" fill="#C6F432" />
        <path d="M12 9.5h8M12 14.5h8M12 19.5h5" stroke="#1A1128" strokeWidth="2" strokeLinecap="square" />
        <path d="M22.5 8.5v2M22.5 21.5v2" stroke="#1A1128" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="font-editorial text-[21px] leading-none tracking-[-0.04em]">cue</span>
    </span>
  );
}
