import { HeroSection } from "@/components/hero-section";
import { getHomePage } from "@/lib/dal/home-page";


export async function generateMetadata() {
  const strapiData = await getHomePage(); // 1

  return {
    title: strapiData?.title,
    description: strapiData?.description,
  };
}


export default async function Home() {
  const strapiData = await getHomePage(); // 2

  console.log(strapiData, { depth: null });

  const { title, description } = strapiData;
  const [heroSection] = strapiData.sections || [];

  return (
    <main>
      <div className="container mx-auto py-6">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="text-gray-600">{description}</p>
      </div>
      <HeroSection data={heroSection} example={<div className="text-white">This is an example of children content.</div>}>
        <h1>Hola mundo</h1>
      </HeroSection>

    </main>
  );
}
