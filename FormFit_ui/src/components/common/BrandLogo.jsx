// Both layouts supply the accessible name on the parent home link.
export default function BrandLogo({ full = false }) {
  return (
    <span className={`ff-brand-logo block overflow-hidden max-w-full ${full ? 'w-60' : 'w-36 min-[375px]:w-[180px] sm:w-[192px] lg:max-[1152px]:w-[162px]'}`}>
      <img src="/formfit-themes.png" alt="" width="1078" height="242" />
    </span>
  );
}
