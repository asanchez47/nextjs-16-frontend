import qs from "qs";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";

export const BASE_URL =
  process.env.NEXT_PUBLIC_STRAPI_API_URL || "http://localhost:1337";

const QUERY_HOME_PAGE = {
  populate: {
    sections: {
      on: {
        "layout.hero-section": {
          populate: {
            image: {
              fields: ["url", "alternativeText"],
            },
            link: true,
          },
        },
      },
    },
  },
};

export async function getStrapiData(url: string) {
  console.log("getStrapiData");
  try {
    const response = await fetch(`${BASE_URL}${url}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  } catch (error) {
    console.error("Error fetching Strapi data:", error);
    throw error;
  }
}

export async function getHomePage() {
  "use cache";

  cacheLife({ expire: 60 * 60 * 1000 }); // Cache for 1 hour

  //cacheTag("home-page"); // Tag the cache for this specific page

  //revalidateTag("home-page"); // Invalidate the cache for this page when needed

  const query = qs.stringify(QUERY_HOME_PAGE, { encodeValuesOnly: true });
  const response = await getStrapiData(`/api/home-page?${query}`);
  return response.data;
}

export type Reservation = {
  id: number;
  documentId: string;
  name: string;
  persons: number;
  date: string;
};

export async function getReservations(): Promise<Reservation[]> {
  const response = await getStrapiData(`/api/reservations`);
  return response.data;
}

export async function getReservation(
  documentId: string,
): Promise<Reservation | null> {
  const response = await fetch(
    `${BASE_URL}/api/reservations/${encodeURIComponent(documentId)}`,
  );

  if (response.status === 404) {
    return null; // Return null if the reservation is not found
  }

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const json = await response.json();
  return json.data;
}
