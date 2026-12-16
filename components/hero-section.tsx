import Link from "next/link";
import { BASE_URL } from "@/lib/dal/client";

const styles = {
  header: "relative h-[600px] overflow-hidden",
  backgroundImage: "absolute inset-0 object-cover w-full h-full",
  overlay:
    "relative z-10 flex flex-col items-center justify-center h-full text-center text-white bg-black/50",
  heading: "text-4xl font-bold md:text-5xl lg:text-6xl",
  subheading: "mt-4 text-lg md:text-xl lg:text-2xl",
  button:
    "mt-8 inline-flex items-center justify-center px-6 py-3 text-base font-medium text-black bg-white rounded-md shadow hover:bg-gray-100 transition-colors",
};

type HeroSectionData = {
  heading: string;
  subHeading: string;
  image: { url: string; alternativeText: string | null };
  link: { href: string; label: string };
};

export function HeroSection({ data, children, example}: { readonly data: HeroSectionData, children?: React.ReactNode, example?: React.ReactNode }) {
  if (!data) return null;

  const { heading, subHeading, image, link } = data;

  console.dir(data, { depth: null });

  const imageUrl = data.image?.url ? `${BASE_URL}${data.image.url}` : undefined;

  return (
    <header className={styles.header}>
      <img
        alt={image.alternativeText ?? heading}
        className={styles.backgroundImage}
        height={1080}
        src={imageUrl}
        style={{ aspectRatio: "1920/1080", objectFit: "cover" }}
        width={1920}
      />
      <div className={styles.overlay}>
        {children}
        {example}
        <h1 className={styles.heading}>{heading}</h1>
        <p className={styles.subheading}>{subHeading}</p>
        <Link className={styles.button} href={link.href}>
          {link.label}
        </Link>
      </div>
    </header>
  );
}
