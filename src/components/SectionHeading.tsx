interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  centered?: boolean;
  accent?: string;
  as?: "h1" | "h2";
}

export default function SectionHeading({
  title,
  subtitle,
  centered = false,
  accent,
  as = "h2",
}: SectionHeadingProps) {
  const HeadingTag = as;
  const headingSize =
    as === "h1"
      ? "text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] tracking-[-0.025em]"
      : "text-2xl sm:text-3xl font-bold leading-[1.18] tracking-[-0.02em]";

  return (
    <div
      className={`flex flex-col gap-3 ${
        centered ? "items-center text-center" : "items-start text-left"
      }`}
    >
      {accent && (
        <p className="text-sm font-medium text-primary leading-snug">
          {accent}
        </p>
      )}
      <HeadingTag className={`${headingSize} text-foreground font-display`}>
        {title}
      </HeadingTag>
      {subtitle && (
        <p className="text-base text-neutral-body leading-relaxed max-w-[65ch]">
          {subtitle}
        </p>
      )}
    </div>
  );
}
