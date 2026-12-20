// Both layouts supply the accessible name on the parent home link.
export default function BrandLogo({ full = false }) {
  return (
    <picture className="block w-full">
      <source type="image/webp" srcSet="/formfit-indigo-480.webp" />
      <img
        src="/formfit-indigo.png"
        alt=""
        width="2172"
        height="724"
        className={full ? 'h-auto w-60 max-w-full' : 'h-auto w-36 min-[375px]:w-[180px] sm:w-[192px] lg:max-[1152px]:w-[162px]'}
      />
    </picture>
  );
}
