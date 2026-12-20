// Reserve the same illustration and content space while the API loads.
const Bar = ({ className }: { className: string }) => (
  <div className={`skeleton-bar ${className}`} />
);

export const ProjectCardSkeleton = () => (
  <div
    data-project-skeleton=""
    className="spotlight-card project-skeleton flex flex-col rounded-2xl p-6"
    aria-hidden="true"
  >
    <div className="project-cover skeleton-bar" />

    {/* Title */}
    <Bar className="mb-2 h-[27px] w-[78%]" />

    {/* Description — three lines */}
    <div className="mb-4 flex h-[68px] flex-col justify-between">
      <Bar className="h-[13px] w-full" />
      <Bar className="h-[13px] w-full" />
      <Bar className="h-[13px] w-[58%]" />
    </div>

    {/* Technology chips */}
    <div className="flex h-[21px] flex-wrap gap-2 overflow-hidden">
      <Bar className="h-[21px] w-[54px] rounded" />
      <Bar className="h-[21px] w-[68px] rounded" />
      <Bar className="h-[21px] w-[46px] rounded" />
    </div>

    {/* Links + details affordance, pinned to the bottom like the real card */}
    <div className="mt-auto pt-5">
      <div className="flex h-9 items-center justify-between border-t border-white/[0.07] pt-4">
        <div className="flex items-center gap-2">
          <Bar className="h-9 w-9 rounded-full" />
          <Bar className="h-9 w-9 rounded-full" />
        </div>
        <Bar className="h-[14px] w-[62px]" />
      </div>
    </div>
  </div>
);

export default ProjectCardSkeleton;
