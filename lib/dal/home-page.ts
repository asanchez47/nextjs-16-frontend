import "server-only";

import qs from "qs";
import { cacheLife, cacheTag } from "next/cache";
import { BASE_URL } from "./client";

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

async function getStrapiData(url: string) {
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

/**
 * Contenido de la home (título, descripción y secciones). Es público.
 *
 * Se guarda en caché un día con la etiqueta `home-page`: los cambios hechos
 * en el panel de Strapi pueden tardar hasta un día en verse.
 */
export async function getHomePage() {
  "use cache";
  cacheLife("days");
  cacheTag("home-page");

  const query = qs.stringify(QUERY_HOME_PAGE, { encodeValuesOnly: true });
  const response = await getStrapiData(`/api/home-page?${query}`);
  return response.data;
}
