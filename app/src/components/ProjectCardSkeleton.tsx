// Mirror the project header, description, tags and text actions.
const Bar = ({ className }: { className: string }) => (
  <div className={`skeleton-bar ${className}`} />
);

export const ProjectCardSkeleton = () => (
  <div
    data-project-skeleton=""
    className="spotlight-card portfolio-card project-skeleton flex flex-col p-5 sm:p-6"
    aria-hidden="true"
  >
    {/* Domain + index */}
    <div className="mb-5 flex items-center justify-between">
      <Bar className="h-[16px] w-[112px]" />
      <Bar className="h-[10px] w-[16px]" />
    </div>

    {/* Title */}
    <Bar className="mb-3 h-[27px] w-[78%]" />

    {/* Description — three lines */}
    <div className="mb-5 flex h-[68px] flex-col justify-between">
      <Bar className="h-[13px] w-full" />
      <Bar className="h-[13px] w-full" />
      <Bar className="h-[13px] w-[58%]" />
    </div>

    {/* Technology chips */}
    <div className="mt-auto flex h-[21px] flex-wrap gap-2 overflow-hidden">
      <Bar className="h-[21px] w-[54px] rounded" />
      <Bar className="h-[21px] w-[68px] rounded" />
      <Bar className="h-[21px] w-[46px] rounded" />
    </div>

    {/* Links + details affordance, pinned to the bottom like the real card */}
    <div className="pt-5">
      <div className="flex items-center justify-between border-t border-white/[0.07] pt-4">
        <div className="flex items-center gap-2">
          <Bar className="h-[14px] w-[54px]" />
          <Bar className="h-[14px] w-[54px]" />
        </div>
        <Bar className="h-[42px] w-[84px] rounded-full" />
      </div>
    </div>
  </div>
);

export default ProjectCardSkeleton;
